/** The card that opens when an item is tapped: what it is, and buttons for what can be done with it. */
class ItemSheetUI {
    constructor(ui) {
        this.ui = ui;
        this.element = document.getElementById('item-sheet');
        this.close();
    }

    get isOpen() { return Boolean(this.element) && !this.element.hidden; }

    open(index) {
        const item = this.ui.game.player.inventory[index];
        if (!item || !this.element) return;
        this.index = index;
        this.item = item;
        this.confirmingDestroy = false;
        this.element.hidden = false;
        this.render();
    }

    close() {
        if (this.element) this.element.hidden = true;
        this.item = null;
    }

    /** Keeps an open card in step with the bag, and closes it if its item has gone. */
    refresh() {
        if (!this.isOpen) return;
        if (this.ui.game.player.inventory[this.index] !== this.item) this.close();
        else this.render();
    }

    /** Why the item cannot be used right now, or null. */
    getBlockedReason() {
        const { player, state } = this.ui.game;
        if (state === 'combat' && player.isStunned) return 'You are stunned.';
        if (this.item.xp && player.elixirBlock) return player.elixirBlock;
        if (this.item.isThrown && state !== 'combat') return 'Throw it at an enemy in a fight.';
        const working = player.potionInTheWay(this.item);
        if (working) return `Your ${working.item.name} is still working.`;
        return null;
    }

    /** How far off the level is that this item needs, or that an elixir helps to reach. */
    getXpHint() {
        const { player } = this.ui.game;
        const level = this.item.levelRequirement > player.level ? this.item.levelRequirement : this.item.xp && !player.isMaxLevel ? player.level + 1 : 0;
        return level ? `${player.xpToLevel(level)} XP to level ${level}` : '';
    }

    getActions() {
        const { game } = this.ui;
        const { item, index } = this;
        const blocked = Boolean(this.getBlockedReason());

        const actions = [];
        const station = this.ui.upgradeUI.offers(item);
        if (station) actions.push({ label: 'Choose to improve', primary: true, run: () => { this.ui.upgradeUI.choose(item); this.ui.panels.close(); } });

        if (['weapon', 'armor', 'ring'].includes(item.type)) {
            const isEquipped = Object.values(game.player.equipment).includes(index);
            const levelTooLow = item.levelRequirement > game.player.level;
            if (isEquipped) {
                actions.push({ label: 'Unequip', primary: !station, disabled: blocked, run: () => game.handleUnequipItem(index) });
            } else {
                actions.push({
                    label: levelTooLow ? `Needs level ${item.levelRequirement}` : 'Equip',
                    primary: !station,
                    disabled: blocked || levelTooLow,
                    run: () => game.handleEquipItem(index)
                });
            }
        } else if (item.type === 'consumable' && item.useAction) {
            actions.push({ label: item.useAction, primary: true, disabled: blocked, run: () => game.handleUseItem(index) });
        }

        actions.push({
            label: this.confirmingDestroy ? 'Tap again to destroy' : 'Destroy',
            danger: true,
            keepOpen: !this.confirmingDestroy,
            run: () => {
                if (this.confirmingDestroy) game.requestItemDeletion(index);
                else { this.confirmingDestroy = true; this.render(); }
            }
        });
        return actions;
    }

    render() {
        const blockedReason = this.getBlockedReason();
        const xpHint = this.getXpHint();
        const sprite = this.ui.getItemSprite(this.item);
        this.element.innerHTML = `
            <div class="item-sheet-top">
                ${sprite ? `<div class="item-sheet-art">${sprite}</div>` : ''}
                <div>
                    <h2 id="item-sheet-name">${this.item.name}</h2>
                    <p>${this.ui.formatItemDescription(this.item)}</p>
                    ${xpHint ? `<p class="item-sheet-xp">${xpHint}</p>` : ''}
                    ${blockedReason ? `<p class="item-sheet-blocked">${blockedReason}</p>` : ''}
                </div>
            </div>
            <div class="item-sheet-actions"></div>`;

        const row = this.element.querySelector('.item-sheet-actions');
        const addButton = (label, className, disabled, onClick) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.className = className;
            button.disabled = Boolean(disabled);
            button.onclick = onClick;
            row.appendChild(button);
        };
        this.getActions().forEach(action => {
            const className = action.primary ? 'primary' : action.danger ? 'danger' : '';
            addButton(action.label, className, action.disabled, () => {
                action.run();
                if (!action.keepOpen) this.close();
            });
        });
        addButton('Close', '', false, () => this.close());
    }
}
