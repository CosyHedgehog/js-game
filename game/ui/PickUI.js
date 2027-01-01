/** A screen that offers a few things and lets you take one: relic rooms, camps and shrines. */
class PickUI {
    constructor(ui) { this.ui = ui; }

    /** Picks `count` different entries at random. */
    static sample(list, count) {
        const left = [...list];
        return Array.from({ length: Math.min(count, left.length) }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    }

    /**
     * Each option is { name, description, picture, rarity, blocked }. `blocked` says why it can't be picked.
     * With `canLeave` there is also a button to walk away. `scene` is a wide drawing for the top of the screen.
     * `onBagChange` runs when the hero eats, equips or loses something while this screen is open.
     */
    render({ title, text, picture: screenPicture, scene = '', options, onPick, canLeave = false, onBagChange = null }) {
        this.ui.clearMainArea();
        const area = document.createElement('div');
        area.id = 'pick-area';
        area.innerHTML = `
            ${scene}
            ${screenPicture ? `<div class="screen-picture">${screenPicture}</div>` : ''}
            <h3>${title}</h3>
            <p class="ui-description">${text}</p>
            <div class="pick-options"></div>
            ${canLeave ? '<button type="button" class="leave-button">Leave</button>' : ''}`;
        Object.assign(this, { area, onPick, onBagChange, drawnKey: this.stateKey() });
        this.drawOptions(options);
        area.querySelector('.leave-button')?.addEventListener('click', () => this.ui.game.proceedToNextRound(), { once: true });
        this.ui.mainContent.appendChild(area);
    }

    drawOptions(options) {
        const list = this.area.querySelector('.pick-options');
        list.innerHTML = options.map(({ name, description, picture, rarity, blocked }) => `
                <button type="button" class="pick-option ${blocked ? 'is-blocked' : ''}" ${blocked ? 'disabled' : ''}>
                    <span class="pick-picture">${picture}</span>
                    <span class="pick-name">${name}</span>
                    <span class="pick-description">${description}${blocked ? `<span class="pick-blocked">${blocked}</span>` : ''}</span>
                    ${rarity ? `<span class="rarity-tag rarity-${rarity}">${rarity}</span>` : ''}
                </button>`).join('');
        const buttons = [...list.children];
        buttons.forEach((button, index) => button.addEventListener('click', () => {
            buttons.forEach(other => { other.disabled = true; });
            this.onPick(options[index]);
        }));
    }

    stateKey() {
        const { inventory, equipment, health } = this.ui.game.player;
        return JSON.stringify([inventory.map(item => item?.name), equipment, health]);
    }

    /** Called whenever the bag is redrawn. */
    refresh() {
        if (!this.onBagChange || !this.area.isConnected || this.stateKey() === this.drawnKey) return;
        this.drawnKey = this.stateKey();
        this.onBagChange();
    }
}
