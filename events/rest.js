// Configuration for Rest event values
const REST_FIRE_MIN_HEAL_PERCENT = 0.70; // 30%
const REST_FIRE_MAX_HEAL_PERCENT = 0.90; // 70%

const REST_SLEEP_MAX_HP_INCREASE = 3;

const REST_MEDITATE_MAX_HP_INCREASE = 1;
const REST_MEDITATE_MIN_HEAL_PERCENT = 0.25; // 15%
const REST_MEDITATE_MAX_HEAL_PERCENT = 0.50; // 30%

/** A night camp. The hero sits by the fire, and what they choose plays out there. */
class Rest {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const max = this.game.player.getMaxHealth();
        const range = (from, to) => `${Math.floor(max * from)}–${Math.ceil(max * to)}`;
        this.game.state = 'rest';
        this.game.addLog("The warmth of the fire is inviting. What will you do?");
        this.ui.renderPick({
            title: 'Camp',
            text: 'The fire is warm. What will you do?',
            scene: this.drawScene(),
            options: [
                {
                    name: 'Rest',
                    description: `Heal ${range(REST_FIRE_MIN_HEAL_PERCENT, REST_FIRE_MAX_HEAL_PERCENT)} health`,
                    picture: Icons.stat('health'),
                    run: () => this.recover('rest', 'Rested!', 0, REST_FIRE_MIN_HEAL_PERCENT, REST_FIRE_MAX_HEAL_PERCENT)
                },
                {
                    name: 'Meditate',
                    description: `Heal ${range(REST_MEDITATE_MIN_HEAL_PERCENT, REST_MEDITATE_MAX_HEAL_PERCENT)} health and gain +${REST_MEDITATE_MAX_HP_INCREASE} max health`,
                    picture: Icons.stat('special'),
                    run: () => this.recover('meditate', 'Calm and focused!', REST_MEDITATE_MAX_HP_INCREASE, REST_MEDITATE_MIN_HEAL_PERCENT, REST_MEDITATE_MAX_HEAL_PERCENT)
                },
                {
                    name: 'Sleep',
                    description: `Gain +${REST_SLEEP_MAX_HP_INCREASE} max health`,
                    picture: Icons.event('rest'),
                    run: () => this.recover('sleep', 'Well rested!', REST_SLEEP_MAX_HP_INCREASE, 0, 0)
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    /** Raises max health first, then heals a random share of it. `choice` picks what the scene shows. */
    recover(choice, title, extraMaxHealth, minHeal, maxHeal) {
        const { player } = this.game;
        const before = { health: player.health, max: player.getMaxHealth() };
        player.maxHealth += extraMaxHealth;
        if (maxHeal > 0) player.heal(Math.floor(player.getMaxHealth() * (minHeal + Math.random() * (maxHeal - minHeal))));
        if (player.hasRelic('relic_rest_bonus')) player.heal(1);

        const changes = [['Health', before.health, player.health], ['Max health', before.max, player.getMaxHealth()]].filter(([, from, to]) => from !== to);
        this.game.addLog(`${title} ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        document.querySelector('.camp-scene').classList.add(`is-${choice}`);
        this.ui.renderAll();
        this.ui.resultUI.showOnPick({ title, text: changes.length ? '' : 'You were already at full health.', changes, showMs: choice === 'sleep' ? 3400 : 2700 });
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
        const sitter = `
            <clipPath id="camp-sitting"><path d="M-90-200H90V-40H-25V-13H-90Z"/></clipPath>
            <g clip-path="url(#camp-sitting)">${HeroArt.draw(gear)}</g>
            <g class="camp-legs">${leg('M-8-38L32-37L35-20', legs.dark)}${boot(35, -15)}${leg('M-12-37L22-35L24-19', legs.main)}${boot(24, -13)}</g>
            <g class="camp-legs is-crossed">${leg('M-10-38L30-33L4-24', legs.dark)}${leg('M8-38L-28-32L2-23', legs.main)}${boot(8, -22)}</g>`;

        const hearts = [[-26, 0], [4, 0.35], [26, 0.7], [-10, 1.05], [16, 1.4]].map(([x, delay]) =>
            `<g class="camp-heart" style="animation-delay:${delay}s"><path d="${symbols.heart}" transform="translate(${x} 78) scale(1.100)" fill="#ee5a62" stroke="${INK}" stroke-width="1.500"/></g>`).join('');
        const rings = [0, 0.7, 1.4].map(delay => `<ellipse class="camp-ring" style="animation-delay:${delay}s" cy="112" rx="52" ry="52" fill="none" stroke="#ffe9a8" stroke-width="2.500"/>`).join('');
        const orbit = [0, 60, 120, 180, 240, 300].map(turn => `<path d="${symbols.star}" transform="rotate(${turn}) translate(0 -58) scale(.55)" fill="#ffd65a"/>`).join('');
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
                <g transform="translate(172 0)" stroke="none">
                    <g class="camp-hearts">${hearts}</g>
                    <g class="camp-focus">${rings}<g transform="translate(0 102)"><g class="camp-orbit">${orbit}</g></g></g>
                </g>
                <g class="camp-snores">${snores}</g>
            </g></svg>`;
    }
}
