/** A screen that offers a few things and lets you take one: level-ups, relic rooms, camps and shrines. */
class PickUI {
    constructor(ui) { this.ui = ui; }

    /** Picks `count` different entries at random. */
    static sample(list, count) {
        const left = [...list];
        return Array.from({ length: Math.min(count, left.length) }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    }

    /**
     * Each option is { name, description, picture, rarity, blocked }. `blocked` says why it can't be picked.
     * With `canLeave` there is also a button to walk away. `footer` is HTML to show below the options.
     */
    render({ title, text, picture: screenPicture, options, onPick, canLeave = false, footer = '' }) {
        this.ui.clearMainArea();
        const area = document.createElement('div');
        area.id = 'pick-area';
        area.innerHTML = `
            ${screenPicture ? `<div class="screen-picture">${screenPicture}</div>` : ''}
            <h3>${title}</h3>
            <p class="ui-description">${text}</p>
            <div class="pick-options">${options.map(({ name, description, picture, rarity, blocked }) => `
                <button type="button" class="pick-option ${blocked ? 'is-blocked' : ''}" ${blocked ? 'disabled' : ''}>
                    <span class="pick-picture">${picture}</span>
                    <span class="pick-name">${name}</span>
                    <span class="pick-description">${description}${blocked ? `<span class="pick-blocked">${blocked}</span>` : ''}</span>
                    ${rarity ? `<span class="rarity-tag rarity-${rarity}">${rarity}</span>` : ''}
                </button>`).join('')}
            </div>
            ${canLeave ? '<button type="button" class="leave-button">Leave</button>' : ''}
            ${footer}`;
        const buttons = [...area.querySelectorAll('.pick-option')];
        buttons.forEach((button, index) => button.addEventListener('click', () => {
            buttons.forEach(other => { other.disabled = true; });
            onPick(options[index]);
        }));
        area.querySelector('.leave-button')?.addEventListener('click', () => this.ui.game.proceedToNextRound(), { once: true });
        this.ui.mainContent.appendChild(area);
    }
}
