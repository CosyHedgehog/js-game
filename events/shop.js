class Shop {
    /** How many pieces of gear are on the counter, and how many tools are on a shelf behind it. */
    static GEAR = [4, 6];
    static TOOLS = 2;
    /** What food costs. It is dear on purpose, with one of each per shop: food should mostly come from elsewhere. */
    static FOOD = { bread: 5, cooked_meat: 12 };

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
            place: 'shop',
            lines: { hello: 'Welcome!', sold: 'Thank you!', free: 'It’s yours!', bought: 'I’ll take it!' },
            stock: [
                ...this.generateShopItems().map(item => ({ item, price: item.buyPrice, group: 'Gear' })),
                ...this.generateTools().map(item => ({ item, price: item.buyPrice, group: 'Tools', shelf: 'right' })),
                ...this.generateFood().map(item => ({ item, price: item.buyPrice, group: 'Food', shelf: 'left' }))
            ],
            buys: { wants: () => true, text: 'Sell anything you don’t need.', empty: 'Your bag is empty.' }
        });
    }

    generateShopItems() {
        const items = [];
        const currentRound = this.game.currentRound; // Get current round

        // Define item pools (as before)
        const itemPools = {
            early: COMMON_ITEMS,
            mid: UNCOMMON_ITEMS,
            late: RARE_ITEMS
        };

        // Get weights based on the current round
        const tierWeights = this.getTierWeights(currentRound);
        const totalWeight = Object.values(tierWeights).reduce((sum, weight) => sum + weight, 0); // Should be 100

        const availableItems = new Set();
        // Each thing is only on sale once, so there can't be more than the shop knows of at this point in the run.
        const choices = new Set(Object.keys(itemPools).filter(tier => tierWeights[tier] > 0).flatMap(tier => itemPools[tier]));
        const numItems = Math.min(this.game.stockCount(...Shop.GEAR), choices.size);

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
                 itemData.buyPrice = this.priceOf(itemData);
                 items.push(itemData);
             } else {
                  console.warn(`Failed to create item instance for ID: ${itemId}`);
             }
        }

        return items;
    }

    /** Every shop has the same number of tools, picked at random. */
    generateTools() {
        // A rod and a pan last for good, so a second one is no use.
        const left = COMMON_TOOLS.filter(id => !['fishing_rod', 'frying_pan'].includes(id) || !this.game.player.hasItem(id));
        return PickUI.sample(left, Shop.TOOLS).map(id => {
            const item = this.game.createItem(id);
            item.buyPrice = this.priceOf(item);
            return item;
        });
    }

    generateFood() {
        return Object.entries(Shop.FOOD).map(([id, price]) => {
            const item = this.game.createItem(id);
            item.buyPrice = this.discounted(price);
            return item;
        });
    }

    priceOf({ value = 0 }) {
        return this.discounted(Math.ceil(value * 1.3 + this.game.getRandomInt(0, Math.floor(value * 0.2))));
    }

    discounted(price) {
        // Relic: Shops are 20% cheaper
        return this.game.player.hasRelic('relic_shop_discount') ? Math.floor(price * 0.8) : price;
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
