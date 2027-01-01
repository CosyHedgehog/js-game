/**
 * The curse ending. It starts as an exact copy of the fight, in the same place on the screen, and grows to fill it.
 * The dragon falls to ash, its soul takes the hero, and their shadow grows wings.
 * How everything moves is in css/theme.css, under "The curse".
 */
const EndCurse = {
    /** Where the fight is on the screen now, and where the scene grows to. Without a fight it starts full size. */
    frame() {
        const width = window.innerWidth, height = window.innerHeight;
        const tall = Math.min(height, width);
        const to = { top: (height - tall) / 2, left: 0, width, height: tall };
        const fight = document.getElementById('combat-stage')?.getBoundingClientRect();
        const from = fight?.width ? fight : to;
        return ['top', 'left', 'width', 'height'].map(side => `--from-${side}:${from[side]}px;--to-${side}:${to[side]}px`).join(';');
    },

    draw(player) {
        const INK = SceneArt.INK;
        const gear = HeroArt.gearOf(player);
        const art = ActorArt.forEnemy('ancient_dragon');
        const dragon = EndCurse.stillDragon(art.draw(), INK);
        const random = (i, spread) => ((i * 7919) % 97) / 97 * spread; // The same every time.

        // The dragon is cut into uneven pieces, which blow away from the top down.
        const COLUMNS = 6, ROWS = 7, WIDE = 40, TALL = 32;
        const corner = (column, row) => {
            const edge = column === 0 || row === 0 || column === COLUMNS || row === ROWS, i = row * 11 + column;
            return [column * WIDE - 130 + (edge ? 0 : random(i + 1, 26) - 13), row * TALL - 212 + (edge ? 0 : random(i + 4, 22) - 11)].map(Math.round).join(' ');
        };
        const pieces = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
            const column = i % COLUMNS, row = Math.floor(i / COLUMNS);
            const late = 2 + row * 0.18 + random(i + 1, 0.35);
            return {
                clip: `<clipPath id="end-piece-${i}"><path d="M${corner(column, row)}L${corner(column + 1, row)}L${corner(column + 1, row + 1)}L${corner(column, row + 1)}Z"/></clipPath>`,
                art: `<g class="end-piece" style="--late:${late.toFixed(2)}s;--drift:${Math.round(-80 + random(i + 3, 60))}px;--turn:${Math.round(random(i + 5, 80) - 40)}deg;transform-origin:${(column + 0.5) * WIDE - 130}px ${(row + 0.5) * TALL - 212}px"><use href="#end-ashen" clip-path="url(#end-piece-${i})"/></g>`
            };
        });
        const flakes = Array.from({ length: 22 }, (_, i) =>
            `<circle class="end-flake" style="--late:${(1.9 + random(i + 2, 1.5)).toFixed(2)}s;--drift:${Math.round(-130 - random(i + 9, 90))}px;--lift:${Math.round(-20 - random(i + 4, 90))}px" cx="${Math.round(200 + random(i + 1, 130))}" cy="${Math.round(50 + random(i + 6, 165))}" r="${(1.5 + random(i + 7, 2.5)).toFixed(1)}" fill="${i % 4 ? '#8b7a80' : '#ff7a3a'}"/>`).join('');
        const falling = Array.from({ length: 16 }, (_, i) =>
            `<circle class="end-ashfall" style="--late:${(2.6 + random(i + 1, 4)).toFixed(2)}s" cx="${Math.round(random(i + 3, 460) - 60)}" cy="-10" r="${(1 + random(i + 8, 1.4)).toFixed(1)}" fill="#a8969c"/>`).join('');

        const ghost = (late, size, opacity) => `<g class="end-spirit" style="--late:${late}s" opacity="${opacity}"><circle r="${size * 2.4}" fill="url(#end-soul-glow)"/></g>`;
        const spirit = [[0.16, 7, 0.25], [0.12, 9, 0.35], [0.08, 11, 0.45], [0.04, 13, 0.6]].map(args => ghost(...args)).join('') + `
            <g class="end-spirit" style="--late:0s"><circle r="74" fill="url(#end-soul-glow)"/>
                <g class="end-hover"><g transform="translate(4 42) scale(.44)" filter="url(#end-fiery)" opacity=".8">${EndCurse.stillDragon(art.draw(), INK, false)}</g></g></g>`;

        const wing = 'M8-92L34-146L50-178L64-142L108-158Q96-130 120-104Q94-108 88-78Q68-94 54-60Q36-80 10-56Z';
        const shadow = `
            <g filter="url(#end-black)">${HeroArt.draw({ ...gear, weapon: null, shield: null })}</g>
            <g fill="#0b0409">
                <g class="end-wing"><path d="${wing}"/></g>
                <g transform="scale(-1 1)"><g class="end-wing"><path d="${wing}"/></g></g>
                <g class="end-horns"><path d="M-16-140Q-36-154-31-180Q-16-162 0-152ZM20-140Q40-154 35-180Q20-162 6-152Z"/></g>
                <g class="end-tail"><path d="M-14-22Q-60-34-84-6Q-96 2-112-14L-116 8L-96 6Q-70 14-54-2Q-38-12-10-4Z"/></g>
            </g>
            <g class="end-shadow-eyes"><circle cx="2" cy="-122" r="30" fill="url(#end-soul-glow)"/><path d="M-14-128L0-121L-11-117ZM20-128L6-121L17-117Z" fill="#ff4b3a"/></g>`;
        const [eyeX, eyeY] = /iron|steel/.test(gear.helm?.id || '') ? [20, -127] : [17, -120];

        return `
            <div class="end-stage" style="${EndCurse.frame()}">
                <div class="end-backdrop">${ActorArt.scene('dragon_peak')}</div>
                <svg class="scene-actors" viewBox="0 0 360 250" preserveAspectRatio="xMidYMax meet">
                    <defs>
                        <g id="end-ashen">${dragon}</g>${pieces.map(piece => piece.clip).join('')}
                        <radialGradient id="end-soul-glow"><stop offset="0" stop-color="#ff5a3a" stop-opacity=".9"/><stop offset="1" stop-color="#ff2a1f" stop-opacity="0"/></radialGradient>
                        <filter id="end-fiery" color-interpolation-filters="sRGB"><feColorMatrix values=".4 .5 .2 0 .4  .2 .5 .1 0 -.02  .1 .2 .1 0 .03  0 0 0 1 0"/></filter>
                        <filter id="end-black" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .043  0 0 0 0 .016  0 0 0 0 .035  0 0 0 1 0"/></filter>
                    </defs>
                    <g class="end-pan">
                        <circle class="end-aura" cx="82" cy="110" r="190" fill="url(#end-soul-glow)"/>
                        <g transform="translate(82 238) scale(1.45)"><g class="end-shadow">${shadow}</g></g>
                        <ellipse cx="82" cy="232" rx="50" ry="9" fill="${INK}" opacity=".5"/>
                        <ellipse class="end-dragon-shade" cx="264" cy="232" rx="${80 * art.scale}" ry="11" fill="${INK}" opacity=".5"/>
                        <g transform="translate(82 232)"><g class="end-host"><g class="breathe">
                            ${HeroArt.draw(gear)}
                            <g class="end-red-eye" transform="translate(${eyeX} ${eyeY})"><circle r="22" fill="url(#end-soul-glow)"/><circle r="4.500" fill="#ff3b2e"/><circle r="1.800" fill="#fff0a8"/></g>
                        </g></g></g>
                        <g transform="translate(264 232) scale(${art.scale})"><g class="end-slump"><g class="end-whole"><use href="#end-ashen"/></g>${pieces.map(piece => piece.art).join('')}</g></g>
                        ${flakes}
                        ${spirit}
                        <circle class="end-strike" cx="82" cy="150" r="70" fill="#ff6a4a"/>
                    </g>
                    ${falling}
                </svg>
                ${EndCurse.banner()}
                <div class="end-vignette"></div>
            </div>`;
    },

    /** The words over the fight, which fade away. */
    banner() {
        const banner = document.getElementById('combat-banner');
        if (!banner?.offsetWidth) return '';
        const { fontSize, top } = getComputedStyle(banner);
        return `<p class="end-banner" style="font-size:${fontSize};top:${top}">${banner.textContent}</p>`;
    },

    /**
     * The dragon as it looked when the fight ended, with its red eyes and stone scales if they were showing.
     * The stylesheet can't reach inside the copied pieces, so everything is written into the drawing. It also stands still.
     */
    stillDragon(art, ink, asInFight = true) {
        const fight = document.querySelector('#combat-scene .scene-actors');
        const is = (name) => asInFight && fight?.classList.contains(name);
        let still = art.replace(/class="(wing|flicker|head|jaw)"/g, '').replace(/class="o/g, `stroke="${ink}" stroke-width="4" class="o`);
        if (is('hardened')) still = still.replace(/class="stone"/g, '');
        if (is('angry')) still = still.replace(/(class="o eye"[^>]*fill=")[^"]*/g, '$1#ff4b4b').replace(/class="eye-glow"/g, 'opacity=".4"');
        return `<g stroke-linejoin="round" stroke-linecap="round">${still}</g>`;
    },

    /** What is still looking out of the dark after the cut. */
    watcher: () => `<svg class="end-watcher" viewBox="-40 -16 80 32" aria-hidden="true"><path d="M-34-12L-6 2L-26 10Q-34 2-34-12ZM34-12L6 2L26 10Q34 2 34-12Z" fill="#ff4b3a"/><path d="M-22-4L-19 7M22-4L19 7" stroke="${SceneArt.INK}" stroke-width="3.500" stroke-linecap="round"/></svg>`
};
