/** The talent tree: on its own screen for spending a point at a level-up, and in a window for planning at any other time. */
class TalentUI {
    constructor(ui) {
        this.ui = ui;
        this.chosen = Talents.all[0].id;
        this.dialog = document.getElementById('talent-dialog');
        this.dialog.onclose = () => this.resumeFight();
        this.dialog.querySelector('.talent-close').onclick = () => this.dialog.close();
        document.getElementById('open-talents').onclick = () => this.open();
    }

    get player() { return this.ui.game.player; }

    /** The screen for spending a point, at the start of a run and at each level-up. `onLearn` gets the talent, or nothing if there is none left to learn. */
    render({ title, text, onLearn }) {
        this.ui.clearMainArea();
        const area = document.createElement('div');
        area.id = 'talent-area';
        area.className = 'talent-view';
        this.ui.mainContent.append(area);
        // Start on something that can be learned.
        const open = Talents.all.filter(({ id }) => Talents.isOpen(id, this.player));
        if (open.length && !open.some(({ id }) => id === this.chosen)) this.chosen = open[0].id;
        this.draw(area, { title: `<h3>${title}</h3>`, text, onLearn, nothingLeft: !open.length });
    }

    /** The tree to look at, without spending anything. A fight waits until it is closed. */
    open() {
        const { level, xp, isMaxLevel, levelUpsToSpend } = this.player;
        const combat = this.ui.game.currentCombat;
        if (combat?.intervalId && combat.isStarted && !combat.isPaused) {
            document.getElementById('combat-pause-button').click();
            this.pausedFight = combat;
        }
        this.ui.panels.close();
        const text = levelUpsToSpend ? `You have <b>${levelUpsToSpend} talent point${levelUpsToSpend > 1 ? 's' : ''}</b> to spend${this.ui.game.state === 'level_up' ? '' : ' after this'}.`
            : isMaxLevel ? 'You are at the highest level, so there are no more points to earn.'
            : `Next point at <b>level ${level + 1}</b> (${xp}/${this.player.getXpToNextLevel()} XP).`;
        this.dialog.showModal();
        this.draw(this.dialog.querySelector('.talent-view'), { text });
    }

    resumeFight() {
        const combat = this.pausedFight;
        this.pausedFight = null;
        if (combat?.intervalId && combat.isPaused && combat === this.ui.game.currentCombat) document.getElementById('combat-pause-button').click();
    }

    draw(view, screen) {
        const { title = '', text, onLearn, nothingLeft } = screen;
        const { player } = this;
        const stateOf = (id) => player.hasTalent(id) ? 'known' : Talents.isOpen(id, player) ? 'open' : 'locked';
        view.innerHTML = `
            ${title}
            <p class="talent-points">${text}</p>
            <div class="talent-tree">${TALENT_BRANCHES.map(branch => `
                <div class="talent-branch" style="--shade: ${branch.colour}"><svg aria-hidden="true"></svg><h4>${branch.name}</h4>
                    ${branch.talents.map(({ id, name }, place) => `
                    <button type="button" class="talent place-${place} ${stateOf(id)}" data-talent="${id}">
                        <span class="talent-disc">${Icons.talent(id)}</span><span class="talent-name">${name}</span>
                    </button>`).join('')}
                </div>`).join('')}
            </div>
            <div class="talent-card" aria-live="polite"></div>`;

        const choose = (id) => {
            this.chosen = id;
            view.querySelectorAll('.talent').forEach(button => button.setAttribute('aria-pressed', button.dataset.talent === id));
            this.drawCard(view, stateOf(id), screen);
        };
        view.onclick = (event) => {
            const id = event.target.closest('.talent')?.dataset.talent;
            if (id && !view.classList.contains('is-done')) choose(id);
        };
        choose(this.chosen);
        if (nothingLeft) {
            const button = view.querySelector('.talent-card button');
            Object.assign(button, { textContent: 'Continue', disabled: false, onclick: () => onLearn() });
        }

        this.drawLines(view);
        // Goes away together with the tree it watches.
        new ResizeObserver(() => this.drawLines(view)).observe(view.querySelector('.talent-tree'));
    }

    drawCard(view, state, { onLearn }) {
        const talent = Talents.find(this.chosen);
        const needs = Talents.leadingTo(talent).map(({ name }) => name).join(' or ');
        const card = view.querySelector('.talent-card');
        card.innerHTML = `
            <h4>${talent.name}</h4>
            <p>${talent.description}</p>
            <p class="talent-state">${state === 'known' ? 'Learned.' : state === 'locked' ? `Needs ${needs} first.` : onLearn ? 'Ready to learn.' : 'You can learn this next.'}</p>
            ${onLearn ? `<button type="button" ${state === 'open' ? '' : 'disabled'}>${state === 'known' ? 'Learned' : 'Learn'}</button>` : ''}`;
        const button = card.querySelector('button');
        if (button) button.onclick = () => onLearn(talent);
    }

    /** Shows the tree with the new talent lit up for a moment, then moves on. */
    celebrate(onDone) {
        const area = document.getElementById('talent-area');
        area.classList.add('is-done');
        const button = area.querySelector(`[data-talent="${this.chosen}"]`);
        button.className = button.className.replace('open', 'known just-learned');
        area.querySelector('.talent-state').textContent = 'Learned!';
        area.querySelector('.talent-card button').disabled = true;
        this.drawLines(area);
        setTimeout(() => { if (area.isConnected) onDone(); }, 900);
    }

    drawLines(view) {
        view.querySelectorAll('.talent-branch').forEach((element, index) => {
            const { talents } = TALENT_BRANCHES[index];
            const spots = [...element.querySelectorAll('.talent')].map(button => {
                const disc = button.querySelector('.talent-disc');
                return [button.offsetLeft + disc.offsetLeft + disc.offsetWidth / 2, button.offsetTop + disc.offsetTop + disc.offsetHeight / 2];
            });
            element.querySelector('svg').innerHTML = [[0, 1], [0, 2], [1, 3], [2, 3]].map(([from, to]) => {
                const isLit = this.player.hasTalent(talents[from].id) && this.player.hasTalent(talents[to].id);
                return `<line class="${isLit ? 'lit' : ''}" x1="${spots[from][0]}" y1="${spots[from][1]}" x2="${spots[to][0]}" y2="${spots[to][1]}"/>`;
            }).join('');
        });
    }
}
