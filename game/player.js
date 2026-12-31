class Player {
    static MAX_LEVEL = 5;
    /** Extra health from the Feast talent's first food. */
    static FEAST_BONUS = 2;

    constructor() {
        this.gold = 0;
        this.maxHealth = 10;
        this.health = 10;
        this.baseAttack = 0;
        this.baseDefense = 0;
        this.xp = 0;
        this.level = 1;
        this.relics = [];
        this.inventory = new Array(18).fill(null);
        this.equipment = {
            helm: null,
            body: null,
            legs: null,
            weapon: null,
            shield: null,
            ring: null
        };
        this.attackTimer = 0;
        this.pendingActionDelay = 0;
        this.defaultAttackSpeed = 2.0;
        this.tempAttack = 0;
        this.tempDefense = 0;
        this.tempSpeedReduction = 0;
        this.shrineAttackIncrease = 0;
        this.shrineDefenseIncrease = 0;
        this.shrineSpeedReduction = 0;
        this.talents = new Set(); // Ids from data/talents.js.
        this.levelUpsToSpend = 0; // Talent points.
        this.healOverTimeEffects = [];
        this.activeEffects = {};
        this.isStunned = false;

        // Track stats for relics
        this.monsterKills = 0;
        this.attacksCount = 0;
        this.hitsCount = 0;
    }

    getXpToNextLevel() {
        return this.level * 5;
    }

    get isMaxLevel() { return this.level >= Player.MAX_LEVEL; }

    gainXp(amount) {
        if (this.isMaxLevel) return;
        game?.addLog(`Gained ${amount} XP!`);
        this.xp += amount;
        while (!this.isMaxLevel && this.xp >= this.getXpToNextLevel()) {
            this.xp -= this.getXpToNextLevel();
            this.levelUp();
        }
        if (this.isMaxLevel) this.xp = 0;
    }

    levelUp() {
        this.level++;
        this.levelUpsToSpend++; // The game shows the talent wheel before the next round.
        this.maxHealth += LEVEL_UP_HEALTH;
        this.heal(LEVEL_UP_HEALTH);
        game?.addLog(`<span style="color: #ffd700; font-weight: bold;">LEVEL UP! You are now level ${this.level}! +${LEVEL_UP_HEALTH} max health.</span>`);
    }

    getMaxHealth() {
        let totalMaxHealth = this.maxHealth;
        Object.values(this.equipment).forEach(index => {
            if (index !== null && this.inventory[index]?.stats?.maxHealth) {
                totalMaxHealth += this.inventory[index].stats.maxHealth;
            }
        });

        // Relic: Revive on death with 20% health (not a max health boost but a relic)
        // Relic: +1 health when resting (handled in Rest event)

        return totalMaxHealth;
    }

    getAttack() {
        let totalAttack = this.baseAttack + this.tempAttack;
        const weaponIndex = this.equipment.weapon;
        const weapon = weaponIndex !== null ? this.inventory[weaponIndex] : null;
        
        if (weapon && weapon.stats?.attack) {
            totalAttack += weapon.stats.attack;
        }
        const ringIndex = this.equipment.ring;
        if (ringIndex !== null && this.inventory[ringIndex]?.stats?.attack) {
            totalAttack += this.inventory[ringIndex].stats.attack;
        }

        // Relic Effects
        this.relics.forEach(relic => {
            if (relic.id === 'relic_sword_atk' && weapon?.id?.includes('sword')) {
                totalAttack += 1;
            }
            if (relic.id === 'relic_hammer_atk' && weapon?.id?.includes('hammer')) {
                totalAttack += 1;
            }
            if (relic.id === 'relic_dagger_atk' && weapon?.id?.includes('dagger')) {
                totalAttack += 1;
            }
            if (relic.id === 'relic_no_platebody_atk' && this.equipment.body === null) {
                totalAttack += 2;
            }
            if (relic.id === 'relic_boss_atk' && game?.currentCombat?.enemy?.isBoss) {
                totalAttack += 1;
            }
            if (relic.id === 'relic_low_health_atk' && (this.health / this.getMaxHealth()) < 0.3) {
                totalAttack += 2;
            }
        });

        return totalAttack;
    }

    getAttackSpeed() {
        const weaponIndex = this.equipment.weapon;
        const weapon = weaponIndex !== null ? this.inventory[weaponIndex] : null;
        let baseSpeed = weapon !== null ? (weapon.speed ?? this.defaultAttackSpeed) : this.defaultAttackSpeed;
        
        if(this.equipment.ring != null && this.inventory[this.equipment.ring]?.stats?.speedBonus) {
            baseSpeed = baseSpeed - this.inventory[this.equipment.ring].stats.speedBonus;
        }

        // Relic Speed Bonuses
        let relicSpeedBonus = 0;
        this.relics.forEach(relic => {
            if (relic.id === 'relic_sword_speed' && weapon?.id?.includes('sword')) {
                relicSpeedBonus += baseSpeed * 0.1;
            }
            if (relic.id === 'relic_hammer_speed' && weapon?.id?.includes('hammer')) {
                relicSpeedBonus += baseSpeed * 0.1;
            }
            if (relic.id === 'relic_dagger_speed' && weapon?.id?.includes('dagger')) {
                relicSpeedBonus += baseSpeed * 0.1;
            }
            if (relic.id === 'relic_no_helm_speed' && this.equipment.helm === null) {
                relicSpeedBonus += baseSpeed * 0.1;
            }
            if (relic.id === 'relic_kill_speed') {
                relicSpeedBonus += baseSpeed * (this.monsterKills * 0.01);
            }
        });
        baseSpeed -= relicSpeedBonus;

        let totalSpeedReduction = this.tempSpeedReduction;
        const ringIndex = this.equipment.ring;
        if (ringIndex !== null && this.inventory[ringIndex]?.stats?.speedReduction) {
            totalSpeedReduction += this.inventory[ringIndex].stats.speedReduction;
        }
        if (this.shrineSpeedReduction) {
            totalSpeedReduction += this.shrineSpeedReduction;
        }

        const enemy = this.fight?.enemy;
        const finishing = this.hasTalent('finish_them') && enemy?.health > 0 && enemy.health < enemy.maxHealth / 2;

        return Math.max(0.5, (baseSpeed - totalSpeedReduction) * (finishing ? 0.85 : 1));
    }

    getDefense() {
        let totalDefense = this.baseDefense + this.tempDefense;
        Object.values(this.equipment).forEach(index => {
            if (index !== null && this.inventory[index]?.stats?.defense) {
                totalDefense += this.inventory[index].stats.defense;
            }
        });

        // Relic Effects
        this.relics.forEach(relic => {
            if (relic.id === 'relic_shield_def' && this.equipment.shield !== null) {
                totalDefense += 1;
            }
            if (relic.id === 'relic_matching_armor_def') {
                const body = this.equipment.body !== null ? this.inventory[this.equipment.body] : null;
                const legs = this.equipment.legs !== null ? this.inventory[this.equipment.legs] : null;
                if (body && legs && body.id.split('_')[0] === legs.id.split('_')[0] && body.id.includes('armor') && legs.id.includes('legs')) {
                    totalDefense += 3;
                }
            }
        });

        return totalDefense;
    }

    // --- Added Getters for Temporary Bonuses ---
    getTempAttackBonus() {
        return this.tempAttack;
    }

    getTempDefenseBonus() {
        return this.tempDefense;
    }
    // -----------------------------------------

    takeDamage(amount) {
        const defenseRoll = game.rollDamage(this.getDefense());
        
        // Relic: Defense no longer rolls for 0
        let finalDefenseRoll = defenseRoll;
        if (this.hasRelic('relic_no_zero_def') && finalDefenseRoll === 0 && this.getDefense() > 0) {
            finalDefenseRoll = 1;
        }

        const actualBlocked = Math.min(amount, finalDefenseRoll);
        const actualDamage = Math.max(0, amount - actualBlocked);
        
        // Relic: Reflect 1 damage per attack
        if (this.hasRelic('relic_reflect_damage') && game?.currentCombat) {
            game.currentCombat.enemy.health = Math.max(0, game.currentCombat.enemy.health - 1);
            game.addLog(`<span style="color: #e57373;">Relic reflects 1 damage to ${game.currentCombat.enemy.name}!</span>`);
        }

        this.health = Math.max(0, this.health - actualDamage);

        // Relic: Revive on death with 20% health
        if (this.health <= 0 && this.hasRelic('relic_revive')) {
            this.health = Math.floor(this.getMaxHealth() * 0.2);
            this.removeRelic('relic_revive');
            game.addLog(`<span style="color: #ffeb3b; font-weight: bold;">Relic Consumed! You revived with 20% health!</span>`);
            return { actualDamage, actualBlocked, isDead: false };
        }

        return { actualDamage, actualBlocked, isDead: this.health <= 0 };
    }

    /** The fight going on right now, if any. */
    get fight() { return window.game?.state === 'combat' ? window.game.currentCombat : null; }

    /** Takes health away, unless Last Stand is protecting the hero. Returns how much damage was really done. */
    loseHealth(amount) {
        const { fight } = this;
        if (fight?.safeSeconds > 0) return 0;
        this.health = Math.max(0, this.health - amount);
        if (this.health <= 0 && fight && !fight.usedLastStand && this.hasTalent('last_stand')) {
            this.health = 1;
            fight.lastStand();
        }
        return amount;
    }

    /** Damage that defense can't block. Returns how much was really done. */
    takeRawDamage(amount) {
        const damage = this.loseHealth(amount);

        // Relic: Revive on death with 20% health
        if (this.health <= 0 && this.hasRelic('relic_revive')) {
            this.health = Math.floor(this.getMaxHealth() * 0.2);
            this.removeRelic('relic_revive');
            game.addLog(`<span style="color: #ffeb3b; font-weight: bold;">Relic Consumed! You revived with 20% health!</span>`);
        }
        return damage;
    }

    heal(amount) {
        if (this.health == 0) return 0;
        const maxHealth = this.getMaxHealth();
        const healedAmount = Math.min(amount, maxHealth - this.health);
        this.health = Math.min(maxHealth, this.health + amount);
        return healedAmount;
    }

    addGold(amount) {
        this.gold += amount;
    }

    spendGold(amount) {
        if (this.gold >= amount) {
            this.gold -= amount;
            return true;
        }
        return false;
    }

    findFreeInventorySlot() {
        return this.inventory.findIndex(slot => slot === null);
    }

    addItem(item) {
        const freeSlotIndex = this.findFreeInventorySlot();
        if (freeSlotIndex !== -1) {
            this.inventory[freeSlotIndex] = item;
            return true;
        }
        return false;
    }

    hasItem(id) { return this.inventory.some(item => item?.id === id); }

    removeItem(index) {
        if (index >= 0 && index < this.inventory.length && this.inventory[index]) {
            const item = this.inventory[index];
            this.unequipItem(index);
            this.inventory[index] = null;
            return item;
        }
        return null;
    }

    equipItem(index) {
        if (index < 0 || index >= this.inventory.length || !this.inventory[index]) {
            return { success: false, message: "Invalid inventory slot." };
        }

        const itemToEquip = this.inventory[index];
        
        // Level Requirement Check
        if (itemToEquip.levelRequirement && this.level < itemToEquip.levelRequirement) {
            return { success: false, message: `Requires Level ${itemToEquip.levelRequirement} to equip.` };
        }

        if (itemToEquip.type !== 'weapon' && itemToEquip.type !== 'armor' && itemToEquip.type !== 'ring') {
            return { success: false, message: "Cannot equip this item type." };
        }

        const slot = itemToEquip.slot;
        if (!slot || !this.equipment.hasOwnProperty(slot)) {
            return { success: false, message: "Item cannot be equipped in any slot." };
        }

        // Handle unequipping shield if equipping 2H weapon
        if (itemToEquip.type === 'weapon' && itemToEquip.hands === 2 && this.equipment.shield !== null) {
            const shieldIndex = this.equipment.shield;
            const unequipResult = this.unequipItem(shieldIndex);
            if (!unequipResult.success) {
                return { success: false, message: "Could not unequip shield to equip 2H weapon (should not happen unless logic error)." };
            }
            game?.addLog(`Unequipped ${this.inventory[shieldIndex]?.name} to equip 2H weapon.`);
        }
        // Handle unequipping 2H weapon if equipping shield
        if (itemToEquip.slot === 'shield' && this.equipment.weapon !== null && this.inventory[this.equipment.weapon]?.hands === 2) {
            const weaponIndex = this.equipment.weapon;
            const unequipResult = this.unequipItem(weaponIndex);
            if (!unequipResult.success) {
                return { success: false, message: "Could not unequip 2H weapon to equip shield (should not happen unless logic error)." };
            }
            game?.addLog(`Unequipped ${this.inventory[weaponIndex]?.name} to equip shield.`);
        }

        const currentlyEquippedIndex = this.equipment[slot];

        if (currentlyEquippedIndex !== null && currentlyEquippedIndex !== index) {
            const unequipResult = this.unequipItem(currentlyEquippedIndex);
            if (!unequipResult.success) {
                return { success: false, message: "Could not unequip the previous item (should not happen unless logic error)." };
            }
        }

        this.equipment[slot] = index;
        return { success: true, item: itemToEquip, previouslyEquippedIndex: currentlyEquippedIndex };
    }

    unequipItem(index) {
        if (index < 0 || index >= this.inventory.length || !this.inventory[index]) {
            return { success: false, message: "Invalid inventory index." };
        }

        let foundSlot = null;
        for (const slotName in this.equipment) {
            if (this.equipment[slotName] === index) {
                foundSlot = slotName;
                break;
            }
        }

        if (!foundSlot) {
            return { success: false, message: "Item is not equipped." };
        }

        const item = this.inventory[index];
        this.equipment[foundSlot] = null;
        return { success: true, item: item, slot: foundSlot };
    }

    useItem(index) {
        if (index < 0 || index >= this.inventory.length || !this.inventory[index]) {
            return { success: false, message: "Invalid inventory slot." };
        }
        const item = this.inventory[index];

        if (this.isStunned && item.useAction === 'Eat' && game && game.state === 'combat') {
            return { success: false, message: "You are stunned and cannot eat!" };
        }

        if (item.type === 'consumable' && item.healAmount) {
            let finalHealAmount = item.healAmount;
            
            // Relic: Fish heal additional +1 health
            if (this.hasRelic('relic_fish_heal_bonus') && item.id.includes('fish')) {
                finalHealAmount += 1;
            }

            const isFeast = !item.isPotion && this.feastReady;
            if (isFeast) finalHealAmount += Player.FEAST_BONUS;
            if (!item.isPotion) this.fight?.ate();

            const healed = this.heal(finalHealAmount);
            if (healed > 0 || finalHealAmount === 0) {
                this.inventory[index] = null;
                
                // Relic: Eating no longer has a delay
                let delay = item.isPotion ? 0 : 2.0;
                if ((isFeast || this.hasRelic('relic_no_eat_delay')) && !item.isPotion) {
                    delay = 0;
                }
                
                // Prompt: "Allow the player to eat food (without a delay if the fight hasn't initially started yet)"
                if (game?.currentCombat && !game.currentCombat.isStarted && !item.isPotion) {
                    delay = 0;
                }

                return { success: true, message: `You ${item.useAction || 'use'} ${item.name}. Healed ${healed} HP.`, item: item, actionDelay: delay, healedAmount: healed };
            } else {
                this.inventory[index] = null;
                let delay = item.isPotion ? 0 : 2.0;
                if ((isFeast || this.hasRelic('relic_no_eat_delay')) && !item.isPotion) {
                    delay = 0;
                }
                if (game?.currentCombat && !game.currentCombat.isStarted && !item.isPotion) {
                    delay = 0;
                }
                return { success: true, message: `You ${item.useAction || 'use'} ${item.name}, but were already full health.`, item: item, actionDelay: delay, healedAmount: 0 };
            }
        }

        if (item.type === 'consumable') {
            // Handle Heal Over Time Potions FIRST
            if (item.healOverTime) {
                const hotData = item.healOverTime;
                this.healOverTimeEffects.push({
                    timeLeft: hotData.duration,
                    duration: hotData.duration,
                    heal: hotData.heal,
                    interval: hotData.interval,
                    tickCooldown: hotData.interval
                });
                this.inventory[index] = null;
                return {
                    success: true,
                    message: `Used ${item.name}. Started healing.`, item: item,
                    actionDelay: item.isPotion ? 0 : 2.0,
                    item: item
                };
            }

            // Handle Stat-Boosting Potions
            if (item.stats) {
                let buffType = null;
                let buffAmount = 0;

                if (item.stats.tempAttack) {
                    buffType = 'attack';
                    buffAmount = this.getPotionBoost(item, 'tempAttack');
                    this.tempAttack += buffAmount;
                }
                if (item.stats.tempDefense) {
                    buffType = 'defense';
                    buffAmount = this.getPotionBoost(item, 'tempDefense');
                    this.tempDefense += buffAmount;
                }
                if (item.stats.tempSpeed) {
                    buffType = 'speed';
                    buffAmount = this.getPotionBoost(item, 'tempSpeed');
                    this.tempSpeedReduction += buffAmount;
                }

                this.inventory[index] = null;
                return {
                    success: true,
                    message: `Used ${item.name}. Buff applied!`, item: item,
                    actionDelay: item.isPotion ? 0 : 2.0,
                    buffType: buffType,
                    buffAmount: buffAmount
                };
            }
        }

        return { success: false, message: "This item cannot be used like that." };
    }

    resetCombatBuffs() {
        this.tempAttack = 0;
        this.tempDefense = 0;
        this.tempSpeedReduction = 0;
        this.activeEffects = {};
        this.isStunned = false;
        this.attacksCount = 0;
        this.hitsCount = 0;
    }

    hasTalent(id) { return this.talents.has(id); }

    /** The Feast talent: true until something is eaten in this fight. */
    get feastReady() { return Boolean(this.hasTalent('feast') && this.fight && !this.fight.hasEaten); }

    /** How much a potion adds to a stat, including the Strong Brew talent. */
    getPotionBoost(item, stat) {
        const extra = item.isPotion && this.hasTalent('strong_brew') ? (stat === 'tempSpeed' ? 0.1 : 1) : 0;
        return Math.round((item.stats[stat] + extra) * 10) / 10;
    }

    /** The Trophy Hunter talent: true if beating this monster gives extra XP. */
    isTrophy({ isBoss, difficulty }) {
        return this.hasTalent('trophy_hunter') && !this.isMaxLevel && (Boolean(isBoss) || ['medium', 'hard'].includes(difficulty));
    }

    /** The Careful Hands talent: true if this tool will survive being used once more. */
    willSurviveUse(tool) { return Boolean(tool) && !tool.isWorn && this.hasTalent('careful_hands'); }

    hasRelic(relicId) {
        return this.relics.some(r => r.id === relicId);
    }

    addRelic(relic) {
        if (!this.hasRelic(relic.id)) {
            this.relics.push(relic);
            game?.addLog(`<span style="color: #e3b0ee; font-weight: bold;">Acquired Relic: ${relic.name}!</span>`);
            return true;
        }
        return false;
    }

    removeRelic(relicId) {
        const index = this.relics.findIndex(r => r.id === relicId);
        if (index !== -1) {
            this.relics.splice(index, 1);
            return true;
        }
        return false;
    }
}