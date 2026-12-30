/** Shows what an event just did for a moment, then goes on to the next round, or to `onDone`. A tap skips ahead. */
class ResultUI {
    static SHOW_MS = 1700;

    constructor(ui) { this.ui = ui; }

    /** `changes` lists [label, before, after, isWorse]. */
    static changeLines(changes) {
        return changes.map(([label, before, after, isWorse]) =>
            `<span class="change-line ${isWorse ? 'is-worse' : ''}"><span>${label}</span> ${before} → <b>${after}</b></span>`).join('');
    }

    render({ picture, title, text = '', changes = [], note = '', onDone = () => this.ui.game.proceedToNextRound() }) {
        this.ui.clearMainArea();
        const area = document.createElement('div');
        area.id = 'result-area';
        area.setAttribute('role', 'status');
        area.innerHTML = `
            <div class="result-art">${picture}</div>
            <h3>${title}</h3>
            ${text ? `<p class="result-text">${text}</p>` : ''}
            ${ResultUI.changeLines(changes)}
            ${note ? `<p class="ui-description">${note}</p>` : ''}`;
        this.ui.mainContent.appendChild(area);

        const shownAt = Date.now();
        const moveOn = () => {
            clearTimeout(timer);
            if (!area.isConnected || area.dataset.isDone) return;
            area.dataset.isDone = 'true';
            onDone();
        };
        const timer = setTimeout(moveOn, ResultUI.SHOW_MS);
        // The wait keeps a double tap on the choice before from skipping this.
        area.addEventListener('click', () => { if (Date.now() - shownAt > 400) moveOn(); });
    }
}
