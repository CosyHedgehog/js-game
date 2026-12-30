/**
 * The row of food and potions on the fight screen. One button for each kind, used with a single tap.
 * It fills itself from the bag, so new food and potions appear here without any changes.
 */
class QuickBarUI {
    constructor(ui) {
        this.ui = ui;
        this.element = document.getElementById('quick-bar');
        this.kinds = [];
        this.buttons = {};
        this.element.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            if (button) this.use(button.dataset.id);
        });
    }

    /** Called when a fight begins. */
    start() {
        this.kinds = [];
        this.buttons = {};
        this.element.innerHTML = '';
        this.element.scrollLeft = 0;
        this.update();
    }

    /** Runs many times a second, so the page is only touched when something has changed. */
    update() {
        const { player } = this.ui.game;
        const carried = player.inventory.filter(item => item?.type === 'consumable' && item.useAction);

        // A kind that runs out keeps its place until the fight ends, so the others never move under your finger.
        carried.forEach(item => { if (!this.kinds.some(kind => kind.id === item.id)) this.kinds.push(item); });
        this.kinds.sort((a, b) => this.getOrder(a) - this.getOrder(b));

        this.element.hidden = this.kinds.length === 0;
        this.kinds.forEach((kind, position) => {
            const button = this.buttons[kind.id] ??= this.createButton(kind);
            if (this.element.children[position] !== button) this.element.insertBefore(button, this.element.children[position] || null);

            const count = carried.filter(item => item.id === kind.id).length;
            const blocked = this.getBlockedReason(kind);
            const drawing = [count, blocked, this.getWait(kind), this.getEffect(kind)].join('|');
            if (button.dataset.drawing === drawing) return;
            button.dataset.drawing = drawing;

            // The button itself is kept, so a tap that is under way still counts.
            button.disabled = Boolean(blocked);
            button.title = blocked ? `${kind.name}: ${blocked}` : kind.name;
            button.setAttribute('aria-label', `${kind.useAction} ${kind.name}, ${count} left${blocked ? `. ${blocked}` : ''}`);
            button.querySelector('.quick-count').textContent = count;
            button.querySelector('.quick-effect').innerHTML = this.getEffect(kind);
            button.querySelector('.quick-note').textContent = count ? blocked || this.getWait(kind) : '';
        });
    }

    createButton(kind) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.id = kind.id;
        button.innerHTML = `${this.ui.getItemSprite(kind) || kind.name}<span class="quick-count"></span><span class="quick-effect"></span><span class="quick-note"></span>`;
        return button;
    }

    use(id) {
        const index = this.ui.game.player.inventory.findIndex(item => item?.id === id);
        if (index !== -1) this.ui.game.handleUseItem(index);
        this.update();
    }

    /** A word or two on why it can't be used right now, or an empty string. */
    getBlockedReason(kind) {
        const { player } = this.ui.game;
        if (!player.inventory.some(item => item?.id === kind.id)) return 'None left';
        if (player.isStunned) return 'Stunned';
        if (kind.healAmount && player.health >= player.getMaxHealth()) return 'Full health';
        return '';
    }

    /** Eating holds up the hero's next attack. Potions don't, and nor does eating before the fight starts. */
    getWait(kind) {
        const { player, currentCombat } = this.ui.game;
        if (kind.isPotion || player.hasRelic('relic_no_eat_delay') || !currentCombat?.isStarted) return '';
        return '2s delay';
    }

    getEffect({ id, healAmount, healOverTime, stats = {} }) {
        const bonus = id.includes('fish') && this.ui.game.player.hasRelic('relic_fish_heal_bonus') ? 1 : 0;
        if (healAmount) return `+${healAmount + bonus} ${Icons.stat('health')}`;
        if (healOverTime) return `+${healOverTime.heal * healOverTime.duration / healOverTime.interval} ${Icons.stat('health')}`;
        if (stats.tempAttack) return `+${stats.tempAttack} ${Icons.stat('attack')}`;
        if (stats.tempDefense) return `+${stats.tempDefense} ${Icons.stat('defense')}`;
        if (stats.tempSpeed) return `-${stats.tempSpeed}s ${Icons.stat('speed')}`;
        return '';
    }

    /** Healing first, weakest to strongest, then slow healing, then boosts. */
    getOrder({ healAmount, healOverTime, isPotion }) {
        if (healAmount) return (isPotion ? 100 : 0) + healAmount;
        return healOverTime ? 200 + healOverTime.heal : 300;
    }
}
