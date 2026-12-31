/** A quiet chamber with a few relics on pedestals. The hero can take one. */
class RelicRoom {
    /** The light over each pedestal. */
    static GLOWS = { common: '#f4ecd8', uncommon: '#8fdc7a', rare: '#6cc0ff', epic: '#d08cff' };
    static HERO_X = 78;

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const unowned = Object.values(RELICS).filter(relic => !player.hasRelic(relic.id));
        if (unowned.length === 0) {
            player.addGold(50);
            this.game.addLog('You already have every relic, so you take 50 gold instead.');
            this.game.proceedToNextRound();
            return;
        }

        this.game.state = 'relic_room';
        const relics = PickUI.sample(unowned, 3);
        this.ui.renderPick({
            scene: this.drawScene(relics),
            title: 'Relic Room',
            text: 'You can only take one.',
            options: relics.map(relic => ({ ...relic, relic, picture: Icons.relic(relic) })),
            onPick: ({ relic }) => {
                player.addRelic(relic);
                this.ui.renderRelics();
                const scene = document.querySelector('.relic-scene');
                scene.classList.add('is-taken');
                scene.querySelectorAll('.relic-stand')[relics.indexOf(relic)].classList.add('is-chosen');
                setTimeout(() => { if (scene.isConnected) this.game.proceedToNextRound(); }, 1500);
            }
        });
    }

    /** The pedestals stand in the same order as the relics listed below them. */
    drawScene(relics) {
        const { shape, flat, line, dot, symbols } = IconPen;
        const FLOOR = 170, GAP = 92, first = 288 - GAP * (relics.length - 1) / 2;
        const pillar = (x) => shape(`M${x} 26H${x + 26}V${FLOOR}H${x}Z`, '#5b4a3c') + flat(`M${x + 16} 27H${x + 25}V${FLOOR}H${x + 16}Z`, '#49392d') +
            shape(`M${x - 6} 14H${x + 32}V28H${x - 6}Z`, '#6d5947') + shape(`M${x - 6} ${FLOOR - 12}H${x + 32}V${FLOOR + 2}H${x - 6}Z`, '#6d5947');
        const bricks = [[120, 40], [168, 62], [236, 34], [330, 44], [392, 66], [142, 108], [250, 118], [346, 104], [404, 128]]
            .map(([x, y]) => `<path d="M${x} ${y}h26M${x + 8} ${y + 9}h30" stroke="#493a2e" stroke-width="3" fill="none"/>`).join('');
        const stand = (relic, index) => {
            const x = first + GAP * index;
            const glow = RelicRoom.GLOWS[relic.rarity] || RelicRoom.GLOWS.common;
            const motes = [[-20, 0], [14, 0.9], [-4, 1.7], [24, 2.4]].map(([dx, delay]) =>
                `<circle class="relic-mote" style="animation-delay:-${delay}s" cx="${dx}" cy="116" r="2" fill="${glow}"/>`).join('');
            return `
                <g class="relic-stand" transform="translate(${x} 0)" style="--to-hero:${RelicRoom.HERO_X - x}px;--delay:${0.5 + index * 0.25}s">
                    <g class="relic-light" stroke="none">
                        <path d="M-13 0H13L38 ${FLOOR + 5}H-38Z" fill="url(#relic-beam-${index})"/>
                        <ellipse cy="${FLOOR + 5}" rx="38" ry="6" fill="${glow}" opacity=".3"/>
                        ${motes}
                    </g>
                    ${shape('M-19 134H19L15 162H-15Z', '#8a7a68') + flat('M5 135H18L14 161H5Z', '#6f6152') + shape('M-26 124H26V135H-26Z', '#a39280') + shape(`M-25 161H25V${FLOOR + 6}H-25Z`, '#a39280')}
                    <path d="${symbols.star}" transform="translate(0 148) scale(.8)" fill="${glow}" stroke="none"/>
                    <g class="relic-prize"><g class="relic-hover">
                        <circle cy="94" r="29" fill="${glow}" stroke="none" opacity=".22"/>
                        <svg x="-24" y="70" width="48" height="48" viewBox="0 0 48 48" overflow="visible">${Icons.relic(relic)}</svg>
                    </g></g>
                </g>`;
        };
        const rays = Array.from({ length: 8 }, (_, i) => `<path d="M-5-34L0-58L5-34Z" transform="rotate(${i * 45})" fill="#ffe9a8"/>`).join('');

        return `
            <svg class="event-scene relic-scene" viewBox="0 0 450 190" aria-hidden="true"><g stroke="#140f1c" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">
                <defs>${relics.map((relic, index) => `<linearGradient id="relic-beam-${index}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="${RelicRoom.GLOWS[relic.rarity] || RelicRoom.GLOWS.common}" stop-opacity=".55"/><stop offset="1" stop-color="${RelicRoom.GLOWS[relic.rarity] || RelicRoom.GLOWS.common}" stop-opacity=".08"/></linearGradient>`).join('')}</defs>
                <g stroke="none"><path d="M0 0H450V190H0Z" fill="#392c24"/>${bricks}</g>
                ${shape(`M-10 ${FLOOR}V74Q28 18 66 74V${FLOOR}Z`, '#17110f')}
                ${pillar(104)}${pillar(424)}${SceneArt.torch(150)}
                ${shape(`M-10 ${FLOOR}H460V200H-10Z`, '#6d5947') + line(`M60 ${FLOOR}L40 190M170 ${FLOOR}L164 190M280 ${FLOOR}V190M390 ${FLOOR}L400 190`, '#493a2e', 2.5)}
                ${relics.map(stand).join('')}
                <g transform="translate(${RelicRoom.HERO_X} 0)"><g class="relic-hero">
                    <ellipse cy="${FLOOR + 8}" rx="28" ry="4" fill="#140f1c" opacity=".5" stroke="none"/>
                    <g transform="translate(0 ${FLOOR + 6}) scale(.62)" stroke="none">${HeroArt.draw({ ...HeroArt.gearOf(this.game.player), weapon: null })}</g>
                </g><g transform="translate(0 50)" stroke="none"><g class="relic-rays">${rays}</g></g></g>
            </g></svg>`;
    }
}
