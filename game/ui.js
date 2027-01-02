class UI {
    constructor() {
        this.cache = new CacheManager(this);
        this.tooltipManager = new TooltipManager(this);
        this.mapUI = new MapUI(this);
        this.pickUI = new PickUI(this);
        this.upgradeUI = new UpgradeUI(this);
        this.storeUI = new StoreUI(this);
        this.resultUI = new ResultUI(this);
        this.inventoryUI = new InventoryUI(this);
        this.equipmentUI = new EquipmentUI(this);
        this.statsUI = new StatsUI(this);
        this.combatUI = new CombatUI(this);
        this.areaUI = new AreaUI(this);
        this.splatUI = new SplatUI(this);
        this.roundUI = new RoundUI(this);
        this.EndUI = new EndUI(this);
        this.animationUI = new AnimationUI(this);
        this.startingUI = new Starting(this);
        this.relicsUI = new RelicsUI(this);
        this.talentUI = new TalentUI(this);
        this.levelUpUI = new LevelUpUI(this);
        this.stage = new StageUI(this);
        this.itemSheet = new ItemSheetUI(this);
        this.panels = new PanelsUI(this);
        this.quickBar = new QuickBarUI(this);
    }

    renderAll() {
        this.renderInventory();
        this.renderEquipment();
        this.updatePlayerStats();
        this.renderRelics();
    }

    clearMainArea() { this.cache.clearMainArea(); this.renderAll(); }

    renderStarting(game) { this.startingUI.render(game); }
    renderLoot(lootItems, goldAmount) { this.lootUI.render(lootItems, goldAmount); }
    renderRound(currentRound, maxRounds) { this.roundUI.render(currentRound, maxRounds); }
    renderArea(areaName) { this.panels.close(); this.areaUI.render(areaName); }
    renderInventory() {
        this.upgradeUI.refresh();
        this.storeUI.refresh();
        this.pickUI.refresh();
        this.inventoryUI.render();
        this.panels.renderBagCount(this.game.player.inventory);
        this.itemSheet.refresh();
        if (this.game.state === 'combat') this.quickBar.update();
    }
    renderEquipment() {
        this.equipmentUI.render();
        this.stage.dress(this.game.player);
        this.mapUI.dress();
    }
    updatePlayerStats() { this.statsUI.render(); this.renderRelics(); }
    renderRelics() { this.relicsUI.render(); }
    renderCombat(player, enemy) { this.panels.close(); this.combatUI.render(player, enemy); }
    updateCombatTimers(playerTimer, enemyTimer, playerDelay = 0,
        enemyBreathTimer, enemyBreathInterval,
        enemyStunTimer, enemyStunInterval,
        enemyFormSwitchTimer, enemyFormSwitchInterval, currentForm) { this.combatUI.updateCombatTimers(playerTimer, enemyTimer, playerDelay,
            enemyBreathTimer, enemyBreathInterval,
            enemyStunTimer, enemyStunInterval,
            enemyFormSwitchTimer, enemyFormSwitchInterval, currentForm); }
    updateCombatStats(player, enemy) { this.combatUI.updateCombatStats(player, enemy); }
    updateCombatantHealth(who, current, max, damage = 0, blocked = 0, isHeal = false, fullBlock = false) { this.combatUI.updateCombatantHealth(who, current, max, damage, blocked, isHeal, fullBlock); }
    showCoatHit(soaked) { this.splatUI.render('.enemy-side', `Coat -${soaked}`, 'coat'); this.stage.hit('enemy'); }
    createDamageSplat(selector, amount, type = 'damage', blocked = 0, fullBlock = false) { this.splatUI.render(selector, amount, type, blocked, fullBlock); }
    renderPick(choice) { this.panels.close(); this.pickUI.render(choice); }
    renderLevelUp(levelUp) { this.panels.close(); this.levelUpUI.render(levelUp); }
    renderTalents(screen) { this.panels.close(); this.talentUI.render(screen); }
    renderUpgrade(station) { this.panels.close(); this.upgradeUI.render(station); }
    renderStore(store) { this.panels.close(); this.storeUI.render(store); }
    renderResult(result) { this.panels.close(); this.resultUI.render(result); }
    renderMap(map) { this.panels.close(); this.mapUI.render(map); }
    showTooltip(text, tooltipElement, event) { this.tooltipManager.showTooltip(text, tooltipElement, event);}
    hideTooltip(tooltipElement) { this.tooltipManager.hideTooltip(tooltipElement); }
    addStatTooltipListeners() { this.tooltipManager.addStatTooltipListeners(); }
    showEndScreen(win) { this.EndUI.render(win); }
    playPlayerAnimation(animationClass, duration) { this.animationUI.playPlayerAnimation(animationClass, duration); }

    getItemSprite(item) {
        let svg = window.itemSprites?.[item.baseId || item.id];
        if (!svg) return '';
        for (const effect of ['Sharpened', 'Honed', 'Reinforced', 'Fortified', 'Forged']) {
            const overlay = window.spriteEffects?.[effect.toLowerCase()];
            if (item[`is${effect}`] && overlay) svg = svg.replace('</svg>', `${overlay}</svg>`);
        }
        return svg;
    }

    formatItemDescription(item) {
        if (!item) return '';
        let desc = item.description || 'No description available.';
        const boost = item.isPotion && Object.keys(item.stats || {}).find(stat => Player.BREWED_STATS.includes(stat));
        if (boost && this.game.player.hasRelic('relic_strong_brew')) desc += `\nStrong Brew: ${boost === 'tempSpeed' ? '0.1s' : '1'} extra.`;
        if (item.healAmount && !item.isPotion && this.game.player.hasTalent('hearty_food')) desc += `\nHearty Food: ${Player.HEARTY_BONUS} extra.`;
        const levelReq = item.levelRequirement;

        if (levelReq !== undefined) {
            const playerLevel = this.game.player.level;
            const color = playerLevel >= levelReq ? '#4CAF50' : '#f44336';
            const replacement = `<span style="color: ${color}; font-weight: bold;">Level Required: ${levelReq}</span>`;
            
            // Check if it's already in the description (from data files)
            if (desc.includes('Level Required:')) {
                desc = desc.replace(/Level Required: \d+/, replacement);
            } else {
                // If not in description, append it
                desc = `${replacement}<br>${desc}`;
            }
        }
        return Icons.inline(desc.replace(/\n/g, '<br>'));
    }

    triggerEnemyFormSwitchAnimation(newForm) {
        if (this.combatUI && typeof this.combatUI.triggerEnemyFormSwitchAnimation === 'function') {
            this.combatUI.triggerEnemyFormSwitchAnimation(newForm);
        } else {
            const enemySide = document.querySelector('.enemy-side');
            if (enemySide) {
                enemySide.classList.add('enemy-form-switch-pulse');
                setTimeout(() => {
                    enemySide.classList.remove('enemy-form-switch-pulse');
                }, 600); 
            }
        }
    }

    getEventAreaContainer(id) {
        // Implementation of getEventAreaContainer method
    }
}