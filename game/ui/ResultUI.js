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
        this.moveOnAfter(area, ResultUI.SHOW_MS, onDone);
    }

    /** Shows the result on the pick screen itself, for events whose drawing at the top acts out the choice. */
    showOnPick({ title, text = '', changes = [], showMs = ResultUI.SHOW_MS, onDone = () => this.ui.game.proceedToNextRound() }) {
        const area = document.getElementById('pick-area');
        // Keeps the drawing where it is while the rest gets shorter.
        area.style.minHeight = `${area.offsetHeight}px`;
        area.classList.add('is-settled');
        area.querySelector('h3').textContent = title;
        area.querySelector('.ui-description').outerHTML = `<div class="pick-result" role="status">${text ? `<p class="result-text">${text}</p>` : ''}${ResultUI.changeLines(changes)}</div>`;
        this.moveOnAfter(area, showMs, onDone);
    }

    /** The same for the workshops: the result takes the place of everything below the drawing. */
    showOnUpgrade({ title, text, changes, note = '', showMs, onDone = () => this.ui.game.proceedToNextRound() }) {
        const area = document.getElementById('upgrade-area');
        // Keeps the drawing where it is while the rest gets shorter.
        area.style.minHeight = `${area.offsetHeight}px`;
        area.classList.add('is-settled');
        area.querySelector('.upgrade-panel').innerHTML = `
            <h3>${title}</h3>
            <div class="pick-result" role="status"><p class="result-text">${text}</p>${ResultUI.changeLines(changes)}${note ? `<p class="ui-description">${note}</p>` : ''}</div>`;
        this.moveOnAfter(area, showMs, onDone);
    }

    /** Goes on after a while, or at a tap. */
    moveOnAfter(area, showMs, onDone) {
        const shownAt = Date.now();
        const moveOn = () => {
            clearTimeout(timer);
            if (!area.isConnected || area.dataset.isDone) return;
            area.dataset.isDone = 'true';
            onDone();
        };
        const timer = setTimeout(moveOn, showMs);
        // The wait keeps a double tap on the choice before from skipping this.
        area.addEventListener('click', () => { if (Date.now() - shownAt > 400) moveOn(); });
    }
}
