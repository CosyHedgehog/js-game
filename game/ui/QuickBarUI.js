/**
 * The row of food and potions on the fight screen. One button for each kind, used with a single tap.
 * It fills itself from the bag, so new food and potions appear here without any changes.
 * Food and potions are always both shown, with an empty space if there are none, so that players know they exist.
 * A kind that runs out leaves an empty space until the fight is over, so nothing moves under the player's finger.
 */
class QuickBarUI {
    constructor(ui) {
        this.ui = ui;
        this.element = document.getElementById('quick-bar');
        this.buttons = {};
        this.kinds = []; // Everything carried at some point in this fight.
        // The bar outlives each run, so this replaces the handler of the run before instead of adding to it.
        this.element.onclick = (event) => {
            const button = event.target.closest('button');
            if (button) this.use(button.dataset.id);
        };
    }

    /** Called when a fight begins. */
    start() {
        this.buttons = {};
        this.kinds = [];
        this.element.innerHTML = [['food', 'Food'], ['potions', 'Potions']].map(([id, name]) => `
            <div class="quick-group" data-group="${id}" role="group" aria-label="${name}">
                <div class="quick-label">${name}<span class="quick-wait"></span></div>
                <div class="quick-row"><span class="quick-empty" role="img" aria-label="None"></span></div>
            </div>`).join('');
        this.element.scrollLeft = 0;
        this.update();
    }

    /** Runs many times a second, so the page is only touched when something has changed. */
    update() {
        const carried = this.ui.game.player.inventory.filter(item => item?.type === 'consumable' && item.useAction);
        carried.forEach(item => {
            if (!this.kinds.some(kind => kind.id === item.id)) this.kinds.push(item);
        });
        const kinds = this.kinds.sort((a, b) => this.getOrder(a) - this.getOrder(b));

        this.element.hidden = false;
        this.element.querySelectorAll('.quick-group').forEach(group => {
            const isPotions = group.dataset.group === 'potions';
            this.updateGroup(group, kinds.filter(kind => Boolean(kind.isPotion) === isPotions), carried);
        });
    }

    updateGroup(group, kinds, carried) {
        const isOut = !kinds.some(kind => carried.some(item => item.id === kind.id));
        group.classList.toggle('is-out', isOut);
        group.querySelector('.quick-empty').hidden = kinds.length > 0;
        if (!kinds.length) return;

        const wait = this.getWait(kinds[0]);
        const label = group.querySelector('.quick-wait');
        if (!isOut && label.textContent !== wait) label.textContent = wait;

        const row = group.querySelector('.quick-row');
        kinds.forEach((kind, position) => {
            const button = this.buttons[kind.id] ??= this.createButton(kind);
            if (row.children[position] !== button) row.insertBefore(button, row.children[position] || null);

            const count = carried.filter(item => item.id === kind.id).length;
            const blocked = count ? this.getBlockedReason(kind) : 'None left';
            const drawing = [count, blocked, this.getEffect(kind)].join('|');
            if (button.dataset.drawing === drawing) return;
            button.dataset.drawing = drawing;

            // The button itself is kept, so a tap that is under way still counts.
            button.disabled = Boolean(blocked);
            button.classList.toggle('is-out', !count);
            button.title = blocked ? `${kind.name}: ${blocked}` : kind.name;
            button.setAttribute('aria-label', `${kind.useAction} ${kind.name}, ${count} left${blocked ? `. ${blocked}` : ''}`);
            button.querySelector('.quick-count').textContent = count;
            button.querySelector('.quick-effect').innerHTML = this.getEffect(kind);
            button.querySelector('.quick-note').textContent = blocked;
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
        if (player.isStunned) return 'Stunned';
        if (kind.healAmount && player.health >= player.getMaxHealth()) return 'Full health';
        return '';
    }

    /** Eating holds up the hero's next attack. Potions don't, and nor does eating before the fight starts. */
    getWait(kind) {
        const { player, currentCombat } = this.ui.game;
        if (kind.isPotion || player.feastReady || player.hasRelic('relic_no_eat_delay') || !currentCombat?.isStarted) return '';
        return '2s delay';
    }

    getEffect(kind) {
        const { id, healAmount, healOverTime, isPotion, stats = {} } = kind;
        const { player } = this.ui.game;
        const bonus = id.includes('fish') && player.hasRelic('relic_fish_heal_bonus') ? 1 : 0;
        if (healAmount) return `+${healAmount + bonus + (!isPotion && player.feastReady ? Player.FEAST_BONUS : 0)} ${Icons.stat('health')}`;
        if (healOverTime) return `+${healOverTime.heal * healOverTime.duration / healOverTime.interval} ${Icons.stat('health')}`;
        if (stats.tempAttack) return `+${player.getPotionBoost(kind, 'tempAttack')} ${Icons.stat('attack')}`;
        if (stats.tempDefense) return `+${player.getPotionBoost(kind, 'tempDefense')} ${Icons.stat('defense')}`;
        if (stats.tempSpeed) return `-${player.getPotionBoost(kind, 'tempSpeed')}s ${Icons.stat('speed')}`;
        return '';
    }

    /** Healing first, weakest to strongest, then slow healing, then boosts. */
    getOrder({ healAmount, healOverTime, isPotion }) {
        if (healAmount) return (isPotion ? 100 : 0) + healAmount;
        return healOverTime ? 200 + healOverTime.heal : 300;
    }
}
