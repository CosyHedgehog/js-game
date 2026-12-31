/**
 * The way into each area, shown before its first round (see AreaUI.js). The hero walks in from the left.
 *
 * An area has a sky (two colours), and up to three layers: `far` and `near` slide past as the hero arrives,
 * and `front` is drawn over the hero. A new area without a drawing here gets the wolf den's.
 * The movements are in css/theme.css.
 */
const AreaArt = (() => {
    const { shape, flat, line, dot } = IconPen;
    const INK = SceneArt.INK, HEIGHT = 230, FLOOR = 196;

    const pine = (x, height, colour, base = FLOOR) => flat(`M${x} ${base - height}L${x + height * 0.2} ${base - height * 0.62}H${x + height * 0.11}L${x + height * 0.29} ${base - height * 0.28}H${x + height * 0.15}L${x + height * 0.36} ${base + 4}H${x - height * 0.36}L${x - height * 0.15} ${base - height * 0.28}H${x - height * 0.29}L${x - height * 0.11} ${base - height * 0.62}H${x - height * 0.2}Z`, colour);
    const pines = (list, colour, base) => list.map(([x, height]) => pine(x, height, colour, base)).join('');
    const ground = (colour, light) => shape(`M-120 ${FLOOR - 2}Q40 ${FLOOR - 9} 190 ${FLOOR - 3}T570 ${FLOOR - 4}V260H-120Z`, colour) + flat(`M-120 ${FLOOR + 18}Q120 ${FLOOR + 8} 570 ${FLOOR + 20}V260H-120Z`, light);
    const eyes = (x, y, colour, late, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><g class="area-eyes" style="animation-delay:-${late}s" fill="${colour}" stroke="none"><path d="M-11-3L-3 1Q-7 5-11-3ZM11-3L3 1Q7 5 11-3Z"/></g></g>`;
    const shadow = (monster, x, y, size, colour = '#14131c') => `<g transform="translate(${x} ${y}) scale(${size})"><g class="area-shadow" stroke="none" style="--shadow:${colour}">${ActorArt.enemies[monster].draw()}</g></g>`;
    /** Small things that drift: snow, leaves, embers or fireflies. */
    const drift = (kind, spots, art) => spots.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="area-${kind}" style="animation-delay:-${(i * 1.37) % 6}s" stroke="none">${art(i)}</g></g>`).join('');
    const mist = (colour, opacity) => [[70, 196, 110], [250, 204, 130], [410, 194, 100]].map(([x, y, width], i) => `<ellipse class="shrine-mist" style="animation-delay:-${i * 2.3}s" cx="${x}" cy="${y}" rx="${width}" ry="11" fill="${colour}" opacity="${opacity}" stroke="none"/>`).join('');

    const areas = {
        spider_cave: {
            sky: ['#6f8480', '#d2c093'],
            far: () => flat('M-120 150Q-30 96 60 134Q140 90 220 130T420 110T570 140V240H-120Z', '#8b8f6c') + pines([[20, 60], [58, 78], [104, 56], [146, 70]], '#5f6d4c', 180),
            near: () => `${shape('M168 210Q176 150 206 132Q210 78 256 62Q286 18 340 26Q396 8 430 40Q500 52 560 90V240H168Z', '#6b5744')}
                ${flat('M206 134Q240 120 250 88Q262 66 284 60Q262 58 256 63Q212 80 206 134ZM430 42Q414 60 432 86Q446 110 480 112L560 120V92Q500 54 430 42Z', '#806a53')}
                ${shape('M252 206Q246 112 300 86Q340 66 378 92Q424 124 416 206Z', '#17100f')}
                ${line('M330 78L334 150M334 150L262 150M334 150L410 146M334 150L280 104M334 150L390 100', '#d9d2c4', 1.6)}${line('M296 146Q300 128 308 126Q320 116 333 114Q350 112 362 124Q374 132 374 148M272 148Q276 116 294 108Q314 92 332 92Q360 92 378 108Q396 122 396 147', '#d9d2c4', 1.4)}
                ${eyes(296, 176, '#ff5a4a', 0)}${eyes(376, 168, '#ff5a4a', 1.7, 0.8)}${eyes(340, 186, '#ff5a4a', 3.1, 1.2)}
                ${line('M206 134Q226 158 222 176M206 150Q216 160 214 172M432 70Q448 96 444 120', '#d9d2c4', 1.5)}
                <g class="area-spider"><path d="M230-80V88" stroke="#d9d2c4" stroke-width="1.5"/><g transform="translate(230 108) scale(.24)">${ActorArt.enemies.giant_spider.draw()}</g></g>`,
            ground: ['#7d6a4a', '#6b5a3f']
        },

        wolf_den: {
            sky: ['#223444', '#7a9096'],
            far: () => `<g class="area-moon" stroke="none"><circle cx="318" cy="70" r="66" fill="#f1e3bd" opacity=".14"/><circle cx="318" cy="70" r="50" fill="#f1e3bd"/><circle cx="300" cy="54" r="8" fill="#dccb9f"/><circle cx="336" cy="88" r="6" fill="#dccb9f"/><circle cx="338" cy="50" r="4" fill="#dccb9f"/></g>
                ${flat('M-120 170L-30 110L30 150L90 96L160 156L210 120L300 170L400 116L480 150L570 110V240H-120Z', '#51666b')}${pines([[14, 74], [54, 96], [100, 70], [150, 88], [196, 66]], '#33474a', 188)}`,
            near: () => `${shape('M214 210L232 172L262 164L274 128L306 118L372 116L408 92L470 88L570 60V240H214Z', '#4d5450')}${flat('M274 130L306 120L372 118L408 94L470 90L570 62V84L480 108L420 112L384 134L300 138Z', '#6a726a')}
                ${shape('M318 206Q312 158 350 150Q396 146 400 206Z', '#120f14')}${eyes(346, 184, '#ffd65a', 0.6, 0.9)}${eyes(376, 178, '#ffd65a', 2.6, 0.75)}
                ${shadow('wolf', 326, 121, 0.5, '#10151d')}
                ${pines([[446, 104]], '#22302f', 200)}`,
            front: () => `<g transform="translate(262 206)">${line('M-14 4L12-5', INK, 8)}${line('M-14 4L12-5', '#e9e0c8', 4)}${dot(-15, 1, 3, '#e9e0c8')}${dot(-13, 6, 3, '#e9e0c8')}${dot(13, -8, 3, '#e9e0c8')}${dot(15, -3, 3, '#e9e0c8')}</g>`,
            ground: ['#5f6048', '#50523f']
        },

        blighted_swamp: {
            sky: ['#1c2f35', '#6b8a62'],
            far: () => `<circle cx="120" cy="56" r="26" fill="#c5d98f" opacity=".8" stroke="none"/>${flat('M-120 160Q0 134 120 154T360 146T570 156V240H-120Z', '#35524b')}
                ${line('M40 190V96M40 130L14 104M40 116L62 90M214 190V84M214 126L240 98M214 110L190 82M214 142L186 124', '#2a433f', 8)}`,
            near: () => `<g stroke="none">${flat('M176 200Q250 176 340 182T570 178V240H176Z', '#56733f')}
                ${[[250, 206, 26, 0], [340, 198, 34, 1.2], [300, 216, 22, 2.1]].map(([x, y, r, late]) => `<ellipse class="area-ripple" style="animation-delay:-${late}s" cx="${x}" cy="${y}" rx="${r}" ry="${r / 5}" fill="none" stroke="#a5c469" stroke-width="2"/>`).join('')}</g>
                ${shape('M372 214Q392 150 372 96Q350 74 322 72Q346 62 366 76L356 34Q372 52 384 78Q396 46 424 34Q410 62 404 92Q428 80 456 88Q424 98 412 122Q408 172 440 214Z', '#3a3a30')}
                ${shape('M384 132Q392 122 400 132Q402 150 392 154Q382 150 384 132Z', '#14130f')}
                ${line('M330 73V112M344 72V96M438 88V128M424 38V60', '#6f8f3a', 4)}
                ${shadow('giant_frog', 292, 196, 0.34, '#22372b')}
                ${[[346, 198, 1], [444, 197, 1.25], [326, 199, 0.6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${shape('M-4 0V-16H4V0Z', '#d9d9b8')}${shape('M-14-14Q-12-30 0-30Q12-30 14-14Z', '#9a5fb0')}<circle class="area-spore" cx="0" cy="-22" r="16" fill="#d59be8" opacity=".3" stroke="none"/></g>`).join('')}`,
            front: () => mist('#c5e0a0', 0.2) + drift('firefly', [[206, 150], [276, 128], [330, 158], [420, 146], [60, 140]], () => '<circle r="3" fill="#c9f07a"/>'),
            ground: ['#4a5638', '#3d4930']
        },

        grizzly_hills: {
            sky: ['#e08a4e', '#ffdf9f'],
            far: () => `<circle cx="196" cy="118" r="34" fill="#fff0b8" stroke="none"/>${flat('M-120 160Q-20 104 80 140Q170 96 260 134T450 116T570 130V240H-120Z', '#c98a58')}${pines([[10, 50], [40, 66], [250, 54], [282, 70]], '#a56a42', 160)}`,
            near: () => `${flat('M150 214Q210 128 330 116Q430 108 570 150V240H150Z', '#8f5f38')}${flat('M330 117Q430 109 570 151V166Q440 124 330 117Z', '#b07a48')}
                ${shadow('raging_grizzly', 318, 119, 0.48, '#3a2318')}
                ${pines([[228, 72]], '#7a4a2a', 196)}${pines([[378, 60]], '#6b4527', 140)}
                ${shape('M404 220L412-20H456L468 220Z', '#6b4527')}${flat('M438-20H455L466 220H446Z', '#54351d')}${line('M416 92L432 132M426 88L442 128M436 86L451 122', '#f2c98f', 4)}`,
            front: () => drift('leaf', [[40, 30], [130, 60], [210, 20], [280, 70], [360, 40], [430, 90], [90, 100]], i => `<path d="M-6 0Q0-7 7 0Q0 6-6 0Z" fill="${['#e8703a', '#ffc04a', '#c4482f'][i % 3]}"/>`),
            ground: ['#9a6b3e', '#845833']
        },

        giants_pass: {
            sky: ['#2f456b', '#b9cedb'],
            far: () => `${flat('M-120 180L-40 90L20 140L90 50L160 130L220 70L300 150L380 60L460 130L570 60V240H-120Z', '#7288a6')}${flat('M90 50L70 82L86 76L98 88L112 76ZM220 70L204 94L218 90L232 98L238 88ZM380 60L362 84L378 80L392 92L402 82Z', '#eef4f7')}
                <g class="area-giant">${shadow('hill_giant_grunt', 304, 206, 0.8, '#4a5f7c')}</g>`,
            near: () => `${shape('M160 214L172 150L192 138L188 84L212 60L226 16L252-10V214Z', '#5c6a80')}${flat('M226 17L252-8V212H236L226 150L236 90Z', '#46536a')}${flat('M212 60L226 16L252-10V6L236 34L228 66Z', '#eef4f7')}
                ${shape('M330 214V120L342 70L336 24L370-14H570V240H330Z', '#5c6a80')}${flat('M336 24L370-14H570V6L410 10L372 24L352 44Z', '#eef4f7')}
                ${shape('M362 66H444V80L432 88V120L440 128V168L418 186H388L366 168V128L374 120V88L362 80Z', '#7d8ba0')}
                ${shape('M378 94H396V104H378ZM410 94H428V104H410Z', '#232c3d')}${line('M403 92V128H396', '#46536a', 4)}${line('M386 154H420', '#232c3d', 6)}${line('M370 66L374 58M436 128L428 138', '#46536a', 3)}
                ${eyes(403, 99, '#9fe4ff', 1, 1.45)}`,
            front: () => drift('snow', [[20, 0], [70, 40], [130, -10], [180, 60], [240, 10], [300, 50], [350, -5], [410, 40], [100, 90], [270, 100], [440, 80]], i => `<circle r="${i % 3 ? 2.2 : 3.2}" fill="#fff"/>`),
            ground: ['#aebccb', '#dfe8ee']
        },

        twisted_forest: {
            sky: ['#16302f', '#7d9a62'],
            far: () => [[-20, 22], [36, 16], [96, 24], [160, 16], [214, 22], [300, 18], [360, 24]].map(([x, width], i) => line(`M${x} 210Q${x + (i % 2 ? 22 : -18)} 130 ${x + (i % 2 ? -8 : 14)} 70T${x} -20`, '#2b4a42', width)).join(''),
            near: () => `${shape('M206 222Q228 178 214 130Q200 84 226 44Q250 4 316 6Q386-4 424 34Q452 72 436 122Q424 172 456 222H392Q408 172 398 130Q398 82 370 62Q332 44 290 58Q256 74 256 120Q262 176 250 222Z', '#4a3a2c')}
                ${flat('M424 36Q450 74 434 122Q422 172 454 220H432Q410 170 420 120Q434 70 410 34Z', '#36291f')}
                ${flat('M256 122Q258 76 290 60Q332 46 370 64Q396 84 396 130Q406 172 390 222H252Q264 176 256 122Z', '#0f1a17')}
                ${line('M226 46Q190 34 176 4M214 92Q186 90 170 66M436 92Q462 78 470 46M300 8Q296-8 304-24', INK, 14)}${line('M226 46Q190 34 176 4M214 92Q186 90 170 66M436 92Q462 78 470 46M300 8Q296-8 304-24', '#4a3a2c', 9)}
                <g transform="translate(330 30) scale(1.7)"><g class="area-eyes" fill="#ffb13b" stroke="none"><path d="M-16-6L-4 0Q-10 7-16-6ZM16-6L4 0Q10 7 16-6Z"/></g></g>${line('M300 50L308 58L318 51L328 60L338 51L348 59L358 52', INK, 4)}
                ${eyes(300, 150, '#d6ff7a', 0.8)}${eyes(352, 132, '#d6ff7a', 2.4, 0.8)}${eyes(334, 180, '#d6ff7a', 3.6, 1.15)}
                ${line('M206 220Q180 200 156 214M252 218Q276 204 292 216M392 218Q372 204 356 216', INK, 12)}${line('M206 220Q180 200 156 214M252 218Q276 204 292 216M392 218Q372 204 356 216', '#4a3a2c', 7)}`,
            front: () => mist('#cfe3a8', 0.18) + drift('leaf', [[60, 20], [170, 50], [260, 0], [350, 30], [430, 60]], i => `<path d="M-6 0Q0-7 7 0Q0 6-6 0Z" fill="${i % 2 ? '#8fae4a' : '#b98a3a'}"/>`),
            ground: ['#3f4a2f', '#343e27']
        },

        dragon_peak: {
            sky: ['#5a1f33', '#e8743a'],
            far: () => `<g class="area-smoke" fill="#4a2a35" stroke="none"><circle cx="332" cy="20" r="20"/><circle cx="352" cy="2" r="26"/><circle cx="392" cy="-4" r="32"/><circle cx="436" cy="4" r="26"/></g>
                ${flat('M-120 190L-20 120L40 160L100 104L170 170L240 130V240H-120Z', '#5a2532')}
                ${shape('M176 210L268 70L298 44L324 54L350 40L382 66L500 210Z', '#43202c')}${flat('M350 40L382 66L500 210H420L366 110Z', '#321620')}
                <g class="area-lava" stroke="none">${flat('M300 46L324 55L348 42L344 74Q336 90 340 112Q330 132 336 160L322 176L326 132Q316 108 322 90L308 74Z', '#ff8c3a')}${flat('M314 54L338 52L334 76L328 106L322 80Z', '#ffe27a')}</g>`,
            near: () => `<g class="area-dragon">${shadow('ancient_dragon', 238, 112, 0.5, '#2a0f18')}</g>
                ${shape('M184 118L204 108L262 106L284 98L300 120L282 150L236 140L206 134Z', '#2c131f')}
                ${shape('M336 222L352 160L372 148L380 104L400 146L420 132L436 70L456 130L570 110V240H336Z', '#2c131f')}${line('M392 214Q400 190 388 176M440 214Q430 186 444 164', '#ff8c3a', 4)}
                ${shape('M184 220L194 186L206 204L216 172L230 220Z', '#2c131f')}`,
            front: () => drift('ember', [[30, 210], [80, 190], [140, 220], [200, 200], [260, 215], [320, 195], [380, 210], [430, 190]], i => `<circle r="${i % 2 ? 2 : 3}" fill="${i % 3 ? '#ffb13b' : '#ff7a2e'}"/>`),
            ground: ['#4d2f33', '#3b2228']
        }
    };

    const draw = (areaId, player) => {
        const { sky, far, near, front, ground: earth } = areas[areaId] || areas.wolf_den;
        return SceneArt.frame('area-scene', SceneArt.fade('area-sky', ...sky), `
            <path d="M0 0H450V${HEIGHT}H0Z" fill="url(#area-sky)" stroke="none"/>
            <g class="area-view">
                <g class="area-far">${far()}</g>
                <g class="area-near">${near()}</g>
                ${ground(...earth)}
                <g transform="translate(0 ${FLOOR + 13})"><g class="area-hero">${SceneArt.hero(player, [])}</g></g>
                ${front ? front() : ''}
            </g>
            <path class="area-dark" d="M0 0H450V${HEIGHT}H0Z" fill="#0d090c" stroke="none"/>`, HEIGHT);
    };

    /** Just the land of an area, for other drawings. `skyId` names its gradient, and `floor` is where its ground goes. */
    const backdrop = (areaId, skyId, floor) => {
        const { sky, far, ground: earth } = areas[areaId] || areas.wolf_den;
        return {
            defs: SceneArt.fade(skyId, ...sky),
            body: `<path d="M0 0H450V${HEIGHT}H0Z" fill="url(#${skyId})" stroke="none"/><g transform="translate(0 ${floor - FLOOR})">${far()}${ground(...earth)}</g>`
        };
    };

    return { draw, backdrop };
})();
