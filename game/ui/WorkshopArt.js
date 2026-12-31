/**
 * The drawing at the top of the weapon station, armour station and blacksmith (see UpgradeUI.js).
 * `place` is the room: weapons, armour or forge. `work` is what the hero does there: "grind" a weapon on
 * the grindstone, or "hammer" something on the anvil. The movements are in css/theme.css.
 */
const WorkshopArt = (() => {
    const { shape, flat, line, dot, symbols } = IconPen;
    const FLOOR = 170, HERO_X = 158, WORK_X = 226;
    const WOOD = '#8a5a35', WOOD_DARK = '#5e3d26', IRON = '#7d8798', IRON_DARK = '#565f70', STONE = '#a39280';

    const sprite = (ui, item, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 48 48" overflow="visible">${ui.getItemSprite(item)}</svg>`;
    const hung = (ui, id, x, y, size, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">${sprite(ui, ITEMS[id], -size / 2, -size / 2, size)}</g>`;

    /* ---------- Rooms ---------- */

    const planks = (colour, seam) => `<path d="M0 0H450V190H0Z" fill="${colour}" stroke="none"/>` +
        [36, 72, 108, 144].map((y, i) => `<path d="M0 ${y}H450M${60 + i * 70} ${y - 36}V${y}M${270 + i * 40} ${y - 36}V${y}" stroke="${seam}" stroke-width="2.500" fill="none"/>`).join('');
    const ground = (colour) => shape(`M-10 ${FLOOR - 4}H460V200H-10Z`, colour);
    const daylight = (x) => `
        ${shape(`M${x - 28} 22H${x + 28}V78H${x - 28}Z`, '#9fd0e6')}
        <path d="M${x - 26} 60Q${x - 8} 46 ${x + 6} 58T${x + 26} 56V76H${x - 26}Z" fill="#6f9a5a" stroke="none"/>
        ${line(`M${x} 22V78M${x - 28} 50H${x + 28}`, WOOD_DARK, 5)}${shape(`M${x - 34} 76H${x + 34}V84H${x - 34}Z`, WOOD)}
        <path class="work-daylight" d="M${x - 26} 24H${x + 26}L${x + 120} ${FLOOR + 14}H${x + 10}Z" fill="#ffeebb" stroke="none"/>`;

    const rooms = {
        weapons: (ui) => `${planks('#6b4a30', '#553922')}${daylight(66)}${ground('#7d6248')}
            ${shape('M300 40H436V50H300ZM300 100H436V110H300Z', WOOD)}
            ${hung(ui, 'iron_sword', 322, 74, 58, -45)}${hung(ui, 'steel_dagger', 354, 78, 44, -45)}${hung(ui, 'iron_hammer', 386, 74, 56, -45)}${hung(ui, 'steel_sword', 418, 74, 58, -45)}
            ${shape(`M356 134H402L398 ${FLOOR + 4}H360Z`, WOOD)}${line('M358 144H400M361 162H397', IRON, 4)}`,

        armour: (ui) => `${planks('#5d5348', '#4a4238')}${daylight(66)}${ground('#75624f')}
            ${hung(ui, 'iron_shield', 300, 62, 46)}${hung(ui, 'steel_shield', 420, 62, 46)}
            ${line(`M360 ${FLOOR + 2}V60M342 ${FLOOR + 4}H378`, SceneArt.INK, 11)}${line(`M360 ${FLOOR + 2}V60M342 ${FLOOR + 4}H378`, WOOD, 6)}
            ${hung(ui, 'steel_legs', 360, 140, 44)}${hung(ui, 'steel_armor', 360, 98, 58)}${hung(ui, 'steel_helm', 360, 52, 42)}
            ${shape(`M392 138H440V146H392Z`, WOOD)}${shape(`M396 146H404V${FLOOR + 2}H396ZM428 146H436V${FLOOR + 2}H428Z`, WOOD_DARK)}${hung(ui, 'leather_helm', 416, 124, 32)}`,

        forge: (ui) => `${planks('#4a3a35', '#392c29')}${ground('#5b4a40')}
            <ellipse class="camp-light" cx="350" cy="120" rx="150" ry="100" fill="url(#work-glow)" stroke="none"/>
            ${shape('M318-6H384L392 52H310Z', '#6f625c')}${shape('M298 50H404L412 78H290Z', '#857670')}
            ${shape(`M294 78H408V${FLOOR + 6}H294Z`, '#6f625c')}${line('M296 146H324M378 146H406M296 100H312M390 100H406M300 122H316M388 122H404', '#574c47', 3)}
            ${shape('M314 136V112Q316 88 351 88Q386 88 388 112V136Z', '#1d1210')}
            <g transform="translate(351 136)"><g class="camp-blaze" stroke="none"><g class="scene-flame">
                ${flat('M-30 0Q-34-16-22-28Q-20-18-14-20Q-14-38-2-46Q0-32 8-30Q16-38 14-44Q30-28 24-16Q30-12 30 0Z', '#ef7a2d')}
                ${flat('M-20 0Q-22-12-12-18Q-8-12-4-14Q-4-26 4-30Q6-18 14-16Q22-10 18 0Z', '#ffb43a')}${flat('M-9 0Q-10-8-2-14Q10-10 8 0Z', '#fff0a8')}
            </g></g></g>
            ${shape('M306 134H396V144H306Z', '#857670')}
            ${line('M20 30H116', SceneArt.INK, 8)}${line('M20 30H116', WOOD, 4)}
            ${hung(ui, 'blacksmith_hammer', 38, 54, 38, -45)}${line('M66 32V56M66 56Q54 70 64 84M66 56Q78 70 68 84', SceneArt.INK, 7)}${line('M66 32V56M66 56Q54 70 64 84M66 56Q78 70 68 84', IRON, 3.5)}
            ${line('M90 42Q84 66 98 68Q112 66 106 42', SceneArt.INK, 11)}${line('M90 42Q84 66 98 68Q112 66 106 42', IRON, 6)}
            ${shape(`M20 128H84V${FLOOR + 6}H20Z`, WOOD)}${line('M22 142H82M22 158H82', WOOD_DARK, 3)}${shape('M26 128Q30 112 42 118Q50 104 60 116Q74 110 78 128Z', '#2b2628')}`
    };

    /* ---------- Tools ---------- */

    const grindstone = `
        ${line('M-16 0L0-24L16 0', SceneArt.INK, 11)}${line('M-16 0L0-24L16 0', WOOD_DARK, 6)}
        <g transform="translate(0 -24)"><g class="work-wheel">${dot(0, 0, 23, STONE)}${dot(0, 0, 15, '#8a7a68')}
            ${line('M-19-6L-12-4M8-17L5-11M14 12L9 8M-7 18L-5 11', '#6f6152', 3)}</g>${dot(0, 0, 4.5, IRON)}</g>
        ${line('M-20 0L-1-23M20 0L1-23', SceneArt.INK, 11)}${line('M-20 0L-1-23M20 0L1-23', WOOD, 6)}`;
    const anvil = `
        ${shape('M-17-13H17V2H-17Z', WOOD)}${line('M-15-6H15', WOOD_DARK, 2.5)}
        ${shape('M-34-29H24V-23Q15-20 13-13H-13Q-15-19-22-21Q-31-22-34-29Z', IRON)}${flat('M-31-27.700H22.700V-25.500H-30Z', '#b0b8c6')}`;

    /** Flying sparks. `at` is when they start, and `every` repeats them for as long as the grinding goes on. */
    const sparks = (spread) => spread.map(([dx, dy], i) => `<path class="work-spark" style="--dx:${dx}px;--dy:${dy}px;--late:${(i % 5) * 0.07}s" d="M-3 0H3" fill="none" stroke-width="3" transform-origin="0 0"/>`).join('');
    const GRIND_SPARKS = [[34, -30], [46, -14], [28, -44], [54, -2], [40, 12], [20, -34], [58, -24], [48, 20], [36, -8], [26, -20]];
    const BLOW_SPARKS = [[-38, -22], [-26, -38], [-10, -46], [10, -48], [26, -38], [40, -20], [-46, -4], [46, -4]];

    const draw = (ui, place, work) => {
        const rays = Array.from({ length: 10 }, (_, i) => `<path d="M-5-26L0-54L5-26Z" transform="rotate(${i * 36})"/>`).join('');
        return SceneArt.frame(`work-scene does-${work}`,
            '<radialGradient id="work-glow"><stop offset="0" stop-color="#ff9a3a" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>', `
            ${rooms[place](ui)}
            <ellipse cx="${WORK_X}" cy="${FLOOR + 7}" rx="36" ry="5" fill="${SceneArt.INK}" opacity=".45" stroke="none"/>
            <g transform="translate(${WORK_X} ${FLOOR + 5})">${work === 'grind' ? grindstone : `${anvil}<g transform="translate(-4 -29)"><g class="work-piece"></g></g>`}</g>
            <g transform="translate(${HERO_X} ${FLOOR + 6})"><g class="work-hero"></g></g>
            <g class="work-sparks" transform="translate(${work === 'grind' ? `${WORK_X + 2} ${FLOOR - 42}` : `${WORK_X - 4} ${FLOOR - 50}`})">${sparks(work === 'grind' ? GRIND_SPARKS : BLOW_SPARKS)}</g>
            <g transform="translate(${WORK_X} 66)"><g class="work-done"><g class="work-rays" stroke="none">${rays}</g><g class="work-result"></g></g></g>`);
    };

    /** Puts something in the hero's hand, turned so that it points up when the arm hangs at rest. */
    const inHand = (hero, thing) => hero.replace('<g class="wrist">', `<g class="wrist"><g class="work-held"><g transform="translate(43 -60)">${thing}</g></g>`);
    const smithHammer = `<g stroke="${SceneArt.INK}" stroke-width="4">` + shape('M-3.500 10V-42H3.500V10Z', WOOD) + shape('M-17-56H17V-36H-17Z', IRON) + flat('M-15-44H15V-38H-15Z', IRON_DARK) + '</g>';

    /** Shows the chosen gear in the hero's hand or on the anvil. Worn gear comes off while it's worked on. */
    const show = (scene, ui, choice) => {
        const items = choice ? choice.pair || [choice.item] : [];
        const worn = Object.entries(HeroArt.gearOf(ui.game.player)).filter(([, item]) => items.includes(item)).map(([slot]) => slot);
        const hero = SceneArt.hero(ui.game.player, ['weapon', 'shield', ...worn]);
        const isGrinding = scene.classList.contains('does-grind');
        const held = isGrinding ? items.length ? `<g transform="rotate(-45) scale(1.500) translate(-11 -37)">${sprite(ui, items[0], 0, 0, 48)}</g>` : '' : smithHammer;
        scene.querySelector('.work-hero').innerHTML = inHand(hero, held);
        if (isGrinding) return;
        const size = items.length > 1 ? 28 : 32;
        scene.querySelector('.work-piece').innerHTML = items.map((item, i) =>
            `<g class="work-part" style="--side:${items.length > 1 ? i ? 13 : -13 : 0}px">${sprite(ui, item, -size / 2, -size + 1, size)}</g>`).join('');
    };

    /** Acts out an improvement. `kind` colours the sparks. */
    const act = (scene, ui, kind, improved) => {
        scene.querySelector('.work-result').innerHTML = sprite(ui, improved, -30, -30, 60);
        scene.classList.add('is-working', `makes-${kind}`);
    };

    return { draw, show, act, SHOW_MS: 3500 };
})();
