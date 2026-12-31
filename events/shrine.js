// Configuration for Shrine event values
const SHRINE_ATTACK_INCREASE = 1;
const SHRINE_DEFENSE_INCREASE = 1;
const SHRINE_SPEED_REDUCTION = 0.2;

// Configuration for Shrine costs based on round
const SHRINE_COSTS_R1_5   = { hp: 5,  maxHp: 1, gold: 5  };
const SHRINE_COSTS_R6_10  = { hp: 8,  maxHp: 2, gold: 8  };
const SHRINE_COSTS_R11_15 = { hp: 11, maxHp: 3, gold: 11 };
const SHRINE_COSTS_R16_20 = { hp: 14, maxHp: 4, gold: 14 };
const SHRINE_COSTS_R21_25 = { hp: 17, maxHp: 5, gold: 17 };
const SHRINE_COSTS_R26_30 = { hp: 20, maxHp: 6, gold: 20 };

/** An old stone face in the woods. What the hero offers flies into its bowl, and its power answers. */
class Shrine {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const costs = this.getShrineCosts(this.game.currentRound);
        const trade = (cost, gain) => `<span class="cost">−${cost}</span> for <b>${gain}</b>`;
        this.game.state = 'shrine';
        this.game.addLog("An ancient shrine pulses with power.");
        this.ui.renderPick({
            title: 'Ancient Shrine',
            text: 'The stone hums. What will you offer?',
            scene: this.drawScene(),
            canLeave: true,
            options: [
                {
                    name: 'Offer health',
                    gift: 'attack',
                    description: trade(`${costs.hp} health`, `+${SHRINE_ATTACK_INCREASE} attack`),
                    picture: Icons.stat('attack'),
                    blocked: player.health <= costs.hp && 'Not enough health',
                    run: () => {
                        player.takeRawDamage(costs.hp);
                        player.baseAttack += SHRINE_ATTACK_INCREASE;
                        player.shrineAttackIncrease += SHRINE_ATTACK_INCREASE;
                    }
                },
                {
                    name: 'Offer vitality',
                    gift: 'defense',
                    description: trade(`${costs.maxHp} max health`, `+${SHRINE_DEFENSE_INCREASE} defense`),
                    picture: Icons.stat('defense'),
                    blocked: player.maxHealth <= costs.maxHp && 'Not enough max health',
                    run: () => {
                        player.maxHealth -= costs.maxHp;
                        player.health = Math.min(player.health, player.getMaxHealth());
                        player.baseDefense += SHRINE_DEFENSE_INCREASE;
                        player.shrineDefenseIncrease += SHRINE_DEFENSE_INCREASE;
                    }
                },
                {
                    name: 'Offer gold',
                    gift: 'speed',
                    description: trade(`${costs.gold} gold`, `${SHRINE_SPEED_REDUCTION.toFixed(1)}s faster attacks`),
                    picture: Icons.stat('speed'),
                    blocked: player.gold < costs.gold && 'Not enough gold',
                    run: () => {
                        player.spendGold(costs.gold);
                        player.shrineSpeedReduction += SHRINE_SPEED_REDUCTION;
                    }
                }
            ],
            onPick: ({ run, gift }) => this.accept(run, gift)
        });
    }

    /** `gift` is the stat the shrine raises, which decides what the scene shows. */
    accept(run, gift) {
        const { player } = this.game;
        const stats = () => [
            ['Attack', player.getAttack()],
            ['Defense', player.getDefense()],
            ['Speed', `${player.getAttackSpeed().toFixed(1)}s`],
            ['Max health', player.getMaxHealth(), true],
            ['Health', player.health, true],
            ['Gold', player.gold, true]
        ];
        const before = stats();
        run();
        const changes = stats().map(([label, value, isCost], index) => [label, before[index][1], value, isCost]).filter(([, from, to]) => from !== to);
        this.game.addLog(`The shrine accepts your offering. ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        document.querySelector('.shrine-scene').classList.add('is-given', `gives-${gift}`);
        this.ui.renderAll();
        this.ui.resultUI.showOnPick({ title: 'The shrine accepts', changes, showMs: 3300 });
    }

    drawScene() {
        const { shape, flat, line, symbols } = IconPen;
        const STONE = '#8b8d80', STONE_DARK = '#6b6e63', STONE_LIGHT = '#a7a999', MOSS = '#6f8f3a';

        const trunk = (x, width, colour) => flat(`M${x} 0H${x + width}L${x + width + 5} 160H${x - 6}Z`, colour);
        const woods = [[20, 16], [96, 12], [184, 14], [236, 10], [372, 14], [428, 18]].map(([x, width]) => trunk(x, width, '#1f3029')).join('')
            + [[-6, 20], [60, 14], [140, 18], [398, 16]].map(([x, width]) => trunk(x, width, '#2a4035')).join('')
            + flat('M-10-10H460V16Q430 40 400 22Q366 46 330 24Q290 40 256 20Q214 44 176 22Q134 42 100 20Q60 46 28 24Q8 38-10 26Z', '#1f3029');
        const mist = [[60, 150, 90], [250, 156, 120], [400, 148, 80]].map(([x, y, width], i) =>
            `<ellipse class="shrine-mist" style="animation-delay:-${i * 2}s" cx="${x}" cy="${y}" rx="${width}" ry="9" fill="#cfe3d2" opacity=".14"/>`).join('');
        const fireflies = [[40, 90], [116, 60], [204, 84], [246, 50], [388, 78], [424, 116], [176, 128]].map(([x, y], i) =>
            `<circle class="shrine-firefly" style="animation-delay:-${i * 0.9}s" cx="${x}" cy="${y}" r="2" fill="#e8f7a0"/>`).join('');

        const idol = `
            ${shape('M-74 12H74V26H-74Z', STONE_DARK)}${shape('M-60 0H60V13H-60Z', STONE)}
            ${shape('M-44 0V-70Q-42-112 0-112Q42-112 44-70V0Z', STONE)}${flat('M12-110Q41-106 42.500-70V-1.500H22Z', STONE_DARK)}
            <g class="shrine-power" stroke="none"><path d="M-33-60H-13V-47H-33ZM13-60H33V-47H13Z"/><path d="M-17-19H17V-11H-17Z" opacity=".7"/></g>
            ${shape('M-38-80H38V-62H12L9-30H-9L-12-62H-38Z', STONE_LIGHT)}
            ${line('M-30-94L-22-86L-26-80M34-34L26-26L32-16', STONE_DARK, 2.5)}
            ${flat('M-42-76Q-40-106-10-110Q-20-100-24-92Q-30-94-32-84Q-38-84-42-76ZM-60 0H-30Q-36 8-42 3Q-50 10-60 6Z', MOSS)}`;
        const runestone = (x, height, rune) => `<g transform="translate(${x} 160)">${shape(`M-13 0L-11-${height}Q0-${height + 9} 11-${height - 4}L13 0Z`, STONE_DARK)}
            <path class="shrine-rune" d="${rune}" transform="translate(0 -${height / 2})" fill="none" stroke-width="3"/></g>`;
        const bowl = `
            ${shape('M-7-24H7L10 0H-10Z', STONE_DARK)}
            <g class="shrine-fire" stroke="none"><g class="scene-flame"><path class="shrine-power" d="M0-30Q-15-34-11-47Q-9-54-4-58Q-4-50 0-49Q0-60 6-66Q7-57 11-51Q16-38 0-30Z"/><path d="M0-31Q-7-34-4-42Q0-38 2-45Q8-36 0-31Z" fill="#fff" opacity=".75"/></g></g>
            ${shape('M-19-36H19Q16-22 0-22Q-16-22-19-36Z', STONE)}`;

        const offering = (gift, art) => `<g class="shrine-offering for-${gift}">${[0, 0.16, 0.32].map(delay => `<g class="shrine-gift" style="animation-delay:${delay}s">${art}</g>`).join('')}</g>`;
        const heart = (fill) => `<path d="${symbols.heart}" transform="scale(1.300)" fill="${fill}" stroke-width="1.700"/>`;
        const reward = (gift, symbol, turn = 0) => `<path class="for-${gift}" d="${symbols[symbol]}" transform="rotate(${turn}) scale(2.200)" fill="#fff" stroke-width="1.200"/>`;

        return SceneArt.frame('shrine-scene', SceneArt.fade('shrine-dusk', '#2f4a45', '#7d9a7c') +
            '<linearGradient id="shrine-beam" x1="0" y1="0" x2="0" y2="1"><stop class="shrine-beam-top" offset="0"/><stop class="shrine-beam-end" offset="1"/></linearGradient>', `
            <g stroke="none"><path d="M0 0H450V190H0Z" fill="url(#shrine-dusk)"/>${woods}
                <path d="M0 156Q110 150 230 155T450 154V190H0Z" fill="#3b5230"/></g>
            ${runestone(214, 40, 'M-4-8V8M-4-8L5-2L-4 3')}
            ${runestone(424, 48, 'M0-9V9M-6-3L0 3L6-3')}
            <g transform="translate(320 138)"><circle class="shrine-halo shrine-power" cy="-56" r="70" stroke="none"/><g class="shrine-idol">${idol}</g></g>
            <g transform="translate(236 172)">${bowl}</g>
            <g transform="translate(130 0)">
                <path class="shrine-beam" d="M-24 0H24L36 176H-36Z" fill="url(#shrine-beam)" stroke="none"/>
                <g transform="translate(0 174)">${SceneArt.hero(this.game.player)}</g>
                <g transform="translate(26 116)">
                    ${offering('attack', heart('#ee5a62'))}${offering('defense', heart('#ffb0b8'))}
                    ${offering('speed', '<circle r="8" fill="#e8b24a"/><circle r="4.500" fill="#f7d27a" stroke="#b97f22" stroke-width="1.200"/>')}
                </g>
                <g transform="translate(0 52)"><g class="shrine-reward">${reward('attack', 'sword', 45)}${reward('defense', 'shield')}${reward('speed', 'bolt')}</g></g>
            </g>
            <g stroke="none">${mist}${fireflies}</g>`);
    }

    // Helper to get costs based on round
    getShrineCosts(round) {
        if (round <= 5) {
            return SHRINE_COSTS_R1_5;
        } else if (round <= 10) {
            return SHRINE_COSTS_R6_10;
        } else if (round <= 15) {
            return SHRINE_COSTS_R11_15;
        } else if (round <= 20) {
            return SHRINE_COSTS_R16_20;
        } else if (round <= 25) {
            return SHRINE_COSTS_R21_25;
        } else { // 26-30
            return SHRINE_COSTS_R26_30;
        }
    }
}
