/** The talent wheel: on its own screen for spending a point at a level-up, and in a window for planning at any other time. */
class TalentUI {
    /** Where everything goes, measured from the hero in the middle: the talents and the branch names, in the order of data/talents.js. */
    static SPOTS = [[-64, -54], [-118, -106], [64, -54], [118, -104], [62, 44], [118, 104], [-62, 44], [-118, 104], [0, -100], [122, 0], [0, 94], [-122, 0]];
    static NAMES = [[-58, -122], [58, -122], [44, 136], [-44, 136]];
    static TOP = -108;
    static BOTTOM = 112;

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
            <div class="talent-wheel">
                <svg aria-hidden="true"></svg>
                <div class="talent-hero">${HeroArt.portrait(player)}</div>
                ${TALENT_BRANCHES.map(({ name }) => `<h4>${name}</h4>`).join('')}
                ${Talents.all.map(({ id, name, branch, isEnd, isLink, joins }) => `
                <button type="button" class="talent ${isLink ? 'is-link' : isEnd ? 'is-end' : ''} ${stateOf(id)}" data-talent="${id}"
                    style="--shade: ${branch.colour};${isLink ? ` --one: ${TALENT_BRANCHES[joins[0]].colour}; --two: ${TALENT_BRANCHES[joins[1]].colour}` : ''}">
                    <span class="talent-disc">${Icons.talent(id)}</span><span class="talent-name">${name}</span>
                </button>`).join('')}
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

        this.arrange(view);
        // Goes away together with the wheel it watches.
        new ResizeObserver(() => this.arrange(view)).observe(view.querySelector('.talent-wheel'));
    }

    drawCard(view, state, { onLearn }) {
        const talent = Talents.find(this.chosen);
        const missing = Talents.leadingTo(talent).filter(({ id }) => !this.player.hasTalent(id)).map(({ name }) => name);
        if (talent.isEnd && this.player.level < END_TALENT_LEVEL) missing.push(`level ${END_TALENT_LEVEL}`);
        const kind = talent.isLink ? `Link: ${talent.branch.name}. ` : talent.isEnd ? 'End talent. ' : '';
        const card = view.querySelector('.talent-card');
        card.innerHTML = `
            <h4>${talent.name}</h4>
            <p>${talent.description}</p>
            <p class="talent-state">${kind}${state === 'known' ? 'Learned.' : state === 'locked' ? `Needs ${missing.join(' and ')} first.` : onLearn ? 'Ready to learn.' : 'You can learn this next.'}</p>
            ${onLearn ? `<button type="button" ${state === 'open' ? '' : 'disabled'}>${state === 'known' ? 'Learned' : 'Learn'}</button>` : ''}`;
        const button = card.querySelector('button');
        if (button) button.onclick = () => onLearn(talent);
    }

    /** Sends light along the path to the new talent for a moment, then moves on. */
    celebrate(onDone) {
        const area = document.getElementById('talent-area');
        area.classList.add('is-done');
        const button = area.querySelector(`[data-talent="${this.chosen}"]`);
        button.className = button.className.replace('open', 'known just-learned');
        area.querySelector('.talent-state').textContent = 'Learned!';
        area.querySelector('.talent-card button').disabled = true;
        this.light(area);
        setTimeout(() => { if (area.isConnected) onDone(); }, 1100);
    }

    /** Puts everything in its place, and draws the branches and the paths behind them. */
    arrange(view) {
        const wheel = view.querySelector('.talent-wheel');
        const { clientWidth: w, clientHeight: h } = wheel;
        if (!w || !h) return;
        const { SPOTS: spots, NAMES: names, TOP: top, BOTTOM: bottom } = TalentUI;
        const between = (low, value, high) => Math.max(low, Math.min(value, high));

        // Everything shrinks with the wheel. Below each disc there is room for its name.
        const disc = between(38, Math.min(h * 0.125, w * 0.15), 66);
        wheel.style.setProperty('--disc', `${disc}px`);
        wheel.style.setProperty('--hero', `${between(46, h * 0.16, 92)}px`);
        wheel.classList.toggle('is-small', h < 430 || w < 420);
        const across = Math.min((w - 84) / 282, 1.7), down = Math.min((h - disc - 36) / (bottom - top), 2);
        const start = (h - 28 - (bottom - top) * down) / 2;
        const place = ([x, y]) => [w / 2 + x * across, start + (y - top) * down];
        const spotOf = (id) => place(id ? spots[Talents.all.findIndex(talent => talent.id === id)] : [0, 0]);
        const put = (element, [x, y]) => Object.assign(element.style, { left: `${x}px`, top: `${y}px` });
        put(wheel.querySelector('.talent-hero'), spotOf());
        wheel.querySelectorAll('h4').forEach((name, i) => put(name, place(names[i])));
        wheel.querySelectorAll('.talent').forEach(button => put(button, spotOf(button.dataset.talent)));

        const petals = TALENT_BRANCHES.map(({ talents, colour }) => {
            const [first, last] = talents.map(({ id }) => spotOf(id));
            return `<path class="talent-petal" style="--shade: ${colour}" stroke-width="${disc * 1.5}" d="M${first}L${last}"/>`;
        });
        const paths = Talents.all.flatMap(talent => {
            const before = Talents.leadingTo(talent).map(({ id }) => id);
            return (before.length ? before : ['']).map(from => {
                const d = `M${spotOf(from)}L${spotOf(talent.id)}`;
                return `<path class="talent-path ${talent.isLink ? 'is-link' : ''}" d="${d}"/><path class="talent-light" pathLength="1" data-from="${from}" data-to="${talent.id}" d="${d}"/>`;
            });
        });
        wheel.querySelector('svg').innerHTML = [...petals, ...paths].join('');
        this.light(view);
    }

    /** Lights the paths between talents the hero knows. */
    light(view) {
        view.querySelectorAll('.talent-light').forEach(({ classList, dataset: { from, to } }) =>
            classList.toggle('lit', this.player.hasTalent(to) && (!from || this.player.hasTalent(from))));
    }
}
