class Game {
    constructor() {
        this.ui = new UI();
        this.ui.game = this;

        this.player = new Player();
        this.currentRound = 0;
        this.maxRounds = 30;
        this.state = 'start_screen';
        this.logMessages = [];
        this.map = null; // The AreaMap of the current area.
        this.currentCombat = null;
        this.pendingLoot = null;
        let initialAreaId = null;
        const firstTier = AREA_CONFIG[0];
        if (firstTier && firstTier.areas) {
            const tier1AreaIds = Object.keys(firstTier.areas);
            if (tier1AreaIds.length > 0) {
                const randomIndex = Math.floor(Math.random() * tier1AreaIds.length);
                initialAreaId = tier1AreaIds[randomIndex];
            }
        }
        if (!initialAreaId) {
            console.error("Could not determine initial area from AREA_CONFIG Tier 1! Defaulting to null.");
        }
        this.currentArea = initialAreaId;
        this.pendingAreaTransitionName = null;
        this.pendingNewAreaId = null;
        this.lastDefeatedEnemyName = null;

        this.shop = new Shop(this, this.ui);
        this.alchemist = new Alchemist(this, this.ui);
        // this.trap = new Trap(this, this.ui); // Removed old Trap instance
        this.weaponMerchant = new WeaponMerchant(this, this.ui);

        this.weightedDiscounts = [
            { percent: 30, weight: 2 },
            { percent: 35, weight: 3 },
            { percent: 40, weight: 4 },
            { percent: 45, weight: 3 },
            { percent: 50, weight: 2 },
        ];
        this.totalDiscountWeight = this.weightedDiscounts.reduce((sum, d) => sum + d.weight, 0);

        this.globalTickIntervalId = null;
        this.globalTickRate = 500; // Tick every 500ms
        this.lastGlobalTickTime = Date.now();

        this.eventHandlers = {
            'MonsterHandler': Monster, 
            'RestHandler': Rest,       
            'ShopHandler': this.shop,  
            'AlchemistHandler': this.alchemist, 
            // 'TreasureHandler': Treasure, // Removed old handler
            'ForgeHandler': Forge,     
            'FishingHandler': Fishing, 
            // 'TrapHandler': this.trap,  // Removed old handler
            'WeaponMerchantHandler': this.weaponMerchant, 
            'ShrineHandler': new Shrine(this, this.ui), 
            'TreasureRoomHandler': new TreasureRoom(this, this.ui),
            'RelicRoomHandler': RelicRoom,
            'SharpenHandler': Sharpen,
            'ArmouryHandler': Armoury
        };
        // --- End Handler Registry ---
    }

    start() {
        
        // this.devMode();
        this.normalMode();
        this.lastGlobalTickTime = Date.now();
        if (this.globalTickIntervalId) clearInterval(this.globalTickIntervalId);
        this.globalTickIntervalId = setInterval(() => this.gameTick(), this.globalTickRate);
    }

    normalMode() {
        this.player.addItem(this.createItem('wooden_sword'));
        this.player.addItem(this.createItem('bread'));
        this.player.addItem(this.createItem('bread'));
        this.player.addItem(this.createItem('wooden_shield'));
        this.player.addItem(this.createItem('bread'));

        this.player.equipItem(0);
        this.player.equipItem(3);
        this.player.gold = 0;
        this.player.levelUpsToSpend = 1; // Every run starts with a talent, picked once the first area is known.

        this.ui.gameScreen?.classList.remove('hidden');
        this.ui.renderAll();
        this.addLog("Your adventure begins.");
        this.enterFirstArea();
    }

    enterFirstArea() {
        this.state = 'area_transition';
        this.ui.renderArea(AREA_CONFIG[0].areas[this.currentArea].name);
    }

    devMode() {
        this.currentRound = 14;
        // this.state = 'choosing';
        this.currentArea = "twisted_forest";

        this.player.health = 13;
        this.player.maxHealth = 13;
        this.player.gold = 0;
        this.player.baseAttack = 0;
        this.player.baseDefense = 0;
        
        this.player.addItem(this.createItem('wooden_sword'));
        this.player.addItem(this.createItem('wooden_sword'));
        this.player.addItem(this.createItem('wooden_shield'));
        this.player.addItem(this.createItem('wooden_shield'));


        // this.includeRings();
        // this.includeWeapons();
        // this.includeArmor();
        this.includePotions();
        // this.includeFood();
        // this.includeToots();

        this.ui.gameScreen?.classList.remove('hidden');

        this.showMap();

        this.ui.renderAll();
        this.addLog("Game started with your chosen equipment.");

    }

    includeToots() {
        this.player.addItem(this.createItem('fishing_rod'));
        this.player.addItem(this.createItem('thief_tools'));
        this.player.addItem(this.createItem('blacksmith_hammer'));
    }

    includeFood() {
        this.player.addItem(this.createItem('small_fish'));
        this.player.addItem(this.createItem('medium_fish'));
        this.player.addItem(this.createItem('large_fish'));
        this.player.addItem(this.createItem('cooked_meat'));
        this.player.addItem(this.createItem('bread'));
    }

    includeRings() {
        this.player.addItem(this.createItem('ring_of_strength'));
        this.player.addItem(this.createItem('ring_of_vitality'));
        this.player.addItem(this.createItem('ring_of_protection'));
        this.player.addItem(this.createItem('ring_of_swiftness'));
        this.player.addItem(this.createItem('ring_of_might'));
        this.player.addItem(this.createItem('ring_of_fortitude'));
        this.player.addItem(this.createItem('ring_of_warding'));
        this.player.addItem(this.createItem('ring_of_ferocity'));
    }

    includeWeapons() {
        this.player.addItem(this.createItem('wooden_dagger'));
        this.player.addItem(this.createItem('iron_dagger'));
        this.player.addItem(this.createItem('steel_dagger'));

        this.player.addItem(this.createItem('wooden_sword'));
        this.player.addItem(this.createItem('iron_sword'));
        this.player.addItem(this.createItem('steel_sword'));

        this.player.addItem(this.createItem('wooden_hammer'));
        this.player.addItem(this.createItem('iron_hammer'));
        this.player.addItem(this.createItem('steel_hammer'));
    }

    includeArmor() {
        this.player.addItem(this.createItem('wooden_shield'));
        this.player.addItem(this.createItem('iron_shield'));
        this.player.addItem(this.createItem('steel_shield'));

        this.player.addItem(this.createItem('leather_helm'));
        this.player.addItem(this.createItem('iron_helm'));
        this.player.addItem(this.createItem('steel_helm'));

        this.player.addItem(this.createItem('leather_armor'));
        this.player.addItem(this.createItem('iron_armor'));
        this.player.addItem(this.createItem('steel_armor'));

        this.player.addItem(this.createItem('leather_legs'));
        this.player.addItem(this.createItem('iron_legs'));
        this.player.addItem(this.createItem('steel_legs'));
    }

    includePotions() {
        this.player.addItem(this.createItem('health_potion'));
        this.player.addItem(this.createItem('greater_health_potion'));

        this.player.addItem(this.createItem('restoration_potion'));
        this.player.addItem(this.createItem('greater_restoration_potion'));

        this.player.addItem(this.createItem('attack_potion'));
        this.player.addItem(this.createItem('greater_attack_potion'));

        this.player.addItem(this.createItem('defense_potion'));
        this.player.addItem(this.createItem('greater_defense_potion'));

        this.player.addItem(this.createItem('speed_potion'));
        this.player.addItem(this.createItem('greater_speed_potion'));
    }

    addLog(message) {
        this.logMessages.push(message);
        if (this.logMessages.length > 200) {
            this.logMessages.shift();
        }
        new Log(this, this.ui).renderLog();
    }

    proceedToNextRound() {
        if (this.state === 'win' || this.state === 'game_over') return;
        
        // Add 1 XP for completing a node
        // IF we came from a loot screen, it was already added: by the fight, or by continueLoot.
        if (this.state !== 'looting') {
            this.player.gainXp(1);
        }
        this.continueJourney();
    }

    /** Shows the talent wheel for each new level, then goes on to the next round or area. */
    continueJourney() {
        if (this.player.levelUpsToSpend > 0) {
            this.showLevelUp();
            return;
        }

        const nextRound = this.currentRound + 1;

        let currentTier = null;
        for (const tier of AREA_CONFIG) {
            if (nextRound >= tier.startRound && nextRound <= tier.endRound) {
                currentTier = tier;
                break;
            }
        }

        let needsAreaTransition = false;
        let newAreaName = null;
        if (currentTier && currentTier.areas) {
            const validAreaIds = Object.keys(currentTier.areas);
            if (validAreaIds.length > 0 && !validAreaIds.includes(this.currentArea)) {
                needsAreaTransition = true;
                const newAreaIndex = Math.floor(Math.random() * validAreaIds.length);
                const newAreaId = validAreaIds[newAreaIndex];
                newAreaName = currentTier.areas[newAreaId]?.name || newAreaId.replace('_', ' ');
                this.pendingNewAreaId = newAreaId; this.pendingAreaTransitionName = newAreaName;
            }
        } else if (nextRound === 1 && (!this.currentArea || (currentTier && !currentTier.areas))) {
            const firstTier = AREA_CONFIG[0];
            if (firstTier && firstTier.areas) {
                const firstTierAreaIds = Object.keys(firstTier.areas);
                if (firstTierAreaIds.length > 0) {
                    const newAreaIndex = Math.floor(Math.random() * firstTierAreaIds.length);
                    const newAreaId = firstTierAreaIds[newAreaIndex];
                    needsAreaTransition = true;
                    newAreaName = firstTier.areas[newAreaId]?.name || newAreaId.replace('_', ' ');
                    this.pendingNewAreaId = newAreaId;
                    this.pendingAreaTransitionName = newAreaName;
                }
            }
        }

        if (needsAreaTransition) {
            this.state = 'area_transition';
            this.ui.clearMainArea();
            this.ui.renderArea(this.pendingAreaTransitionName);
            return;
        }

        this.beginRound();
    }

    /** Lets the player spend a talent point: one at the start of a run, and one for each new level, which is celebrated first. */
    showLevelUp() {
        const { player } = this;
        if (!player.levelUpsToSpend) return this.continueJourney();
        const level = player.level - player.levelUpsToSpend + 1;
        const isStart = level === 1;
        const area = AREA_CONFIG[0].areas[this.currentArea];
        const unlocksGear = Object.values(ITEMS).some(item => item.levelRequirement === level);

        this.state = 'level_up';
        const pickTalent = () => this.ui.renderTalents({
            title: isStart ? 'Choose your first talent' : 'Choose a talent',
            text: isStart ? `<b>${area.name}:</b> ${area.tooltip}` : `You have <b>1 talent point</b> to spend for reaching level ${level}.`,
            onLearn: (talent) => {
                player.levelUpsToSpend--;
                if (!talent) return this.continueJourney();
                player.talents.add(talent.id);
                this.addLog(`<span style="color: #ecc26a; font-weight: bold;">Learned ${talent.name}.</span> ${talent.description}`);
                this.ui.renderAll();
                this.ui.talentUI.celebrate(() => this.continueJourney());
            }
        });
        if (isStart) return pickTalent();

        this.ui.renderLevelUp({
            level,
            gains: [
                `${Icons.stat('health')} +${LEVEL_UP_HEALTH} max health`,
                ...(unlocksGear ? [`${Icons.stat('defense')} Level ${level} gear unlocked`] : []),
                `${Icons.stat('special')} 1 talent point`
            ],
            onDone: pickTalent
        });
    }

    /** Moves on to the next round and shows the map to pick where to go. */
    beginRound() {
        this.currentRound++;
        this.addLog(`--- Round ${this.currentRound} ---`);
        this.ui.renderRound(this.currentRound, this.maxRounds);
        this.showMap();
    }

    /**
     * `scene` says how it was found: { from, kind, doing }. `from` is "fight", "chest" or "catch", `kind` is which chest
     * or how it was caught (see LootArt.js), and `doing` is said while the hero is busy with it.
     */
    enterLootState(gold, items, title = 'Loot', scene = { from: 'fight' }) {
        items.forEach(item => {
            if (item.selected === undefined) {
                item.selected = true;
            }
        });
        this.pendingLoot = { gold, items, title, scene, goldFound: gold };
        this.state = 'looting';
        this.addLog("Examining loot...");
        new Loot(this, this.ui).handle(this.pendingLoot);
    }

    collectLoot() {
        if (!this.pendingLoot) return;

        // Always collect gold first
        if (this.pendingLoot.gold > 0) {
            this.player.addGold(this.pendingLoot.gold);
            this.addLog(`Collected ${this.pendingLoot.gold} gold.`);
            this.pendingLoot.gold = 0; // Mark gold as collected
        }

        let itemsTaken = 0;
        if (this.pendingLoot.items) {
            const itemsToLoot = this.pendingLoot.items.filter(item => !item.looted);
            for (let i = 0; i < itemsToLoot.length; i++) {
                const item = itemsToLoot[i];
                if (this.takeLootItem(item)) {
                    item.looted = true; // Mark item as collected in the original pendingLoot array
                    itemsTaken++;
                    this.addLog(`Picked up ${item.name}.`);
                } else {
                    this.addLog(`Inventory full! Could not pick up ${item.name}.`);
                    break; // Stop trying to add items if inventory is full
                }
            }
        }

        // Refresh the loot UI to show remaining items/update buttons
        new Loot(this, this.ui).handle(this.pendingLoot);

        if (this.isAllLootCollected()) this.finishLoot();
    }

    /** Shows the map of the current area, with the hero standing where this round starts. */
    showMap() {
        const tier = AREA_CONFIG.find(({ startRound, endRound }) => this.currentRound >= startRound && this.currentRound <= endRound);
        const stepsTaken = this.currentRound - tier.startRound;
        if (this.map?.areaId !== this.currentArea) {
            this.map = new AreaMap(this.currentArea, stepsTaken);
            this.map.places.filter(place => EVENTS_DATA[place.type]?.needsDiscount)
                .forEach(place => { place.discountPercent = this.getRandomMerchantDiscount(); });
        }
        this.map.route.length = Math.min(this.map.route.length, stepsTaken); // Undoes a move whose event was never finished.
        this.state = 'choosing';
        this.ui.clearMainArea();
        this.ui.renderMap(this.map);
    }

    /** The hero has walked to a place on the map. */
    arriveAt(place) {
        if (this.state !== 'choosing' || !this.map.moveTo(place)) return;
        this.ui.roundAreaElement?.classList.remove('round-miniboss', 'round-finalboss');
        this.ui.panels.close();
        this.ui.clearMainArea();
        this.startEncounter({ type: place === this.map.boss ? 'monster' : place.type, monsterId: place.monsterId, discountPercent: place.discountPercent });
    }

    startEncounter(encounter) {
        this.ui.choicesArea.innerHTML = '';
        this.ui.choicesArea.classList.add('hidden');

        const eventType = encounter.type;
        const handlerId = EVENTS_DATA[eventType]?.handler; // Get handler ID from data

        if (!handlerId) {
            this.addLog(`Unknown encounter type or handler ID for: ${eventType}`);
            this.proceedToNextRound();
            return;
        }

        // --- Use the registry ---
        const handler = this.eventHandlers[handlerId];

        if (!handler) {
            this.addLog(`Handler not found in registry for ID: ${handlerId}`);
            this.proceedToNextRound();
            return;
        }

        try {
            // Check if the handler is a class (needs instantiation) or an instance
            // A common check for classes: it's a function and its prototype has a constructor pointing back to itself
            if (typeof handler === 'function' && handler.prototype?.constructor === handler) {
                // It's likely a class constructor (e.g., Rest, Fishing, Monster, Forge, Treasure)
                if (handlerId === 'MonsterHandler') {
                    // Monster needs the monsterId passed to handle
                    if (encounter.monsterId) {
                        new handler(this, this.ui).handle(encounter.monsterId);
                    } else {
                        console.error("Monster encounter chosen but no monsterId provided.");
                        this.proceedToNextRound(); // Fallback
                    }
                } else {
                    // Instantiate and call handle for other classes
                    new handler(this, this.ui).handle();
                }
            } else if (handler && typeof handler.handle === 'function') {
                // It's likely an instance with a handle method (e.g., this.shop, this.alchemist, this.trap, this.weaponMerchant)
                 if (handlerId === 'WeaponMerchantHandler') {
                     // WeaponMerchant needs the full encounter object for discount
                     handler.handle(encounter);
                 } else {
                    // Other instances just need handle called
                    handler.handle();
                 }
            } else {
                // Handler exists in registry but doesn't fit expected patterns
                this.addLog(`Invalid handler registered for ID: ${handlerId}`);
                console.error(`Invalid handler for ${handlerId}:`, handler);
                this.proceedToNextRound();
            }
        } catch (error) {
             this.addLog(`Error executing handler for ${handlerId}: ${error.message}`);
             console.error(`Error in handler ${handlerId}:`, error);
             // Optional: Add more robust error handling, maybe don't proceed?
             this.proceedToNextRound();
        }
        // --- End registry usage ---
    }

    handleEquipItem(index) {
        const result = this.player.equipItem(index);
        if (result.success) {
            this.addLog(`Equipped ${result.item.name}.`);

            // reset attack timer to 0
            // this.player.attackTimer = this.player.getAttackSpeed();

            if (this.state === 'combat' && this.currentCombat && result.item.type === 'weapon') {
                this.player.attackTimer = this.player.getAttackSpeed();
                this.currentCombat.ui.updateCombatTimers(
                    this.player.attackTimer,
                    this.currentCombat.enemy.attackTimer,
                    0,
                    this.currentCombat.enemy.breathAttackTimer,
                    this.currentCombat.enemy.breathAttackInterval,
                    this.currentCombat.enemy.timedStunTimer,
                    this.currentCombat.enemy.timedStunInterval,
                    this.currentCombat.enemy.regenerationTimer,
                    this.currentCombat.enemy.regenerationInterval,
                    this.currentCombat.enemy.formSwitchTimer,
                    this.currentCombat.enemy.formSwitchInterval,
                    this.currentCombat.enemy.currentForm
                );
            }

            this.ui.renderInventory();
            this.ui.renderEquipment();
            this.ui.updatePlayerStats();
        } else {
            this.addLog(`Equip failed: ${result.message}`);
            this.ui.panels.toast(result.message);
        }
    }

    handleUnequipItem(index) {
        const result = this.player.unequipItem(index);
        if (result.success) {
            this.addLog(`Unequipped ${result.item.name}.`);
            this.ui.renderInventory(); this.ui.renderEquipment();
            this.ui.updatePlayerStats();
        } else {
            this.addLog(`Unequip failed: ${result.message}`);
        }
    }

    handleUseItem(inventoryIndex) {
        if (inventoryIndex < 0 || inventoryIndex >= this.player.inventory.length) {
            console.error(`Invalid inventory index: ${inventoryIndex}`);
            return;
        }

        const item = this.player.inventory[inventoryIndex];
        if (!item) {
            console.warn(`No item found at index: ${inventoryIndex}`);
            return;
        }

        const useResult = this.player.useItem(inventoryIndex);

        if (this.state === 'combat' && this.currentCombat) {
            this.currentCombat.handlePlayerItemUse(useResult);
        } else {
            if (useResult.success) {
                this.addLog(useResult.message);

                this.ui.renderInventory();
                if (useResult.item?.healAmount !== undefined) {
                    const slotSelector = `.inventory-slot[data-index="${inventoryIndex}"]`;
                    const amountToShow = useResult.healedAmount || 0;
                    const splatType = useResult.item?.isPotion ? 'potion-heal' : 'heal';
                    this.ui.createDamageSplat(slotSelector, amountToShow, splatType);
                } else if (useResult.item?.healOverTime != undefined) {
                    const slotSelector = `.inventory-slot[data-index="${inventoryIndex}"]`;
                    const amountToShow = useResult.item?.healOverTime.heal;
                    const splatType = useResult.item?.isPotion ? 'potion-heal' : 'heal';
                    this.ui.createDamageSplat(slotSelector, amountToShow, splatType);
                } else if (useResult.buffType) {
                    const slotSelector = `.inventory-slot[data-index="${inventoryIndex}"]`;
                    const buffAmount = useResult.buffAmount;
                    const buffSplatType = `buff-${useResult.buffType}`;
                    this.ui.createDamageSplat(slotSelector, buffAmount, buffSplatType);
                }

                this.ui.updatePlayerStats();

                // If currently looting, refresh loot UI to update button states
                if (this.state === 'looting' && this.pendingLoot) {
                    new Loot(this, this.ui).handle(this.pendingLoot);
                }
            } else {
                this.addLog(useResult.message);
            }
        }
    }

    /** Uses up a tool. Returns true if it broke, which is always unless the Careful Hands talent saves it. */
    breakTool(id) {
        const index = this.player.inventory.findIndex(item => item?.id === id);
        const tool = this.player.inventory[index];
        if (!tool) return false;
        if (this.player.willSurviveUse(tool)) {
            tool.isWorn = true;
            this.addLog(`<span style="color: #ecc26a; font-weight: bold;">Careful Hands!</span> Your ${tool.name} will last for one more use.`);
            this.ui.renderInventory();
            return false;
        }
        this.player.removeItem(index);
        this.addLog(`Your ${tool.name} broke.`);
        this.ui.renderInventory();
        return true;
    }

    handleDestroyItem(inventoryIndex) {
        const item = this.player.inventory[inventoryIndex]; if (!item) return;

        this.player.unequipItem(inventoryIndex); // Unequip first if necessary

        const removedItem = this.player.removeItem(inventoryIndex);
        if (removedItem) {
            this.addLog(`Destroyed ${removedItem.name}.`);
            this.ui.renderInventory();
            this.ui.renderEquipment(); 
            this.ui.updatePlayerStats();

            // If currently looting, refresh loot UI to update button states
            if (this.state === 'looting' && this.pendingLoot) {
                new Loot(this, this.ui).handle(this.pendingLoot);
            }
        }
    }

    /** Shops pay half of what an item is worth. Kept below the merchant's best discount, so reselling never makes a profit. */
    sellPriceOf(item) {
        return Math.ceil((item.value || 0) / 2);
    }

    handleSellItem(inventoryIndex) {
        if (this.state !== 'shop') return;

        const item = this.player.inventory[inventoryIndex];
        if (!item) return;

        const sellPrice = this.sellPriceOf(item);
        this.player.unequipItem(inventoryIndex);
        this.player.removeItem(inventoryIndex); this.player.addGold(sellPrice);
        this.addLog(`You sold ${item.name} for ${sellPrice} gold.`);

        this.ui.renderInventory();
        this.ui.renderEquipment();
        this.ui.updatePlayerStats();
    }

    handleInventorySwap(sourceIndexStr, targetIndexStr) {
        const sourceIndex = parseInt(sourceIndexStr, 10);
        const targetIndex = parseInt(targetIndexStr, 10);

        if (isNaN(sourceIndex) || isNaN(targetIndex) ||
            sourceIndex < 0 || sourceIndex >= this.player.inventory.length ||
            targetIndex < 0 || targetIndex >= this.player.inventory.length ||
            sourceIndex === targetIndex) {
            console.warn(`Invalid inventory swap attempt: ${sourceIndexStr} -> ${targetIndexStr}`);
            return;
        }

        // Swap items in inventory array
        const temp = this.player.inventory[sourceIndex];
        this.player.inventory[sourceIndex] = this.player.inventory[targetIndex];
        this.player.inventory[targetIndex] = temp;

        // Update equipped item indices
        for (const slot in this.player.equipment) {
            if (this.player.equipment[slot] === sourceIndex) {
                this.player.equipment[slot] = targetIndex;
            } else if (this.player.equipment[slot] === targetIndex) {
                this.player.equipment[slot] = sourceIndex;
            }
        }

        this.ui.renderInventory();
    }

    requestItemDeletion(index) {
        const item = this.player.inventory[index];
        if (!item) {
            console.warn(`Deletion requested for empty slot index: ${index}`);
            return; // No item to delete
        }

        this.handleDestroyItem(index); // Call existing destroy logic directly
    }

    endGame(playerWon) {
        this.ui.showEndScreen(playerWon);


        if (this.currentCombat && this.currentCombat.intervalId) {
            clearInterval(this.currentCombat.intervalId);
            this.currentCombat = null;
        }
        // Clear the global tick interval
        if (this.globalTickIntervalId) {
            clearInterval(this.globalTickIntervalId);
            this.globalTickIntervalId = null;
        }
    }

    /** Relics are worn at once and take no room in the bag. */
    takeLootItem(item) {
        return item.type === 'relic' ? this.player.addRelic(item) : this.player.addItem(item);
    }

    handleIndividualLoot(type, index) {
        if (!this.pendingLoot) return;

        let itemTaken = false;
        let itemName = '';

        if (type === 'gold' && this.pendingLoot.gold > 0) {
            this.player.addGold(this.pendingLoot.gold);
            itemName = `${this.pendingLoot.gold} Gold`;
            this.addLog(`Collected ${itemName}.`);
            this.pendingLoot.gold = 0;
            itemTaken = true;
        } else if (type === 'item' && this.pendingLoot.items && index >= 0 && index < this.pendingLoot.items.length) {
            const item = this.pendingLoot.items[index];
            if (item && !item.looted) {
                itemName = item.name;
                if (this.takeLootItem(item)) {
                    item.looted = true;
                    this.addLog(`Picked up ${itemName}.`);
                    itemTaken = true;
                } else {
                    this.addLog(`Inventory full! Could not pick up ${itemName}.`);
                }
            }
        }

        // Refresh the loot UI regardless of success to update button states etc.
        new Loot(this, this.ui).handle(this.pendingLoot);

        if (this.isAllLootCollected()) this.finishLoot();
    }

    /** Moves on by itself once everything is taken and has reached the hero. */
    finishLoot() {
        const loot = this.pendingLoot;
        setTimeout(() => { if (this.pendingLoot === loot) this.continueLoot(); }, LootArt.TAKE_MS);
    }

    isAllLootCollected() {
        if (!this.pendingLoot) return true;

        if (this.pendingLoot.gold > 0) return false;

        if (this.pendingLoot.items && this.pendingLoot.items.length > 0) {
            const hasUnlootedItems = this.pendingLoot.items.some(item => !item.looted);
            return !hasUnlootedItems;
        }

        return true;
    }

    continueLoot() {
        if (!this.pendingLoot) return;
        // A relic is never left behind.
        this.pendingLoot.items.filter(item => item.type === 'relic' && !item.looted).forEach(relic => this.takeLootItem(relic));
        this.ui.renderRelics();
        this.pendingLoot = null;

        const defeatedName = this.lastDefeatedEnemyName;
        this.lastDefeatedEnemyName = null;

        const isBossDefeated = defeatedName && MONSTERS['ancient_dragon'] && defeatedName === MONSTERS['ancient_dragon'].name;

        if (isBossDefeated) {
            this.endGame(true);
        } else {
            // A fight has already given its XP. Chests and fishing give theirs here.
            if (!defeatedName) this.player.gainXp(1);
            this.proceedToNextRound();
        }
    }

    getRandomInt(min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    rollDamage(maxAttack) {
        if (maxAttack <= 0) return 0;
        return this.getRandomInt(0, maxAttack);
    }

    createItem(itemId) {
        const template = ITEMS[itemId];
        if (!template) {
            console.error(`Item template not found for ID: ${itemId}`);
            return null;
        }
        const newItem = JSON.parse(JSON.stringify(template));
        newItem.baseId = itemId; 
        return newItem;
    }

    continueAfterAreaTransition() {
        if (this.state !== 'area_transition') {
            console.warn("Tried to continue transition, but not in transition state.");
            return;
        }

        if (this.pendingNewAreaId) {
            this.currentArea = this.pendingNewAreaId;
        }
        const areas = Object.assign({}, ...AREA_CONFIG.map(tier => tier.areas));
        this.addLog(`You venture into ${areas[this.currentArea].name}!`);
        this.pendingAreaTransitionName = null;
        this.pendingNewAreaId = null;
        this.continueJourney();
    }

    getRandomMerchantDiscount() {
        let randomWeight = Math.random() * this.totalDiscountWeight;
        for (const discountInfo of this.weightedDiscounts) {
            randomWeight -= discountInfo.weight;
            if (randomWeight <= 0) {
                return discountInfo.percent;
            }
        }
        return 10; // Fallback just in case
    }

    gameTick() {
        const now = Date.now();
        const delta = now - this.lastGlobalTickTime;
        this.lastGlobalTickTime = now;
        const tickSeconds = delta / 1000;

        if (this.player.healOverTimeEffects && this.player.healOverTimeEffects.length > 0 && this.player.health > 0) {
            let totalHeal =0;
            let healThisTick = false;
            for (let i = this.player.healOverTimeEffects.length - 1; i >= 0; i--) {
                const hot = this.player.healOverTimeEffects[i];
                hot.timeLeft = Math.max(0, hot.timeLeft - tickSeconds);
                hot.tickCooldown = Math.max(0, hot.tickCooldown - tickSeconds);
                if (hot.tickCooldown <= 0 && hot.timeLeft > 0) {
                    const actualHeal = this.player.heal(hot.heal); // Use hot.heal instead of hot.rate
                    if (actualHeal >= 0) { // Log even if heal is 0 (e.g., full health)
                        this.addLog(`<span style="color: #66bb6a; font-style: italic;">Restoration heals you for ${actualHeal} HP.</span>`);
                    }
                    hot.tickCooldown = hot.interval; // Reset cooldown for next tick
                    totalHeal += actualHeal;
                    healThisTick = true;
                }
                if (hot.timeLeft <= 0) {
                    this.addLog(`<span style="font-style: italic;">A restoration effect wears off.</span>`);
                    this.player.healOverTimeEffects.splice(i, 1);
                    this.ui.updatePlayerStats();
                }
            }
            if (this.currentCombat && healThisTick) {
                this.ui.updateCombatantHealth('player', this.player.health, this.player.getMaxHealth(), totalHeal, 0, true);
            }
            this.ui.updatePlayerStats(); // Update stats after heal
        }
    }
}