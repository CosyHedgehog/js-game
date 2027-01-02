class Alchemist {
    /** How often one of the potions on sale is an Elixir of Insight. */
    static ELIXIR_CHANCE = 1 / 3;

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.state = 'alchemist';
        this.game.addLog("You find an Alchemist's shop, filled with mysterious potions.");
        const currentRound = this.game.currentRound;
        const hasElixir = !this.game.player.isMaxLevel && Math.random() < Alchemist.ELIXIR_CHANCE;
        const numPotionsToGenerate = this.game.stockCount(4, 6) - (hasElixir ? 1 : 0);

        // Define potion pools using arrays from items.js
        const potionPools = {
            common: COMMON_POTIONS,
            uncommon: UNCOMMON_POTIONS,
            rare: RARE_POTIONS
        };

        // Get dynamic weights based on the current round
        const tierWeights = this.getTierWeights(currentRound);
        const totalWeight = Object.values(tierWeights).reduce((sum, weight) => sum + weight, 0);

        const availableItems = [];
        const generatedItemIds = new Set(); // To avoid duplicates
        const kinds = Object.keys(potionPools).filter(tier => tierWeights[tier] > 0).flatMap(tier => potionPools[tier]).length;

        while (availableItems.length < numPotionsToGenerate) {
            // Once there is one of each kind, a big stock starts on seconds.
            if (generatedItemIds.size >= kinds) generatedItemIds.clear();
            // Use the total weight calculated from the dynamic weights
            const roll = Math.random() * totalWeight;
            let selectedTierName;
            let cumWeight = 0;

            // Determine tier based on dynamic weights
            for (const [tierName, weight] of Object.entries(tierWeights)) {
                cumWeight += weight;
                if (roll < cumWeight) {
                    selectedTierName = tierName;
                    break;
                }
            }

             // Handle edge case
             if (!selectedTierName) {
                selectedTierName = 'rare'; // Default to last relevant tier if something went wrong
            }

            const tierPotions = potionPools[selectedTierName];

            if (!tierPotions || tierPotions.length === 0) {
                console.warn(`Selected potion tier "${selectedTierName}" has no items. Skipping selection.`);
                // Break loop potentially if a tier is permanently empty to avoid infinite loop
                if (Object.values(potionPools).every(pool => pool.length === 0)) break;
                continue;
            }

            const randomPotionId = tierPotions[this.game.getRandomInt(0, tierPotions.length - 1)];

            // Add if valid and not already generated
            if (ITEMS[randomPotionId] && !generatedItemIds.has(randomPotionId)) {
                 generatedItemIds.add(randomPotionId); // Add to set *before* creating item

                 const item = this.game.createItem(randomPotionId);
                 if (item) {
                     const baseValue = item.value || 0;
                     item.buyPrice = Math.ceil(baseValue * 1.3 + this.game.getRandomInt(0, Math.floor(baseValue * 0.2)));
                     item.tier = selectedTierName; // Store the determined tier
                     availableItems.push(item);
                 } else {
                      console.warn(`Failed to create item instance for Potion ID: ${randomPotionId}`);
                 }
            } else if (!ITEMS[randomPotionId]) {
                console.warn(`Potion ID "${randomPotionId}" selected from tier arrays but not found in ITEMS data.`);
            }
            // If item was already generated, the loop continues to try finding a new one
        }


        // --- Free Item Logic (Weighted selection based on generated items) ---
         if (availableItems.length > 0) {
             // Use simple weights for free item selection (e.g., common=3, uncommon=2, rare=1)
             const freeItemTierWeights = { common: 3, uncommon: 2, rare: 1 };
             let freeItemTotalWeight = 0;
             availableItems.forEach(item => {
                 freeItemTotalWeight += freeItemTierWeights[item.tier] || 1;
             });

             let randomFreeWeight = Math.random() * freeItemTotalWeight;
             let freeIndex = -1;

             for (let i = 0; i < availableItems.length; i++) {
                 const itemWeight = freeItemTierWeights[availableItems[i].tier] || 1;
                 randomFreeWeight -= itemWeight;
                 if (randomFreeWeight <= 0) {
                     freeIndex = i;
                     break;
                 }
             }

             if (freeIndex === -1) freeIndex = 0; // Fallback

             availableItems[freeIndex].isFree = true;
             availableItems[freeIndex].originalPrice = availableItems[freeIndex].buyPrice;
             availableItems[freeIndex].buyPrice = 0;
             this.game.addLog(`The alchemist offers you a complimentary ${availableItems[freeIndex].name}!`);

         } else {
             // Fallback if absolutely no potions generated (should be rare)
             this.game.addLog("The alchemist seems to be out of stock today.");
         }
        // --- End Free Item Logic ---

        // The elixir takes the place of one potion. It is never the free one.
        if (hasElixir) {
            const elixir = this.game.createItem('elixir_of_insight');
            elixir.buyPrice = elixir.price;
            availableItems.splice(this.game.getRandomInt(0, availableItems.length), 0, elixir);
        }


        this.ui.renderStore({
            title: 'Alchemist',
            text: 'Take one potion for free. The rest are for sale.',
            place: 'alchemist',
            lines: { hello: 'Thirsty?', sold: 'Drink up!', free: 'On the house!', bought: 'I’ll take it!' },
            stock: availableItems.map(item => ({ item, price: item.buyPrice, oldPrice: item.isFree ? item.originalPrice : '' })),
            buys: { wants: (item) => item.isPotion, text: 'Sell potions you don’t need.', empty: 'You have no potions to sell.' }
        });
    }

    // Helper function to get weights (same as Shop)
    getTierWeights(round) {
        if (round <= 5) {
            return { common: 90, uncommon: 10, rare: 0 };
        } else if (round <= 10) {
            return { common: 70, uncommon: 25, rare: 5 };
        } else if (round <= 15) {
            return { common: 45, uncommon: 45, rare: 10 };
        } else if (round <= 20) {
            return { common: 20, uncommon: 55, rare: 25 };
        } else if (round <= 25) {
            return { common: 5, uncommon: 45, rare: 50 };
        } else {
            return { common: 0, uncommon: 30, rare: 70 };
        }
    }
}
