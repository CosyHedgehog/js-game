/**
 * The drawing at the top of the loot screen (see loot.js): what was found drops to the ground, and flies to the hero when taken.
 * Where it happens depends on `loot.scene`: after a fight in the current area, at the "plain" or "locked" chest of the
 * treasure room, or at the lake, with a "rod" or with bare "hands". The last two show the hero at work first.
 * The movements are in css/theme.css.
 */
const LootArt = (() => {
    const { shape, flat, line, dot } = IconPen;
    const INK = SceneArt.INK, FLOOR = 166, HERO_X = 78, PILE_X = 312;
    const GLOW = { uncommon: '#8fe07a', rare: '#6fc3ff', epic: '#c79bff', legendary: '#ffc65a' };

    const coin = (x, y) => `${dot(x, y, 7, '#e8b24a')}<circle cx="${x}" cy="${y}" r="3.600" fill="#f7d27a" stroke="none"/>`;
    /** More gold makes a bigger pile. */
    const coins = (amount) => [[-9, -7], [8, -7], [0, -16], [-19, -6], [18, -6], [-10, -18], [10, -18], [0, -27]].slice(0, amount < 4 ? 2 : amount < 8 ? 3 : amount < 20 ? 5 : 8).map(([x, y]) => coin(x, y)).join('');
    const sparkle = (x, y, late) => `<path class="chest-glint" style="animation-delay:-${late}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 6}Q${x + 1} ${y - 1} ${x + 6} ${y}Q${x + 1} ${y + 1} ${x} ${y + 6}Q${x - 1} ${y + 1} ${x - 6} ${y}Q${x - 1} ${y - 1} ${x} ${y - 6}Z" fill="#fff3c4" stroke="none"/>`;

    const heroAt = (x, y) => `<g transform="translate(${x} ${y})"><g class="loot-hero"></g></g>`;

    /** What the hero puts away while busy. */
    const HIDDEN = { fight: [], chest: ['weapon'], catch: ['weapon', 'shield'] };

    /** Each gives its name and `body`, which is handed the drawing of the loot. `source` is where the loot comes from, and `spots` where it lands if that is fixed. */
    const places = {
        fight: ({ game }) => {
            const monster = Object.keys(MONSTERS).find(id => MONSTERS[id].name === game.lastDefeatedEnemyName);
            const art = monster && ActorArt.forEnemy(monster);
            const { defs, body } = AreaArt.backdrop(game.currentArea, 'loot-sky', FLOOR);
            const puffs = [[-34, -20, 20], [30, -16, 22], [-8, -44, 24], [22, -58, 16], [-30, -62, 15], [0, -12, 20]].map(([x, y, r], i) =>
                `<circle class="loot-puff" style="--late:${i * 0.05}s" cx="${x}" cy="${y}" r="${r}" fill="#efe6d2" stroke="none"/>`).join('');
            const foe = art ? `<g transform="translate(${PILE_X} ${FLOOR + 8})"><g class="loot-foe" stroke="none"><g transform="scale(${0.62 * art.scale})">${art.draw()}</g></g>${puffs}</g>` : '';
            return { name: '', defs, body: (loot) => body + foe + heroAt(HERO_X, FLOOR + 10) + loot, source: PILE_X };
        },
        // The treasure room draws itself, with the hero next to the open chest at the end.
        chest: (ui, kind) => kind === 'locked'
            ? { whole: (loot) => TreasureRoom.drawScene(ui, { opens: kind, loot }), source: 368, spots: [426, 142], heroX: 300 }
            : { whole: (loot) => TreasureRoom.drawScene(ui, { opens: kind, loot }), source: 218, spots: [292], heroX: 152 },
        catch: (ui, kind) => {
            const wave = (y, colour) => `<path class="fishing-wave" d="M-130 ${y}q15-9 30 0${'t30 0'.repeat(26)}V80H-130Z" fill="${colour}"/>`;
            // Faces left, with the nose at 0,0.
            const fish = '<path class="o" d="M0 0Q18-18 36-4L48-13 46 9 36 1Q18 13 0 0Z" fill="#7cc4f2"/><circle cx="10" cy="-3" r="2.200" fill="#1f1710"/>';
            const ring = '<ellipse rx="26" ry="6" fill="none" stroke="#bfe6f2" stroke-width="2.500"/>';
            const splash = (x, y, name) => `<g class="fishing-splash ${name}" transform="translate(${x} ${y})">${ring}${
                [[-34, -30, 5], [-18, -50, 4], [-4, -36, 6], [12, -56, 4], [24, -38, 5], [38, -24, 4]].map(([dx, dy, r]) =>
                    `<circle style="--dx:${dx}px;--dy:${dy}px" r="${r}" fill="#e3f6fb"/>`).join('')}</g>`;
            const dock = (left) => shape([left + 34, left + 214, 396].filter((x, i, all) => all.indexOf(x) === i).map(x => `M${x} ${FLOOR}V200H${x + 14}V${FLOOR}Z`).join(''), '#5e3d26') +
                shape(`M${left} ${FLOOR - 14}H460V${FLOOR + 14}H${left}Z`, '#a9713f') +
                line([60, 140, 222, 304, 386].filter(x => x > left + 20).map(x => `M${x} ${FLOOR - 13}L${x + (x - 222) / 20} ${FLOOR + 13}`).join(''), '#7a4e2c', 2.5);
            const lake = `<path d="M0 0H450V190H0Z" fill="url(#loot-sky)" stroke="none"/><circle cx="352" cy="46" r="22" fill="#fff3cf" stroke="none"/>
                ${flat('M0 104Q70 62 150 92Q230 54 310 88Q380 64 450 96V120H0Z', '#6d9a80')}${flat('M0 104H450V190H0Z', '#3f7f95')}
                ${line('M30 122h40M120 134h28M196 116h46M300 130h34M382 118h40M250 142h30', '#8cc3cf', 3)}`;
            const defs = SceneArt.fade('loot-sky', '#7fb4c4', '#f3dcaa');

            // From the end of the dock, with a line in the water behind it.
            if (kind === 'rod') return { name: 'is-fishing', defs, source: 185, body: (loot) => `${lake}${dock(-10)}
                <g transform="translate(${HERO_X} ${FLOOR + 10}) scale(.62)" stroke="none">
                    <g class="fishing-rod">
                        <path d="M26-66L128-168" stroke="${INK}" stroke-width="9"/><path d="M26-66L128-168" stroke="#b97d47" stroke-width="4"/>
                        <path d="M128-168Q164-140 172-66" fill="none" stroke="#f4f8fb" stroke-width="2"/>
                        <g class="fishing-hooked" transform="translate(172 -66) rotate(80)"><g class="fishing-wriggle">${fish}</g></g>
                    </g>
                </g>${heroAt(HERO_X, FLOOR + 10)}
                <g transform="translate(${HERO_X} ${FLOOR + 10}) scale(.62)" stroke="none">
                    <g class="fishing-bite"><g class="fishing-float"><g transform="translate(172 -58)">${ring}</g><circle class="o" cx="172" cy="-65" r="8" fill="#d8434b"/></g></g>${splash(172, -58, 'is-bite')}
                </g>${loot}` };

            // Standing in the shallows, throwing the fish onto the dock.
            return { name: 'is-fishing', defs, source: 114, body: (loot) => `${lake}
                <g transform="translate(32 155)" stroke="none"><g transform="scale(.62)">${wave(4, '#37748a')}
                    <g transform="translate(74 58)"><g class="fishing-grab">
                        <g class="fishing-held" transform="translate(40 -66) rotate(-35)"><g class="fishing-wriggle">${fish}</g></g>
                        <g transform="scale(1.613)"><g class="loot-hero"></g></g>
                    </g></g>
                    <g transform="translate(122 14)"><g class="fishing-prey">${fish}</g></g>
                    ${wave(20, '#4f9ab0')}${splash(132, 16, 'is-miss')}${splash(132, 16, 'is-catch')}
                </g></g>${dock(176)}${loot}` };
        }
    };

    /** Everything that was found, in the order of the list below the drawing. `key` matches the list's buttons. */
    const dropsOf = (ui, loot) => [
        loot.goldFound > 0 && { key: 'gold', taken: loot.gold <= 0, picture: coins(loot.goldFound) },
        ...loot.items.map((item, key) => ({
            key, taken: item.looted, isRelic: item.type === 'relic', glow: item.type === 'relic' ? GLOW.legendary : GLOW[item.rarity],
            picture: `<svg x="-22" y="-44" width="44" height="44" viewBox="0 0 48 48" overflow="visible">${item.type === 'relic' ? Icons.relic(item) : ui.getItemSprite(item)}</svg>`
        }))
    ].filter(Boolean);

    const draw = (ui, loot) => {
        const { from, kind } = loot.scene;
        const { name, defs, body, whole, source, spots, heroX = HERO_X } = places[from](ui, kind);
        const drops = dropsOf(ui, loot);
        const step = Math.min(56, 220 / Math.max(1, drops.length - 1));
        const start = PILE_X - step * (drops.length - 1) / 2;
        const things = drops.map(({ key, taken, isRelic, glow, picture }, i) => {
            const x = spots?.[i] ?? start + i * step;
            // A big catch lies in two rows.
            const y = FLOOR + 12 - (drops.length > 6 && i % 2 ? 9 : 0);
            return `<g class="loot-drop ${isRelic ? 'is-relic' : ''} ${taken ? 'is-gone' : ''}" data-drop="${key}" transform="translate(${x} ${y})" style="--from:${source - x}px;--hero:${heroX - x}px;--late:${i * 0.12}s">
                <g class="loot-ground" stroke="none">${isRelic ? '<path class="loot-beam" d="M-24 0L-15-178H15L24 0Z" fill="url(#loot-light)"/>' : ''}
                    <ellipse rx="${glow ? 27 : 20}" ry="${glow ? 7 : 4}" fill="${glow || INK}" opacity="${glow ? 0.6 : 0.45}"/></g>
                <g class="loot-fly"><g class="loot-land"><g class="loot-float">${picture}</g></g></g>
                ${glow ? `<g class="loot-ground">${sparkle(-20, -38, i * 0.7)}${sparkle(21, -20, i * 0.7 + 1.3)}</g>` : ''}
            </g>`;
        }).join('');

        if (whole) return whole(things);
        return SceneArt.frame(`loot-scene ${name}`, `${defs}<linearGradient id="loot-light" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe07a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></linearGradient>`,
            body(things));
    };

    /** Brings a drawing up to date: the hero's gear, and whatever has just been taken. */
    const update = (scene, ui, loot) => {
        const hero = scene.querySelector('.loot-hero');
        hero.innerHTML = SceneArt.hero(ui.game.player, HIDDEN[loot.scene.from]);
        const taken = dropsOf(ui, loot).filter(drop => drop.taken)
            .map(({ key }) => scene.querySelector(`[data-drop="${key}"]:not(.is-gone, .is-taken)`)).filter(Boolean);
        taken.forEach((drop, i) => {
            drop.style.setProperty('--after', `${i * 0.09}s`);
            drop.classList.add('is-taken');
        });
        if (!taken.length || ui.stage.calm.matches) return;
        hero.animate([{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 260, delay: 330, iterations: Math.min(3, taken.length), easing: 'ease-out' });
    };

    return {
        /** How long the last things take to reach the hero, before the game moves on. */
        TAKE_MS: 950,
        draw, update
    };
})();
