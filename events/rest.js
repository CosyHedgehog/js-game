/** What the camp gives. Resting also heals as much as it adds to max health, and sleeping heals this share of max health. */
const REST_MAX_HEALTH = 3;
const SLEEP_HEAL_SHARE = 0.7;

/** A night camp. The hero sits by the fire, and what they choose plays out there. */
class Rest {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.state = 'rest';
        this.game.addLog("The warmth of the fire is inviting. What will you do?");
        const fishCount = this.rawFish.length;
        this.ui.renderPick({
            title: 'Camp',
            text: 'The fire is warm. What will you do?',
            scene: this.drawScene(),
            options: [
                {
                    name: 'Rest',
                    description: `+${REST_MAX_HEALTH} max health and heal ${REST_MAX_HEALTH + this.bonusHeal}`,
                    picture: Icons.event('warm_hands'),
                    run: () => this.recover('rest', 'Feeling stronger!', { maxHealth: REST_MAX_HEALTH, heal: REST_MAX_HEALTH })
                },
                {
                    name: 'Sleep',
                    description: `Heal ${this.sleepHeal + this.bonusHeal}`,
                    picture: Icons.event('rest'),
                    run: () => this.recover('sleep', 'Well rested!', { heal: this.sleepHeal })
                },
                {
                    name: 'Cook',
                    description: fishCount === 1 ? `Your fish heals ${COOKING_BONUS} more` : `Your ${fishCount || ''} fish heal ${COOKING_BONUS} more each`,
                    picture: Icons.event('cook'),
                    blocked: !fishCount && 'No fish to cook',
                    run: () => this.cook()
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    get sleepHeal() { return Math.round(this.game.player.getMaxHealth() * SLEEP_HEAL_SHARE); }

    /** What the Comfy Pillow relic adds to either choice. */
    get bonusHeal() { return this.game.player.hasRelic('relic_rest_bonus') ? 1 : 0; }

    /** Gives what was chosen. `choice` picks what the scene shows. */
    recover(choice, title, { maxHealth = 0, heal = 0 }) {
        const { player } = this.game;
        const before = { health: player.health, max: player.getMaxHealth() };
        player.maxHealth += maxHealth;
        player.heal(heal + this.bonusHeal);

        const changes = [['Health', before.health, player.health], ['Max health', before.max, player.getMaxHealth()]].filter(([, from, to]) => from !== to);
        this.game.addLog(`${title} ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        document.querySelector('.camp-scene').classList.add(`is-${choice}`);
        this.ui.renderAll();
        this.ui.resultUI.showOnPick({ title, text: changes.length ? '' : 'You were already at full health.', changes, showMs: choice === 'sleep' ? 3400 : 2700 });
    }

    get rawFish() { return this.game.player.inventory.filter(item => item?.cooksInto); }

    /** Every raw fish turns into its cooked version, in the same place in the bag. */
    cook() {
        const { player } = this.game;
        const fish = this.rawFish;
        // The last one may have been eaten from the bag while the choices were up.
        if (!fish.length) return this.handle();

        const kinds = fish.filter(({ id }, i) => fish.findIndex(other => other.id === id) === i).sort((a, b) => a.healAmount - b.healAmount);
        const changes = kinds.map(raw => [`${raw.name} heals`, player.getHealAmount(raw), player.getHealAmount(ITEMS[raw.cooksInto])]);
        // Drawn now, so that it shows the fish that are really in the bag.
        document.querySelector('.camp-skewer').innerHTML = this.drawSkewer(fish);
        player.inventory.forEach((item, i) => { if (item?.cooksInto) player.inventory[i] = this.game.createItem(item.cooksInto); });

        const text = `You cooked ${fish.length} fish.`;
        this.game.addLog(text);
        document.querySelector('.camp-scene').classList.add('is-cook');
        this.ui.renderAll();
        this.ui.resultUI.showOnPick({ title: 'Smells delicious!', text, changes, showMs: 3600 });
    }

    /** Up to three of the fish on a stick that runs through the hero's hands (see HeroArt.holdingArms). Each one is drawn raw, with its cooked version on top. */
    drawSkewer(fish) {
        const { line } = IconPen;
        const shown = fish.slice(0, 3);
        const picture = (id, name) => `<g class="${name}" transform="translate(-24 -24)">${window.itemSprites[id].replace('<svg ', '<svg width="48" height="48" overflow="visible" ')}</g>`;
        const stick = 'M30-54L200-111';
        return line(stick, '#140f1c', 9) + line(stick, '#b97d47', 4.5) + shown.map(({ id, cooksInto }, i) => {
            const x = 154 + (i - (shown.length - 1) / 2) * 42;
            return `<g transform="translate(${x} ${-62 - (x - 54) * 0.335}) rotate(-19)"><g class="camp-turn">${picture(id, 'camp-raw')}${picture(cooksInto, 'camp-cooked')}</g></g>`;
        }).join('');
    }

    drawScene() {
        const { shape, flat, line, dot, symbols, materials } = IconPen;
        const gear = { ...HeroArt.gearOf(this.game.player), weapon: null, shield: null };
        const legs = materials[Object.keys(materials).find(name => gear.legs?.id.startsWith(name))] || { main: '#3b3352', dark: '#2d2743' };
        const BOOT = '#6b4430', INK = '#140f1c';

        const stars = [[150, 18], [186, 40], [214, 14], [246, 34], [282, 20], [312, 46], [344, 16], [436, 52], [418, 14], [130, 44], [22, 22], [58, 34]]
            .map(([x, y], i) => `<circle class="camp-star" style="animation-delay:-${i * 0.7}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.9}" fill="#f4ecd8"/>`).join('');
        const tree = (x, height, colour) => flat(`M${x} ${152 - height}L${x + height * 0.22} ${152 - height * 0.62}H${x + height * 0.12}L${x + height * 0.32} ${152 - height * 0.28}H${x + height * 0.16}L${x + height * 0.4} 156H${x - height * 0.4}L${x - height * 0.16} ${152 - height * 0.28}H${x - height * 0.32}L${x - height * 0.12} ${152 - height * 0.62}H${x - height * 0.22}Z`, colour);
        const trees = [[6, 84], [150, 70], [196, 88], [238, 62], [322, 76], [364, 96], [408, 70], [444, 92]].map(([x, height]) => tree(x, height, '#1d2f2b')).join('')
            + [[336, 60], [392, 74], [430, 56]].map(([x, height]) => tree(x, height, '#263d34')).join('');

        const tent = shape('M74 46L142 162H160L88 46Z', '#35694d') + shape('M6 162L74 46L142 162Z', '#4f8f6b') + shape('M74 74L46 162H102Z', '#17110f') +
            flat('M74 74L46 162H56Q72 118 74 74Z', '#6bab86') + line('M68 38L74 46L82 38', '#b97d47', 4);
        const log = (x, y, width) => shape(`M${x} ${y}H${x + width}Q${x + width + 7} ${y + 8} ${x + width} ${y + 16}H${x}Q${x - 7} ${y + 8} ${x} ${y}Z`, '#8a5a35') + `<ellipse cx="${x + width}" cy="${y + 8}" rx="5" ry="8" fill="#dcab6d"/>`;
        const fire = `
            ${line('M-24 2L22-8M-22-8L24 2', INK, 10)}${line('M-24 2L22-8M-22-8L24 2', '#b97d47', 5.5)}
            <g class="camp-blaze" stroke="none"><g class="scene-flame">
                ${shape('M0-4Q-24-6-20-28Q-17-42-8-50Q-9-38-2-36Q-5-58 9-70Q9-54 17-42Q26-30 20-14Q14-4 0-4Z', '#ef7a2d').replace('/>', ` stroke="${INK}" stroke-width="2.500"/>`)}
                ${flat('M0-6Q-14-8-11-24Q-8-32-3-34Q-3-26 3-26Q3-38 8-44Q17-30 13-16Q9-6 0-6Z', '#ffb43a')}
                ${flat('M1-7Q-7-9-5-18Q-2-23 1-25Q8-18 7-11Q5-7 1-7Z', '#fff0a8')}
            </g></g>
            ${[[-10, 0], [6, 0.8], [14, 1.5], [-3, 2.2]].map(([x, delay]) => `<circle class="camp-spark" style="animation-delay:-${delay}s" cx="${x}" cy="-40" r="1.800" fill="#ffd36b" stroke="none"/>`).join('')}`;

        const leg = (d, colour) => line(d, INK, 20) + line(d, colour, 14.5);
        const boot = (x, y, colour = BOOT) => `<path class="o" d="M${x - 9} ${y - 7}H${x + 7}Q${x + 20} ${y - 3} ${x + 19} ${y + 5}H${x - 9}Z" fill="${colour}"/>`;
        const arms = HeroArt.reachingArms(gear), holding = HeroArt.holdingArms(gear);
        const sitter = `
            <g class="camp-reach is-far">${arms.far}</g><g class="camp-hold">${holding.far}</g>
            <clipPath id="camp-sitting"><path d="M-90-200H90V-40H-25V-13H-90Z"/></clipPath>
            <g clip-path="url(#camp-sitting)">${HeroArt.draw(gear)}</g>
            <g class="camp-legs">${leg('M-8-38L32-37L35-20', legs.dark)}${boot(35, -15)}${leg('M-12-37L22-35L24-19', legs.main)}${boot(24, -13)}</g>
            <g class="camp-reach">${arms.near}</g>
            <g class="camp-hold"><g class="camp-skewer"></g>${holding.near}</g>`;

        const hearts = [[-26, 0], [4, 0.35], [26, 0.7], [-10, 1.05], [16, 1.4]].map(([x, delay]) =>
            `<g class="camp-heart" style="animation-delay:${delay}s"><path d="${symbols.heart}" transform="translate(${x} 78) scale(1.100)" fill="#ee5a62" stroke="${INK}" stroke-width="1.500"/></g>`).join('');
        // Warmth drifting from the fire to the hero's hands
        const warmth = [[0, 0], [-15, 0.5], [13, 1]].map(([y, delay]) =>
            `<g class="camp-warmth" style="animation-delay:${0.5 + delay}s">${line(`M232 ${118 + y}q-4-4-8 0t-8 0`, '#ffc46b', 3)}</g>`).join('');
        const steam = [[252, 0], [266, 0.35], [280, 0.7]].map(([x, delay]) =>
            `<g class="camp-steam" style="animation-delay:${1.7 + delay}s">${line(`M${x} 88q-6-5 0-10t0-10`, '#f4ecd8', 3)}</g>`).join('');
        const snores = [0, 0.6, 1.2].map((delay, i) => `<g class="camp-snore" style="animation-delay:${1.2 + delay}s">${
            [[INK, 7], ['#f4ecd8', 3]].map(([colour, width]) => line(`M${84 + i * 5} 62h${9 + i * 2}l-${9 + i * 2} ${11 + i * 2}h${9 + i * 2}`, colour, width)).join('')}</g>`).join('');

        return `
            <svg class="event-scene camp-scene" viewBox="0 0 450 190" aria-hidden="true"><g stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">
                <defs>
                    <linearGradient id="camp-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141b33"/><stop offset=".8" stop-color="#3d4b6e"/></linearGradient>
                    <linearGradient id="camp-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb4d6"/><stop offset=".8" stop-color="#ffc98a"/></linearGradient>
                    <radialGradient id="camp-glow"><stop offset="0" stop-color="#ffb14a" stop-opacity=".6"/><stop offset="1" stop-color="#ffb14a" stop-opacity="0"/></radialGradient>
                </defs>
                <g stroke="none">
                    <path d="M0 0H450V190H0Z" fill="url(#camp-night)"/>${stars}
                    <g class="camp-moon"><circle cx="384" cy="38" r="17" fill="#f4ecd8"/><circle cx="378" cy="33" r="3.500" fill="#d9cfb4"/><circle cx="390" cy="43" r="2.500" fill="#d9cfb4"/></g>
                    <g class="camp-dawn"><path d="M0 0H450V190H0Z" fill="url(#camp-dawn)"/><circle class="camp-sun" cx="300" cy="150" r="24" fill="#fff0b8"/></g>
                    ${trees}
                    <path d="M0 150Q120 142 240 149T450 148V190H0Z" fill="#33492f"/>
                    <g class="camp-light"><ellipse cx="262" cy="140" rx="150" ry="74" fill="url(#camp-glow)"/></g>
                </g>
                ${tent}
                ${log(148, 148, 46)}
                <g transform="translate(262 166)">${fire}</g>
                <g transform="translate(172 171)" stroke="none">
                    <g class="camp-sitter"><g class="camp-breathe"><g transform="scale(.62)">${sitter}</g></g></g>
                </g>
                <g class="camp-walker" stroke="none"><g transform="translate(0 168) scale(-.62 .62)">${HeroArt.draw(gear)}</g></g>
                ${warmth}${steam}
                <g transform="translate(172 0)" stroke="none">
                    <g class="camp-hearts">${hearts}</g>
                </g>
                <g class="camp-snores">${snores}</g>
            </g></svg>`;
    }
}
