/** Draws the area map, shows what each place holds, and walks the hero to the one that is picked. */
class MapUI {
    static WALK_MS = 750;

    constructor(ui) {
        this.ui = ui;
        this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
        window.addEventListener('resize', () => this.lookAhead());
    }

    render(map) {
        this.map = map;
        this.chosen = null;
        this.walking = false;
        this.heroKey = null;
        this.toolKey = null;
        this.reachable = map.reachable;

        document.getElementById('map-area')?.remove();
        this.element = document.createElement('div');
        this.element.id = 'map-area';
        this.element.innerHTML = `
            <div class="map-scroll"><div class="map-board">${this.scenery()}${this.paths()}${map.places.map(place => this.placeButton(place)).join('')}<div class="map-hero" aria-hidden="true"></div></div></div>
            <section class="map-card" aria-live="polite"></section>`;
        this.element.addEventListener('click', (event) => this.handleClick(event));
        this.ui.mainContent.appendChild(this.element);

        this.hero = this.element.querySelector('.map-hero');
        this.standAt(map.here);
        this.dress();
        this.renderCard();
        this.lookAhead();
    }

    get isShowing() { return Boolean(this.element?.isConnected); }

    /* ---------- Drawing ---------- */

    /** Where a place sits, as percentages of the board. */
    spotOf(place) {
        if (!place) return { x: 3.5, y: 50 }; // The hero, before setting off.
        if (place.type === 'boss') return { x: 92.5, y: 50 };
        return { x: 11.5 + place.step * 8.7 + place.wobble.along * 0.4, y: 14 + place.lane * 24 + place.wobble.across * 2 };
    }

    /** The hero stops just short of the boss instead of standing on it. */
    heroSpotOf(place) {
        const { x, y } = this.spotOf(place);
        return { left: `${place?.type === 'boss' ? x - 6 : x}%`, top: `${y}%` };
    }

    nameOf(place) { return place.monsterId ? MONSTERS[place.monsterId].name : EVENTS_DATA[place.type].choiceText; }

    stateOf(place) {
        if (place === this.map.here) return 'walked here';
        if (this.map.route.includes(place)) return 'walked';
        if (this.map.choices.includes(place)) return 'next';
        return this.reachable.has(place) ? '' : 'lost';
    }

    placeButton(place) {
        const { x, y } = this.spotOf(place);
        const difficulty = place.monsterId ? MONSTERS[place.monsterId].difficulty || '' : '';
        const state = this.stateOf(place);
        const picture = place.monsterId ? ActorArt.portrait(place.monsterId) || Icons.stat('attack') : Icons.event(place.type);
        return `<button type="button" class="map-place ${place.type} ${difficulty} ${state}" data-index="${this.map.places.indexOf(place)}"
            style="left:${x}%;top:${y}%" aria-label="Step ${place.step + 1}: ${this.nameOf(place)}${state === 'next' ? ', you can go here' : ''}"><span class="map-face">${picture}</span></button>`;
    }

    paths() {
        const { route, here } = this.map;
        const lines = this.map.places.flatMap(from => from.next.map(to => {
            const a = this.spotOf(from), b = this.spotOf(to);
            const isWalked = route.includes(from) && route.includes(to);
            const isOpen = from === here || this.reachable.has(from);
            return `<line class="${isWalked ? 'walked' : from === here ? 'next' : isOpen ? '' : 'lost'}" x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"/>`;
        }));
        return `<svg class="map-paths" aria-hidden="true">${lines.join('')}</svg>`;
    }

    /** Rolling hills in the area's own colours. */
    scenery() {
        const { sky, far, near } = ActorArt.areas[this.map.areaId];
        const hills = (height, sway, colour) => {
            let line = `M0 ${height}`;
            for (let x = 0; x < 1000; x += 200) line += `q50 ${-sway} 100 0t100 0`;
            return `<path d="${line}V100H0Z" fill="${colour}"/>`;
        };
        return `<svg class="map-scenery" style="background:${sky}" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${hills(34, 22, far)}${hills(68, 16, near)}</svg>`;
    }

    /** Dresses the little hero in whatever is equipped now. */
    dress() {
        if (!this.isShowing) return;
        this.markTools();
        const { player } = this.ui.game;
        const key = HeroArt.keyOf(player);
        if (key === this.heroKey) return;
        this.heroKey = key;
        this.hero.innerHTML = HeroArt.portrait(player);
    }

    /** The tool in the bag that is useful at this place, if any. */
    toolFor(place) {
        if (!this.reachable.has(place)) return undefined;
        return this.ui.game.player.inventory.find(item => item?.helpsAt?.includes(place.type));
    }

    /** Puts a small picture of the tool on every place ahead where one in the bag helps. */
    markTools() {
        const tools = this.map.places.map(place => this.toolFor(place));
        const key = tools.map(tool => tool?.id).join();
        if (key === this.toolKey) return;
        this.toolKey = key;
        this.element.querySelectorAll('.map-place').forEach(button => {
            const tool = tools[button.dataset.index];
            button.querySelector('.map-tool')?.remove();
            if (tool) button.insertAdjacentHTML('beforeend', `<span class="map-tool">${this.ui.getItemSprite(tool)}</span>`);
        });
        this.renderCard();
    }

    standAt(place) { Object.assign(this.hero.style, this.heroSpotOf(place)); }

    renderCard() {
        const card = this.element.querySelector('.map-card');
        const place = this.chosen;
        if (!place) {
            const { fewest, most } = this.map.fights;
            card.innerHTML = this.map.here
                ? '<h2>Where next?</h2><p>Tap a place to see what it is. You can move to any place with a pale ring.</p>'
                : `<h2>Pick where to start</h2><p>Routes have ${fewest} to ${most} fights: green rings are easy, gold are harder. No route reaches both relic rooms, and a harder fight guards each one.</p>`;
            return;
        }
        const canGo = this.map.choices.includes(place);
        const label = canGo ? 'Go here' : place === this.map.here ? 'You are here' : this.map.route.includes(place) ? 'Visited' : this.reachable.has(place) ? 'Further ahead' : 'Out of reach';
        card.innerHTML = `<h2>${this.nameOf(place)}</h2>${place.monsterId ? this.fightDetails(place) : this.eventDetails(place)}
            <button type="button" class="map-go ${canGo ? 'primary' : ''}" ${canGo ? '' : 'disabled'}>${label}</button>`;
    }

    fightDetails(place) {
        const monster = MONSTERS[place.monsterId];
        const stats = [['health', monster.health], ['attack', monster.attack], ['defense', monster.defense], ['speed', `${monster.speed}s`]];
        const { player } = this.ui.game;
        const bounty = player.hasTalent('bounty') ? Combat.BOUNTY : 0;
        if (monster.goldDrop) stats.push(['gold', monster.goldDrop.map(gold => gold + bounty).join('–')]);
        const bossXp = player.hasRelic('relic_boss_xp_bonus') ? 8 : 3;
        stats.push(['xp', place.type === 'boss' ? bossXp : monster.difficulty === 'easy' ? 2 : monster.difficulty === 'medium' ? 3 : 4]); // One is for finishing the round.
        return `${this.statLine(stats)}
            <p>${monster.mechanics || monster.description || ''}</p>`;
    }

    statLine(stats) {
        const names = { health: 'Health', attack: 'Attack', defense: 'Defense', speed: 'Attack speed', gold: 'Gold', xp: 'XP' };
        return `<div class="map-stats">${stats.map(([stat, value]) => `<span title="${names[stat]}">${Icons.stat(stat)} ${value}${stat === 'xp' ? ' XP' : ''}</span>`).join('')}</div>`;
    }

    eventDetails(place) {
        const tool = this.toolFor(place);
        // Finishing a round gives 1 XP. Beating the troll at his pool gives 3 in all.
        return `${this.statLine([['xp', place.type === 'fishing' ? '1 or 3' : 1]])}
            <p>${EVENTS_DATA[place.type].detailsTemplate}${tool ? ` <b>${tool.mapNote}</b>` : ''}</p>`;
    }

    /* ---------- Moving ---------- */

    handleClick(event) {
        if (this.walking) return;
        if (event.target.closest('.map-go')) { this.walkTo(this.chosen); return; }
        const button = event.target.closest('.map-place');
        if (!button) return;
        this.chosen = this.map.places[button.dataset.index];
        this.element.querySelector('.map-place.chosen')?.classList.remove('chosen');
        button.classList.add('chosen');
        this.renderCard();
    }

    walkTo(place) {
        if (!this.map.choices.includes(place)) return;
        this.walking = true;
        this.element.querySelector('.map-go').disabled = true;
        const wait = this.calm.matches ? 150 : MapUI.WALK_MS;
        const from = this.heroSpotOf(this.map.here), to = this.heroSpotOf(place);
        this.standAt(place);
        if (!this.calm.matches) {
            this.hero.animate([from, to], { duration: wait, easing: 'ease-in-out' });
            this.hero.firstElementChild.animate([
                { transform: 'none' }, { transform: 'translateY(-5px) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-5px) rotate(4deg)' }, { transform: 'none' }
            ], { duration: wait / 2, iterations: 2 });
        }
        setTimeout(() => this.ui.game.arriveAt(place), wait + 150);
    }

    /** Scrolls so the hero is in view, with plenty of the road ahead. */
    lookAhead() {
        if (!this.isShowing) return;
        const box = this.element.querySelector('.map-scroll');
        box.scrollLeft = this.map.here ? this.hero.offsetLeft - box.clientWidth * 0.14 : 0;
    }
}
