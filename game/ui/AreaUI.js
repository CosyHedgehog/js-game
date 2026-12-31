/** The arrival in a new area: the hero walks up to it, and sets off into it at the press of the button. */
class AreaUI {
    /** How long the hero takes to walk in. Matches the area-leave animations in css/theme.css. */
    static LEAVE_MS = 1100;

    constructor(ui) { this.ui = ui; }

    render(areaName) {
        this.ui.clearMainArea();
        const [id, area] = AREA_CONFIG.flatMap(tier => Object.entries(tier.areas)).find(([, { name }]) => name === areaName) || [];
        const screen = document.createElement('div');
        screen.id = 'area-transition-screen';
        screen.className = 'area-transition-container';
        screen.innerHTML = `
            ${AreaArt.draw(id, this.ui.game.player)}
            <div class="area-words">
                <p class="area-entering">Entering</p>
                <h2>${areaName}</h2>
                ${area ? `<p class="ui-description">${area.tooltip}</p>` : ''}
                <button type="button" id="area-transition-continue-button">Venture Forth</button>
            </div>`;
        const button = screen.querySelector('button');
        button.onclick = () => {
            button.disabled = true;
            screen.classList.add('is-leaving');
            setTimeout(() => { if (screen.isConnected) this.ui.game.continueAfterAreaTransition(); }, AreaUI.LEAVE_MS);
        };
        this.ui.mainContent.appendChild(screen);
    }
}
