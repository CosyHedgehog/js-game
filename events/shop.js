class Shop {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.state = 'shop';
        this.game.addLog("You arrive at a small shop.");
        this.ui.renderStore({
            title: 'Shop',
            text: 'Have a look around.',
            picture: Icons.event('shop'),
            stock: this.generateShopItems().map(item => ({ item, price: item.buyPrice })),
            canSell: true
        });
    }

    generateShopItems() {
        const numItems = this.game.getRandomInt(3, 8);
        const items = [];
        const currentRound = this.game.currentRound; // Get current round

        // A rod lasts for good, so a second one is no use.
        const tools = COMMON_TOOLS.filter(id => id !== 'fishing_rod' || !this.game.player.hasItem(id));

        // Define item pools (as before)
        const itemPools = {
            early: [...COMMON_ITEMS, ...tools],
            mid: [...UNCOMMON_ITEMS, ...tools],
            late: [...RARE_ITEMS, ...tools]
        };

        // Get weights based on the current round
        const tierWeights = this.getTierWeights(currentRound);
        const totalWeight = Object.values(tierWeights).reduce((sum, weight) => sum + weight, 0); // Should be 100

        const availableItems = new Set();

        while (availableItems.size < numItems) {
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

            // Handle edge case if roll is very close to totalWeight
            if (!selectedTierName) {
                selectedTierName = 'late'; // Default to last tier
            }

            const tierItems = itemPools[selectedTierName];

            if (!tierItems || tierItems.length === 0) {
                console.warn(`Selected tier "${selectedTierName}" has no items. Skipping iteration.`);
                continue;
            }

            const randomItem = tierItems[this.game.getRandomInt(0, tierItems.length - 1)];

            if (ITEMS[randomItem] && !availableItems.has(randomItem)) {
                availableItems.add(randomItem);
            } else if (!ITEMS[randomItem]) {
                console.warn(`Item ID "${randomItem}" selected from tier arrays but not found in ITEMS data.`);
            }
        }

        // Create item instances (as before)
        for (const itemId of availableItems) {
             const itemData = this.game.createItem(itemId);
             if (itemData) {
                 const baseValue = itemData.value || 0;
                 itemData.buyPrice = Math.ceil(baseValue * 1.3 + this.game.getRandomInt(0, Math.floor(baseValue * 0.2)));
                 
                 // Relic: Shops are 20% cheaper
                 if (this.game.player.hasRelic('relic_shop_discount')) {
                     itemData.buyPrice = Math.floor(itemData.buyPrice * 0.8);
                 }
                 
                 items.push(itemData);
             } else {
                  console.warn(`Failed to create item instance for ID: ${itemId}`);
             }
        }

        // Add 1 random relic
        const relicIds = Object.keys(RELICS).filter(id => id !== 'relic_starting' && !this.game.player.hasRelic(id));
        if (relicIds.length > 0) {
            const randomRelicId = relicIds[this.game.getRandomInt(0, relicIds.length - 1)];
            const relicData = RELICS[randomRelicId];
            const relicItem = {
                ...relicData,
                isRelic: true,
                buyPrice: this.game.getRandomInt(50, 100),
                type: 'relic'
            };
            
            // Relic: Shops are 20% cheaper
            if (this.game.player.hasRelic('relic_shop_discount')) {
                relicItem.buyPrice = Math.floor(relicItem.buyPrice * 0.8);
            }
            
            items.push(relicItem);
        }

        return items;
    }

    // Helper function to get weights based on round ranges (increments of 5)
    getTierWeights(round) {
        if (round <= 5) {
            // Rounds 1-5: Almost exclusively early
            return { early: 90, mid: 10, late: 0 };
        } else if (round <= 10) {
            // Rounds 6-10: Early focus, introduce mid
            return { early: 70, mid: 25, late: 5 };
        } else if (round <= 15) {
            // Rounds 11-15: Balanced early/mid, slight late chance
            return { early: 45, mid: 45, late: 10 };
        } else if (round <= 20) {
            // Rounds 16-20: Mid focus, growing late chance
            return { early: 20, mid: 55, late: 25 };
        } else if (round <= 25) {
            // Rounds 21-25: Mid/Late focus, less early
            return { early: 5, mid: 45, late: 50 };
        } else {
            // Rounds 26-30: Late focus, phasing out early
            return { early: 0, mid: 30, late: 70 };
        }
    }
}
