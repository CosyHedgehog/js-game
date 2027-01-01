/** Set this to false before sharing the game with players: it removes the Debug button completely. */
const DEBUG_MENU = true;

/**
 * A menu for jumping straight to any monster, boss, event or screen.
 *
 * Tests use a stand-in hero, so the real run is put aside when a test starts and comes back untouched.
 * New monsters, events, items, relics and talents appear here by themselves once they are in the game's data files.
 */
class DebugUI {
    /** Areas for monsters that no area uses yet. */
    static SPARE_AREAS = { cave_bat: 'spider_cave', large_spider: 'spider_cave', river_troll: 'blighted_swamp' };

    static GEAR = {
        starter: ['wooden_dagger', 'wooden_shield'],
        strong: ['steel_sword', 'steel_shield', 'steel_helm', 'steel_armor', 'steel_legs', 'ring_of_might']
    };

    /** Everything needed to try the workshops, fishing, cooking and chests. */
    static BAG = ['fishing_rod', 'thief_tools', 'blacksmith_hammer', 'wooden_shield', 'wooden_shield', 'leather_armor', 'small_fish', 'large_fish', 'health_potion'];

    /** The hero's bag has 18 slots and the strong gear takes 6 of them. */
    static MAX_ITEMS = 12;

    constructor() {
        this.items = [];                          // ids of the items picked for the test hero
        this.relics = new Set();
        this.talents = new Set();
        this.stash = null;      // the real run, while a test is going on
        this.last = null;       // the last test, for "Run again"
        this.finished = false;

        this.dialog = document.createElement('dialog');
        this.dialog.id = 'debug-menu';
        this.dialog.setAttribute('aria-labelledby', 'debug-title');
        this.dialog.innerHTML = this.html();
        document.body.append(this.dialog);
        this.form = this.dialog.querySelector('form');
        this.showTab('fights');
        this.renderKit();

        this.dialog.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            if (!button) return;
            if (button.dataset.kind) this.launch({ kind: button.dataset.kind, id: button.dataset.id, name: button.dataset.name });
            if (button.dataset.tab) this.showTab(button.dataset.tab);
            if (button.dataset.give === 'item') this.giveItem(button.dataset.id);
            if (button.dataset.give === 'relic') this.toggleRelic(button.dataset.id);
            if (button.dataset.give === 'talent') this.toggleTalent(button.dataset.id);
            if (button.dataset.take) this.takeItem(button.dataset.take);
            if (button.dataset.action === 'clear') this.clearKit();
            if (button.dataset.action === 'close') this.dialog.close();
            if (button.dataset.action === 'again') this.launch(this.last);
            if (button.dataset.action === 'exit') { this.exitTest(); this.dialog.close(); }
        });
        // Nothing is left to go back to once a test is over, so closing the menu returns to the real run.
        this.dialog.addEventListener('close', () => {
            if (this.dialog.open) return;
            const fight = this.pausedFight;
            this.pausedFight = null;
            if (this.finished) this.exitTest();
            // A normal fight has no Pause button to carry on with, so it carries on by itself.
            else if (fight?.intervalId && fight.isPaused && fight === window.game.currentCombat) document.getElementById('combat-pause-button').click();
        });

        const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9a4 4 0 0 1 8 0M7 9h10v5a5 5 0 0 1-10 0zM12 9v10M7 12H3M17 12h4M7.500 16L4 19M16.500 16l3.500 3M9 5L7 3M15 5l2-2"/></svg>';
        ['tabbar', 'hud'].forEach(parent => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'debug-button';
            button.innerHTML = `${icon}<span>Debug</span>`;
            button.onclick = () => this.open();
            document.getElementById(parent).append(button);
        });
    }

    /* ---------- The menu ---------- */

    html() {
        const tile = (kind, id, name, picture) =>
            `<button type="button" class="debug-tile${kind === 'monster' && (MONSTERS[id].isBoss || MONSTERS[id].isMiniBoss) ? ' is-boss' : ''}" data-kind="${kind}" data-id="${id}" data-name="${name}"><span class="debug-picture">${picture}</span>${name}</button>`;
        const section = (title, tiles) => `<h3>${title}</h3><div class="debug-grid">${tiles.join('')}</div>`;
        const fightTile = (id) => tile('monster', id, MONSTERS[id].name, ActorArt.portrait(id) || '❔');
        // Fights are grouped by area, in the order the hero meets them, with each area's boss last.
        const fightAreas = AREA_CONFIG.flatMap(({ startRound, endRound, areas }) => Object.values(areas).map(({ name, monsters, miniBoss, finalBoss }) => ({
            title: `${name} <small>Rounds ${startRound}–${endRound}</small>`,
            ids: [...monsters, miniBoss || finalBoss].filter(id => MONSTERS[id])
        })));
        const spares = Object.keys(MONSTERS).filter(id => !fightAreas.some(area => area.ids.includes(id)));
        const events = Object.keys(EVENTS_DATA).filter(id => id !== 'monster');
        // The level has its own line, so the "needs level" warning that facts() gives a low hero is not wanted.
        const anyLevel = { level: Infinity };
        const itemTile = (item) => `<button type="button" class="debug-relic" data-give="item" data-id="${item.id}">
            <span class="debug-picture">${window.itemSprites[item.id] || '❔'}</span>
            <span><b>${item.name}</b>${ItemRow.facts(item, anyLevel)}<small>${item.levelRequirement ? `Level ${item.levelRequirement} · ` : ''}Worth ${item.value} gold</small></span>
            <span class="debug-count" hidden></span></button>`;
        const itemGroup = (title, items) => `<h3>${title}</h3><div class="debug-relics">${Object.values(items).map(itemTile).join('')}</div>`;
        // Each picture needs a sky of its own name, or they would all share the first one's colours.
        const areaTile = ([id, { name }]) => tile('area', id, name, AreaArt.draw(id, new Player()).replaceAll('area-sky', `area-sky-${id}`));
        const relicTile = (relic) =>
            `<button type="button" class="debug-relic" data-give="relic" data-id="${relic.id}" aria-pressed="false"><span class="debug-picture">${Icons.relic(relic)}</span><span><b>${relic.name}</b>${relic.description}</span></button>`;
        const talentTile = ({ id, name, description }) =>
            `<button type="button" class="debug-relic" data-give="talent" data-id="${id}" aria-pressed="false"><span class="debug-picture">${Icons.talent(id)}</span><span><b>${name}</b>${description}</span></button>`;
        const tab = (id, name) => `<button type="button" role="tab" data-tab="${id}">${name}</button>`;

        return `
        <div class="debug-head">
            <h2 id="debug-title">Debug</h2>
            <button type="button" data-action="close" class="debug-close" aria-label="Close">×</button>
        </div>
        <p class="debug-status" role="status"></p>
        <div class="debug-actions">
            <button type="button" data-action="again" class="primary">Run again</button>
            <button type="button" data-action="exit">Back to my game</button>
        </div>
        <form class="debug-options">
            <label>Gear
                <select name="gear"><option value="starter">Starter</option><option value="strong">Strong</option></select>
            </label>
            <label>Stage, for events
                <select name="round"><option value="5">Early (round 5)</option><option value="15">Middle (round 15)</option><option value="25">Late (round 25)</option></select>
            </label>
            <label class="debug-check"><input type="checkbox" name="tough" checked> Hero has 999 health in fights</label>
            <label class="debug-check"><input type="checkbox" name="weak"> Monsters start at 25% health</label>
        </form>
        <div class="debug-bar">
            <div class="debug-tabs" role="tablist">${tab('fights', 'Fights')}${tab('events', 'Events')}${tab('items', 'Items')}${tab('relics', 'Relics')}${tab('talents', 'Talents')}</div>
            <div class="debug-kit"><p role="status"></p><button type="button" data-action="clear">Clear</button><div class="debug-kit-items"></div></div>
        </div>
        <div data-page="fights">
        ${fightAreas.map(({ title, ids }) => section(title, ids.map(fightTile))).join('')}
        ${spares.length ? section('Not in any area yet', spares.map(fightTile)) : ''}
        </div>
        <div data-page="events">
        ${section('Events', events.map(id => tile('event', id, EVENTS_DATA[id].choiceText, Icons.event(id))))}
        ${section('Screens', [
            tile('screen', 'choices', 'Area map', Icons.event('choices')),
            tile('screen', 'level', 'Level up', Icons.stat('xp')),
            tile('screen', 'loot', 'Loot', Icons.event('loot')),
            tile('screen', 'boss_loot', 'Boss loot', Icons.event('loot')),
            tile('screen', 'defeat', 'Game over', Icons.event('defeat')),
            tile('screen', 'hoard', 'Victory: the hoard', Icons.event('victory')),
            tile('screen', 'curse', 'Victory: the curse', Icons.event('victory'))
        ])}
        <h3>Entering an area</h3>
        <div class="debug-grid debug-areas">${AREA_CONFIG.flatMap(tier => Object.entries(tier.areas)).map(areaTile).join('')}</div>
        </div>
        <div data-page="items">
        <p>Tap to add one to the test hero, and again for another. Gear is put on by itself when a test starts.</p>
        ${itemGroup('Weapons', WEAPONS)}${itemGroup('Armour', ARMOR)}${itemGroup('Rings', RINGS)}${itemGroup('Potions', POTIONS)}${itemGroup('Food', FOOD)}${itemGroup('Tools', TOOLS)}
        </div>
        <div data-page="relics">
        <p>Tap to give a relic to the test hero. Tap again to take it away.</p>
        <div class="debug-relics">${Object.values(RELICS).map(relicTile).join('')}</div>
        </div>
        <div data-page="talents">
        <p>Tap to give a talent to the test hero, in any order. Tap again to take it away.</p>
        ${TALENT_BRANCHES.map(({ name, talents }) => `<h3>${name}</h3><div class="debug-relics">${talents.map(talentTile).join('')}</div>`).join('')}
        <h3>Links</h3><div class="debug-relics">${TALENT_LINKS.map(talentTile).join('')}</div>
        </div>`;
    }

    showTab(id) {
        this.dialog.querySelectorAll('[data-page]').forEach(page => { page.hidden = page.dataset.page !== id; });
        this.dialog.querySelectorAll('[data-tab]').forEach(tab => tab.setAttribute('aria-selected', tab.dataset.tab === id));
        // Start the new list at its top, without hiding the options if they are still in view.
        const bar = this.dialog.querySelector('.debug-bar');
        this.dialog.scrollTop = Math.min(this.dialog.scrollTop, bar.previousElementSibling.offsetTop + bar.previousElementSibling.offsetHeight);
    }

    /* ---------- What the test hero carries ---------- */

    /** The test hero, if a test is going on right now. The hero of the real run is never touched. */
    get activeHero() { return this.stash && !this.finished ? window.game.player : null; }

    giveItem(id) {
        if (this.items.length >= DebugUI.MAX_ITEMS) return this.renderKit(`That is the most a test hero can carry (${DebugUI.MAX_ITEMS})`);
        this.items.push(id);
        const hero = this.activeHero;
        const fitted = !hero || hero.addItem(window.game.createItem(id));
        this.renderKit(fitted ? '' : 'The bag is full right now. It will be there in the next test');
    }

    takeItem(id) {
        this.items.splice(this.items.lastIndexOf(id), 1);
        const hero = this.activeHero;
        const slot = hero ? hero.inventory.findLastIndex(item => item?.id === id) : -1;
        if (slot !== -1) hero.removeItem(slot);
        this.renderKit();
    }

    toggleRelic(id) {
        const had = this.relics.delete(id);
        if (!had) this.relics.add(id);
        const hero = this.activeHero;
        if (hero) had ? hero.removeRelic(id) : hero.addRelic(RELICS[id]);
        this.renderKit();
    }

    toggleTalent(id) {
        const had = this.talents.delete(id);
        if (!had) this.talents.add(id);
        const hero = this.activeHero;
        if (hero) had ? hero.talents.delete(id) : hero.talents.add(id);
        this.renderKit();
    }

    clearKit() {
        [...this.talents].forEach(id => this.toggleTalent(id));
        [...this.items].forEach(id => this.takeItem(id));
        [...this.relics].forEach(id => this.toggleRelic(id));
    }

    renderKit(message = '') {
        const count = (id) => this.items.filter(item => item === id).length;
        const relics = this.relics.size === 1 ? '1 relic' : `${this.relics.size} relics`;
        this.dialog.querySelector('.debug-kit p').textContent = message || `Test hero gets ${this.items.length}/${DebugUI.MAX_ITEMS} extra items, ${relics}, ${this.talents.size === 1 ? '1 talent' : `${this.talents.size} talents`}`;
        this.dialog.querySelector('.debug-kit-items').innerHTML = [...new Set(this.items)].map(id =>
            `<button type="button" data-take="${id}" aria-label="Take away ${ITEMS[id].name}">${window.itemSprites[id] || ITEMS[id].name}<span class="debug-count">${count(id)}</span></button>`).join('');
        this.dialog.querySelectorAll('[data-give="item"]').forEach(tile => {
            const badge = tile.querySelector('.debug-count');
            badge.textContent = count(tile.dataset.id);
            badge.hidden = !count(tile.dataset.id);
        });
        this.dialog.querySelectorAll('[data-give="relic"]').forEach(tile => tile.setAttribute('aria-pressed', this.relics.has(tile.dataset.id)));
        this.dialog.querySelectorAll('[data-give="talent"]').forEach(tile => tile.setAttribute('aria-pressed', this.talents.has(tile.dataset.id)));
        if (this.activeHero) window.game.ui.renderAll();
    }

    open(status = '') {
        const combat = window.game.currentCombat;
        if (combat?.intervalId && combat.isStarted && !combat.isPaused) {
            document.getElementById('combat-pause-button').click();
            this.pausedFight = combat;
        }
        window.game.ui.panels.close();

        this.dialog.querySelector('.debug-status').textContent = status
            || (this.stash ? `Testing: ${this.last.name}` : 'Pick anything to jump straight to it. Your current game is kept.');
        this.dialog.querySelector('.debug-actions').hidden = !this.stash;
        if (!this.dialog.open) this.dialog.showModal();
        this.dialog.scrollTop = 0;
    }

    /* ---------- Running a test ---------- */

    launch(test) {
        const game = window.game;
        this.last = test;
        this.stopEverything();
        if (!this.stash) this.startTestMode();
        this.finished = false;
        this.dialog.close();

        const options = {
            gear: this.form.gear.value,
            round: Number(this.form.round.value),
            tough: this.form.tough.checked
        };
        const place = test.kind === 'monster' ? this.homeOf(test.id)
            : test.id === 'curse' ? this.homeOf(FINAL_BOSS)
            : test.kind === 'area' ? { area: test.id, round: AREA_CONFIG.find(tier => tier.areas[test.id]).startRound }
            : this.placeForRound(options.round);
        game.currentArea = place.area;
        game.currentRound = place.round;
        game.map = null;
        game.player = this.makeHero(options, test.kind === 'monster' || test.id === 'curse');
        game.state = 'choosing';
        game.lastDefeatedEnemyName = null;
        game.pendingLoot = null;
        game.ui.clearMainArea();
        game.ui.renderRound(game.currentRound, game.maxRounds);

        if (test.kind === 'screen') this.showScreen(test.id);
        else if (test.kind === 'area') {
            game.state = 'area_transition';
            game.ui.renderArea(test.name);
        }
        else if (test.kind === 'event') game.startEncounter({ type: test.id });
        else game.startEncounter({ type: 'monster', monsterId: test.id });
    }

    showScreen(id) {
        const game = window.game;
        const home = AREA_CONFIG.flatMap(tier => Object.entries(tier.areas)).find(([area]) => area === game.currentArea)[1];
        const screens = {
            choices: () => game.showMap(),
            level: () => { if (game.player.isMaxLevel) game.player.levelUpsToSpend++; else game.player.levelUp(); game.showLevelUp(); },
            loot: () => this.showLoot(home.monsters[0], 5, ['iron_sword', 'bread']),
            boss_loot: () => this.showLoot(home.miniBoss || home.finalBoss, 9, ['steel_hammer', 'health_potion', 'ring_of_might'], PickUI.sample(Object.values(RELICS), 1)),
            defeat: () => this.showEnd(false),
            hoard: () => this.showVictory('hoard'),
            // Starts with the last blow of the dragon fight, because the ending carries on from it.
            curse: () => {
                EndUI.victory = 'curse';
                game.startEncounter({ type: 'monster', monsterId: FINAL_BOSS });
                game.currentCombat.enemy.health = 1;
                const weapon = game.player.inventory[game.player.equipment.weapon];
                weapon.stats = { ...weapon.stats, attack: 99 };
                game.ui.renderCombat(game.player, game.currentCombat.enemy);
                document.getElementById('combat-start-button').click();
            }
        };
        screens[id]();
    }

    showLoot(monsterId, gold, items, relics = []) {
        const game = window.game;
        game.lastDefeatedEnemyName = MONSTERS[monsterId].name;
        game.enterLootState(gold, [...relics.map(relic => ({ ...relic, type: 'relic' })), ...items.map(item => game.createItem(item))]);
    }

    showVictory(name) {
        EndUI.victory = name;
        this.showEnd(true);
    }

    /** The real end screen, except its button returns here instead of starting a new game. */
    showEnd(won) {
        window.game.ui.showEndScreen(won);
        const original = document.getElementById('play-again-button');
        const button = original.cloneNode(true);
        original.replaceWith(button);
        button.onclick = () => this.finish(`Finished: ${this.last.name}`);
    }

    makeHero({ gear, round, tough }, fighting) {
        const player = new Player();
        const add = (id) => player.addItem(window.game.createItem(id));
        // High enough to wear whatever was picked.
        player.level = Math.max(gear === 'strong' ? Player.MAX_LEVEL : Math.ceil(round / 5), ...this.items.map(id => ITEMS[id].levelRequirement || 1));
        DebugUI.GEAR[gear].forEach(add);
        DebugUI.GEAR[gear].forEach((id, index) => player.equipItem(index));
        this.items.forEach(add);
        this.items.forEach((id, index) => player.equipItem(DebugUI.GEAR[gear].length + index));
        DebugUI.BAG.forEach(add); // Whatever still fits.
        this.relics.forEach(id => player.addRelic(RELICS[id]));
        this.talents.forEach(id => player.talents.add(id));
        player.gold = 200;
        // Outside fights the hero starts hurt, so that healing shows.
        player.maxHealth = fighting && tough ? 999 : 30;
        player.health = fighting ? player.getMaxHealth() : 15;
        return player;
    }

    homeOf(monsterId) {
        for (const tier of AREA_CONFIG) {
            for (const [area, data] of Object.entries(tier.areas)) {
                if (data.miniBoss === monsterId || data.finalBoss === monsterId) return { area, round: tier.endRound };
                if (data.monsters.includes(monsterId)) return { area, round: tier.startRound };
            }
        }
        return { area: DebugUI.SPARE_AREAS[monsterId] || 'wolf_den', round: 1 };
    }

    placeForRound(round) {
        const tier = AREA_CONFIG.find(t => round >= t.startRound && round <= t.endRound);
        return { area: Object.keys(tier.areas)[0], round };
    }

    /* ---------- Swapping between the real run and the test ---------- */

    static KEPT = ['player', 'currentRound', 'currentArea', 'map', 'state', 'pendingLoot', 'pendingAreaTransitionName',
        'pendingNewAreaId', 'lastDefeatedEnemyName'];

    startTestMode() {
        const game = window.game;
        this.stash = Object.fromEntries(DebugUI.KEPT.map(key => [key, game[key]]));

        // These replace the game's own methods until exitTest deletes them again.
        const done = () => this.finish(`Finished: ${this.last.name}`);
        game.proceedToNextRound = done;
        game.continueJourney = done;
        game.continueAfterAreaTransition = done;
        game.endGame = (won) => this.last.id === 'curse' ? this.showEnd(won) : this.finish(won ? `You beat the ${this.last.name}` : `You were defeated (${this.last.name})`);
        game.startEncounter = (encounter) => {
            Game.prototype.startEncounter.call(game, encounter);
            if (encounter.type !== 'monster' || !this.form.weak.checked || !game.currentCombat) return;
            const { enemy } = game.currentCombat;
            enemy.health = Math.ceil(enemy.maxHealth * 0.25);
            game.ui.renderCombat(game.player, enemy);
        };
    }

    finish(message) {
        this.stopEverything();
        this.finished = true;
        this.open(message);
    }

    exitTest() {
        if (!this.stash) return;
        const game = window.game;
        this.stopEverything();
        ['proceedToNextRound', 'continueJourney', 'continueAfterAreaTransition', 'endGame', 'startEncounter'].forEach(name => delete game[name]);
        Object.assign(game, this.stash);
        this.stash = null;
        this.finished = false;

        game.ui.clearMainArea();
        game.ui.renderRound(game.currentRound, game.maxRounds);
        if (game.state === 'area_transition') {
            const areas = Object.assign({}, ...AREA_CONFIG.map(t => t.areas));
            game.ui.renderArea(game.pendingAreaTransitionName || areas[game.currentArea].name);
        } else if (game.state === 'level_up') {
            game.showLevelUp();
        } else if (game.state === 'looting' && game.pendingLoot) {
            new Loot(game, game.ui).handle(game.pendingLoot);
        } else {
            game.showMap(); // A fight or event that was interrupted goes back to the choice before it.
        }
    }

    /** Stops the current fight or event, including anything it had planned for a moment later. */
    stopEverything() {
        const game = window.game;
        EndUI.victory = EndUI.CHOSEN;
        const newest = setTimeout(() => {}, 0);
        for (let id = 1; id <= newest; id++) clearTimeout(id);
        if (game.currentCombat) game.currentCombat.intervalId = null;
        game.currentCombat = null;
        game.player.resetCombatBuffs();
        game.player.isStunned = false;

        // The clean-up above also stops the game's own clock and any half-finished effects.
        game.lastGlobalTickTime = Date.now();
        game.globalTickIntervalId = setInterval(() => game.gameTick(), game.globalTickRate);
        document.querySelector('.player-side').className = 'combatant player-side';
        document.querySelector('.enemy-side').className = 'combatant enemy-side';
        document.getElementById('combat-area').classList.remove('combat-ending');
        document.getElementById('toast').classList.remove('show');
        document.body.classList.remove('body-fade-out', 'body-fade-in');
        document.querySelectorAll('.escape-backdrop, .game-over-container').forEach(element => element.remove());
    }
}

document.addEventListener('DOMContentLoaded', () => { if (DEBUG_MENU) window.debugMenu = new DebugUI(); });
