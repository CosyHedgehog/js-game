// events/weapon_merchant.js
class WeaponMerchant {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
        this.currentDiscountPercent = 0; // Initialize property
    }

    handle(encounter) {
        this.game.state = 'weapon_merchant';
        this.game.addLog("You encounter a traveling arms dealer.");
        const currentRound = this.game.currentRound;
        const numWeaponsToOffer = this.game.getRandomInt(2, 3);

        // *** Use discount from encounter object AND Store it ***
        this.currentDiscountPercent = encounter.discountPercent || 10; // Store it on the instance

        // Define weapon pools using arrays from items.js
        const weaponPools = {
            early: COMMON_WEAPONS,
            mid: UNCOMMON_WEAPONS,
            late: RARE_WEAPONS
        };

        // Get dynamic weights based on the current round
        const tierWeights = this.getTierWeights(currentRound);
        const totalWeight = Object.values(tierWeights).reduce((sum, weight) => sum + weight, 0);

        const offeredItems = [];
        const offeredItemIds = new Set(); // To avoid duplicates

        while (offeredItems.length < numWeaponsToOffer && offeredItemIds.size < (COMMON_WEAPONS.length + UNCOMMON_WEAPONS.length + RARE_WEAPONS.length)) {
            const roll = Math.random() * totalWeight;
            let selectedTierName;
            let cumWeight = 0;

            for (const [tierName, weight] of Object.entries(tierWeights)) {
                cumWeight += weight;
                if (roll < cumWeight) {
                    selectedTierName = tierName;
                    break;
                }
            }

            if (!selectedTierName) selectedTierName = 'late';

            const tierWeapons = weaponPools[selectedTierName];

            if (!tierWeapons || tierWeapons.length === 0) {
                 // If a tier is empty, try again or break if all are empty
                 if (Object.values(weaponPools).every(pool => pool.length === 0)) break;
                continue;
            }

            const randomWeaponId = tierWeapons[this.game.getRandomInt(0, tierWeapons.length - 1)];

            if (ITEMS[randomWeaponId] && !offeredItemIds.has(randomWeaponId)) {
                offeredItemIds.add(randomWeaponId); // Add base ID to prevent duplicates of base item
                const baseItem = this.game.createItem(randomWeaponId);
                if (baseItem) {
                    const modifiedItem = this.applyWeaponPrefix(baseItem); // Apply prefix potentially
                    
                    // Check if a prefix was applied and update the offered set check
                    // to prevent duplicate prefixes of the same base item
                    if(modifiedItem.id !== baseItem.id && offeredItemIds.has(modifiedItem.id)) {
                        continue; // Already offered this prefix variant, try again
                    }
                    if(modifiedItem.id !== baseItem.id) {
                        offeredItemIds.add(modifiedItem.id); // Add prefixed ID
                    }

                    const baseValue = modifiedItem.value || 0;
                    // Calculate standard shop price (1.3x base + variance)
                    const originalPrice = Math.ceil(baseValue * 1.3 + this.game.getRandomInt(0, Math.floor(baseValue * 0.1)));
                    // Use the stored discount percent
                    const buyPrice = Math.floor(originalPrice * (1 - this.currentDiscountPercent / 100));

                    modifiedItem.originalPrice = originalPrice; // Store the shop price (crossed out)
                    modifiedItem.buyPrice = buyPrice;         // Store the actual discounted price
                    offeredItems.push(modifiedItem);
                }
            }
            // Loop continues if duplicate was selected
        }

        // If still no items (e.g., all weapon tiers empty), maybe offer a default or log message
        if (offeredItems.length === 0) {
             this.game.addLog("The merchant doesn't seem to have anything suitable for you right now.");
             this.game.proceedToNextRound(); // Or handle differently
             return;
        }

        this.ui.renderStore({
            title: 'Weapon Merchant',
            text: `Everything is ${this.currentDiscountPercent}% off today.`,
            place: 'merchant',
            lines: { hello: 'Need a weapon?', sold: 'Good choice!', free: 'It’s yours!' },
            stock: offeredItems.map(item => ({ item, price: item.buyPrice, oldPrice: item.originalPrice }))
        });
    }

    // Use the same weighting logic as the Shop/Alchemist
    getTierWeights(round) {
        if (round <= 5) {
            return { early: 90, mid: 10, late: 0 };
        } else if (round <= 10) {
            return { early: 70, mid: 25, late: 5 };
        } else if (round <= 15) {
            return { early: 45, mid: 45, late: 10 };
        } else if (round <= 20) {
            return { early: 20, mid: 55, late: 25 };
        } else if (round <= 25) {
            return { early: 5, mid: 45, late: 50 };
        } else {
            return { early: 0, mid: 30, late: 70 };
        }
    }

    // --- NEW FUNCTION to apply prefixes ---
    applyWeaponPrefix(item) {
        const prefixRoll = Math.random();
        let prefix = null;
        let bonusAttack = 0;
        let valueMultiplier = 1.0;

        // Adjust chances as needed
        if (prefixRoll < 0.1) { // 10% chance for Sharpened
            prefix = "Sharpened";
            bonusAttack = 2;
            valueMultiplier = 1.5;
        } else if (prefixRoll < 0.3) { // 20% chance for Honed (total 30% chance for any prefix)
            prefix = "Honed";
            bonusAttack = 1;
            valueMultiplier = 1.2;
        }

        if (prefix) {
            // Create a deep copy to avoid modifying the original item definition
            const newItem = JSON.parse(JSON.stringify(item)); 
            
            newItem.name = `${prefix} ${item.name}`; // Add prefix to name
            newItem.id = `${prefix.toLowerCase()}_${item.id}`; // Create unique ID
            newItem.stats = newItem.stats || {};
            newItem.stats.attack = (newItem.stats.attack || 0) + bonusAttack;
            newItem.value = Math.ceil((newItem.value || 0) * valueMultiplier);
            
            newItem.description = Sharpen.describe(newItem.description, 'Attack', `+${newItem.stats.attack}`);
            newItem.description += `\n(${prefix}: +${bonusAttack} Attack)`; // Add explicit note

            return newItem; // Return the modified copy
        }

        return item; // Return original item if no prefix applied
    }
}
