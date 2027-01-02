/**
 * Item pictures. Each one is drawn on a 48 x 48 square with a dark outline, to match the characters.
 * To add an item, add an entry to window.itemSprites using the item's id.
 */

/** Small drawing helpers, shared with game/ui/IconArt.js. */
const IconPen = {
    svg: (body, className = 'icon') =>
        `<svg class="${className}" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#140f1c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`,
    /** An outlined shape. */
    shape: (d, fill) => `<path d="${d}" fill="${fill}"/>`,
    /** A shadow, highlight or marking, without an outline. */
    flat: (d, fill) => `<path d="${d}" fill="${fill}" stroke="none"/>`,
    line: (d, colour = '#140f1c', width = 2.5) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`,
    dot: (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`,
    /** Turns an upright drawing so that it points to the top right. */
    tilt: (body, scale = 1.2) => `<g transform="translate(24 24) rotate(45) scale(${scale}) translate(-24 -24)">${body}</g>`,

    /** Colours of each material, for the item pictures and for the hero wearing them. */
    materials: {
        wooden: { main: '#c08a50', light: '#dcab6d', dark: '#8f5f35', trim: '#7a4c2b' },
        leather: { main: '#a5623a', light: '#c98352', dark: '#7a4526', trim: '#d9b27c' },
        iron: { main: '#8790a0', light: '#b0b8c6', dark: '#626b7b', trim: '#4a5162' },
        steel: { main: '#cfe3ee', light: '#f7fcff', dark: '#8fb0c6', trim: '#e8b24a' }
    },

    /** Simple symbols centred on 0,0. */
    symbols: {
        heart: 'M0 7C-10-1-7-7.500-3-7Q0-6.500 0-3.500Q0-6.500 3-7C7-7.500 10-1 0 7Z',
        shield: 'M-6-6Q0-8.500 6-6Q6.500 3 0 7.500Q-6.500 3-6-6Z',
        bolt: 'M2.500-8.500L-5.500 1.500H-0.500L-2.500 8.500L5.500-1.500H0.500Z',
        sword: 'M-2 3V-5.500L0-8.500L2-5.500V3H5V5.500H1.500V8.500H-1.500V5.500H-5V3Z',
        plus: 'M-2.200-6.500H2.200V-2.200H6.500V2.200H2.200V6.500H-2.200V2.200H-6.500V-2.200H-2.200Z',
        rock: 'M-7 5.500L-7.500-1.500L-2.500-7L4.500-6L7.500 0L5 6Z',
        star: 'M0-8L2.300-2.800L8-2.300L3.700 1.500L5 7L0 4L-5 7L-3.700 1.500L-8-2.300L-2.300-2.800Z'
    },
    symbol: (name, x, y, scale, fill) =>
        `<path transform="translate(${x} ${y}) scale(${scale})" d="${IconPen.symbols[name]}" fill="${fill}" stroke="none"/>`
};

window.itemSprites = (() => {
    const { svg, shape, flat, line, dot, tilt, symbol } = IconPen;
    const GRIP = '#6b4430', BRASS = '#e8b24a', MATERIAL = IconPen.materials;

    /* ---------- Weapons ---------- */

    const dagger = (m) => tilt(
        shape('M18 29Q15 17 24 5Q33 17 30 29Z', m.main) + flat('M24 8Q31 18 29 28H24Z', m.dark) +
        shape('M14 28H34V33H14Z', m.trim) + shape('M21 33H27V42H21Z', GRIP) + dot(24, 43, 3.500, m.trim));

    const sword = (m) => tilt(
        shape('M19.500 32V7L24 0L28.500 7V32Z', m.main) + flat('M24 2.500L27.300 7.500V31H24Z', m.dark) + line('M22 9V28', m.light, 1.500) +
        shape('M13 31H35V36H13Z', m.trim) + shape('M21.500 36H26.500V44H21.500Z', GRIP) + dot(24, 45.500, 3, m.trim));

    const hammer = (m) => tilt(
        shape('M21 14H27V49H21Z', GRIP) + line('M21.500 40L26.500 37M21.500 45L26.500 42', '#b08055', 1.500) +
        shape('M7 3H41V19H7Z', m.main) + flat('M8.200 13H39.800V17.800H8.200Z', m.dark) + flat('M8.200 4.200H39.800V7H8.200Z', m.light) +
        shape('M19 3H29V19H19Z', m.trim), 0.95);

    const spear = (m) => tilt(
        shape('M21.800 14H26.200V51H21.800Z', GRIP) + shape('M24-4Q32 5 30 12L26.500 17H21.500L18 12Q16 5 24-4Z', m.main) + flat('M24-1Q30.500 6 28.800 11.500L26 15.800H24Z', m.dark) +
        shape('M20 16H28V21H20Z', m.trim) + line('M22.300 33L25.700 31M22.300 37L25.700 35', '#b08055', 1.500), 1.12);

    /* ---------- Armour ---------- */

    const SHIELD = 'M7 8Q24 1 41 8Q42 33 24 46Q6 33 7 8Z';
    const shieldBase = (m) => shape(SHIELD, m.main) + flat('M24 5.500Q32 5 39.800 9Q40 32 24 44.400Z', m.dark);
    const shields = {
        wooden: (m) => shieldBase(m) + line('M16 6.500V38M32 6.500V38', '#7a4c2b', 2) + dot(24, 22, 6, '#aab4c2'),
        iron: (m) => shieldBase(m) + shape('M20.500 5H27.500V43.500L24 46L20.500 43.500ZM7.500 17H40.500V24H8.500Z', m.light) + dot(24, 20.500, 5, m.trim),
        steel: (m) => shieldBase(m) + line('M11.500 11.500Q24 6 36.500 11.500Q37 30.500 24 40.500Q11 30.500 11.500 11.500Z', BRASS, 3) + symbol('star', 24, 23, 1.150, BRASS)
    };

    const helms = {
        leather: (m) => shape('M9 27Q7 6 24 6Q41 6 39 27L38 41L31 38V29H17V38L10 41Z', m.main) +
            flat('M26 7.500Q39 8 37.800 26L36.800 38.800L32.300 36.500V28H26Z', m.dark) + shape('M8 22Q24 17 40 22V29Q24 24 8 29Z', m.light) +
            line('M24 7V18', GRIP, 2),
        iron: (m) => shape('M8 25Q7 5 24 5Q41 5 40 25V39L29 44H19L8 39Z', m.main) + flat('M24 6.300Q39.500 6.500 38.700 25V38L28.800 42.700H24Z', m.dark) +
            shape('M12 21H36V27H27.500V43H20.500V27H12Z', '#211a30') + line('M24 6V15', m.light, 3),
        steel: (m) => shape('M20 10Q17 0 31 1Q45 3 45 18Q38 10 27 12Z', '#d8434b') + helms.iron(m) + line('M8.500 31L19 34M39.500 31L29 34', BRASS, 2.500)
    };

    const TORSO = 'M15 5L19.500 8Q24 12 28.500 8L33 5L44 12L41 24L36 22V42Q24 47 12 42V22L7 24L4 12Z';
    const torso = (m) => shape(TORSO, m.main) + flat('M24 11Q27 10.500 29.500 8.500L33 6.500L42.500 12.700L40.200 22.200L34.700 20V41Q30 43.700 24 43.700Z', m.dark);
    const bodies = {
        leather: (m) => torso(m) + line('M20.500 15L27.500 20M27.500 15L20.500 20M20.500 22L27.500 27M27.500 22L20.500 27', m.trim, 2) + shape('M12 32Q24 36 36 32V37Q24 41 12 37Z', GRIP),
        iron: (m) => torso(m) + line('M13 26Q18.500 29 24 25Q29.500 29 35 26M13 33Q24 38 35 33M24 12V25', '#140f1c', 2) + line('M9 13L13 10', m.light, 2.500),
        steel: (m) => torso(m) + line('M13 28Q24 33 35 28M13 35Q24 40 35 35', '#140f1c', 2) +
            shape('M3 11Q6 3 15 5L17 14Q11 21 4 20ZM45 11Q42 3 33 5L31 14Q37 21 44 20Z', m.light) + symbol('star', 24, 21, 0.750, BRASS)
    };

    const legsBase = (m) => shape('M12 5H36L40 38L42 44H27.500L24 21L20.500 44H6L8 38Z', m.main) + flat('M25 6.300H34.800L38.700 38.200L40.300 42.700H28.600L25 20Z', m.dark);
    const legs = {
        leather: (m) => legsBase(m) + shape('M12 4H36V11H12Z', GRIP) + shape('M20.500 3.500H27.500V11.500H20.500Z', BRASS) + line('M13 17L11.500 33M35 17L36.500 33', m.trim, 1.800),
        iron: (m) => legsBase(m) + shape('M11 4H37V10H11Z', m.trim) + shape('M9.500 23Q15.500 19 21 23L20 31Q14.500 34 8.500 31ZM38.500 23Q32.500 19 27 23L28 31Q33.500 34 39.500 31Z', m.light),
        steel: (m) => legs.iron(m) + line('M11 27H19M29 27H37M8 39H20M28 39H40', BRASS, 2.500)
    };

    /* ---------- Potions ---------- */

    const CORK = shape('M19 2H29V9H19Z', '#b97d47');
    const small = (colour, light, mark) =>
        CORK + shape('M19.500 8H28.500V15Q40 19 40 31Q40 45 24 45Q8 45 8 31Q8 19 19.500 15Z', '#dfe9f5') +
        flat('M10 28Q17 24.500 24 28T38 28Q40.500 43.200 24 43.200Q7.500 43.200 10 28Z', colour) + line('M13.500 25Q15 20.500 19 18.500', '#ffffff', 2.500) +
        symbol(mark, 24, 34.500, 0.950, light);
    const great = (colour, light, mark) =>
        CORK + shape('M19 8H29V14L43 35Q46 45 37 45H11Q2 45 5 35L19 14Z', '#dfe9f5') +
        flat('M12.500 26.500Q18 23.500 24 26.500T35.500 26.500L41.300 35.500Q43.500 43.200 37 43.200H11Q4.500 43.200 6.700 35.500Z', colour) +
        shape('M17 9H31V14H17Z', BRASS) + symbol(mark, 24, 34.500, 1.100, light);
    /** A round bottle for throwing, tied with a cord. */
    const flask = (colour, shade, mark) =>
        CORK + shape('M19 8H29V16H19Z', '#dfe9f5') + `<circle cx="24" cy="29.500" r="15.500" fill="#dfe9f5"/>` +
        flat('M10.500 26Q17 22.500 24 26T37.500 26Q40 43.700 24 43.700Q8 43.700 10.500 26Z', colour) + flat('M12 35Q18 41 24 40.500T36 35Q33 43.700 24 43.700Q15 43.700 12 35Z', shade) +
        line('M18.500 14H29.500', '#b97d47', 4) + line('M13 23Q15 18.500 19 17.500', '#ffffff', 2.500) + mark;
    const SKULL = flat('M24 25.500Q32 25.500 32 32Q32 35.500 29 36.500V40H19V36.500Q16 35.500 16 32Q16 25.500 24 25.500Z', '#f6e9ff') + flat('M18.500 32A2.300 2.300 0 1 0 23.100 32A2.300 2.300 0 1 0 18.500 32ZM24.900 32A2.300 2.300 0 1 0 29.500 32A2.300 2.300 0 1 0 24.900 32Z', '#4a1f63');
    const FLAKE = line('M24 25V40M17.500 28.800L30.500 36.300M30.500 28.800L17.500 36.300', '#ffffff', 2.800);
    const POTION = {
        health: ['#7cc04b', '#f4ffe0', 'heart'], attack: ['#d8434b', '#ffe3dc', 'sword'], defense: ['#3f86c9', '#e2f3ff', 'shield'],
        speed: ['#e3b92e', '#4a3205', 'bolt'], restoration: ['#258a68', '#d8fff0', 'plus']
    };

    /* ---------- Food, tools and rings ---------- */

    const fish = (scale, body, fin, belly, marks = '') => `<g transform="translate(24 24) scale(${scale}) translate(-24 -24)">` +
        shape('M33 24L45 13Q42 24 45 35Z', fin) + shape('M16 14Q24 4 31 14ZM19 34L24 41L28 33Z', fin) +
        shape('M3 25Q12 11 24 12Q33 13 38 24Q33 36 23 36Q11 36 3 25Z', body) + flat('M5 26Q14 32 23 31Q31 30 36 25Q32 34.700 23 34.700Q12 34.700 5 26Z', belly) +
        line('M16 17Q20 24 16 31', '#140f1c', 2) + marks + dot(11, 22, 2, '#140f1c') + '</g>';
    /** Browned, with marks from the fire and a little steam. */
    const cookedFish = (scale, body, fin, belly) => fish(scale, body, fin, belly, line('M21 17L24 30M26 16.500L29 29M31 18L33 26', '#5a2d14', 2.400)) +
        [[17, 9], [27, 8]].map(([x, y]) => line(`M${x} ${y}q-3-2.500 0-4t0-4`, '#f4ecd8', 1.800)).join('');

    const ring = (band, gem, mark) =>
        `<circle cx="24" cy="31" r="12" fill="none" stroke-width="8.500"/><circle cx="24" cy="31" r="12" fill="none" stroke="${band}" stroke-width="4.500"/>` +
        shape('M14 11L19 3H29L34 11L30 21H18Z', gem) + symbol(mark, 24, 12, 0.850, '#ffffff');
    const SILVER = '#c9d2df';

    const drawings = {
        bread: shape('M4 27Q3 14 15 12Q34 8 42 18Q48 27 40 35Q24 40 9 37Q4 34 4 27Z', '#d9963f') + flat('M6 30Q22 36 43 28Q42 32 39.300 33.800Q24 38.500 9.500 35.800Q6.500 34 6 30Z', '#b06f2a') +
            line('M14 16L18 23M23 13.500L27 21M32 13L35.500 20', '#fbe0a8', 3.500),
        cooked_meat: shape('M29 29L38 36Q43 34 44 38Q44 41 41 41Q41 45 37 44Q34 43 35 39L26 33Z', '#f1e6cf') +
            shape('M6 20Q5 6 20 5Q35 6 36 20Q36 33 26 35Q9 37 6 20Z', '#a9532c') + flat('M9 25Q20 31 34.500 18Q35 31 25.800 33.700Q13 35 9 25Z', '#803a1d') + line('M12 16Q14 11 20 10', '#e39a62', 3),
        small_fish: fish(0.8, '#a9bccb', '#7f95a8', '#e3ecf2'),
        medium_fish: fish(0.95, '#4c9ed0', '#2f6f9e', '#bfe3f5'),
        large_fish: fish(1.06, '#eab13c', '#cf6a2c', '#fbe7ad'),
        cooked_small_fish: cookedFish(0.8, '#b58a5c', '#7d5734', '#dcb987'),
        cooked_medium_fish: cookedFish(0.95, '#a9602d', '#703a1b', '#d99a5c'),
        cooked_large_fish: cookedFish(1.06, '#cf7a2b', '#8f4317', '#f0b566'),
        fishing_rod: line('M8 43Q20 20 37 6', '#140f1c', 7) + line('M8 43Q20 20 37 6', '#b97d47', 3) + line('M37 6Q43 16 40 27', '#dfe9f5', 1.800) +
            shape('M37 27H43V32H37Z', '#d8434b') + line('M40 32V38Q40 43 36 42Q33.500 41 34 38', '#c9d2df', 2.500) + dot(17, 29, 5, BRASS) + dot(17, 29, 1.200, '#140f1c'),
        blacksmith_hammer: tilt(shape('M20.500 16H27.500V46H20.500Z', '#b97d47') + shape('M20.500 36H27.500V46H20.500Z', GRIP) +
            shape('M8 5H29L42 10V14L29 19H8Z', '#8790a0') + flat('M9.200 13H39L28.700 17.800H9.200Z', '#626b7b') + shape('M18.500 4H29.500V20H18.500Z', BRASS), 0.95),
        thief_tools: `<circle cx="24" cy="12" r="8" fill="none" stroke-width="7.500"/><circle cx="24" cy="12" r="8" fill="none" stroke="${BRASS}" stroke-width="3"/>` +
            `<g transform="rotate(32 24 18)">${shape('M21.500 18H26.500V46H19Q18 41 21.500 40Z', '#c9d2df')}</g>` +
            `<g transform="rotate(-32 24 18)">${shape('M21.500 18H26.500V46H21.500V43H17V39H21.500V36H18V32H21.500Z', BRASS)}</g>` +
            shape('M21.500 18H26.500V37L30 41L26 46L21.500 41Z', '#8790a0'),
        frying_pan: line('M29 21L44 8', '#140f1c', 9.500) + line('M29 21L44 8', '#8790a0', 4.500) + line('M36 15L44 8', GRIP, 4.500) +
            shape('M2 26Q3 42 12 43H26Q35 42 36 26Z', '#8790a0') + flat('M4 33Q19 43 34 33Q32 41.700 26 41.700H12Q6 41.700 4 33Z', '#626b7b') +
            `<ellipse cx="19" cy="26" rx="17" ry="9" fill="#b0b8c6"/><ellipse cx="19" cy="26.500" rx="13" ry="6" fill="#3a4150" stroke="none"/>` + line('M10 25.500Q13 22.500 18 22.300', '#626b7b', 2),
        ring_of_strength: ring(SILVER, '#d8434b', 'sword'),
        ring_of_vitality: ring(SILVER, '#4fa65a', 'heart'),
        ring_of_protection: ring(SILVER, '#3f86c9', 'shield'),
        ring_of_swiftness: ring(SILVER, '#d9a520', 'bolt'),
        ring_of_might: ring(BRASS, '#b3262f', 'star'),
        ring_of_fortitude: ring(BRASS, '#2a63a8', 'plus'),
        ring_of_warding: ring(BRASS, '#2f8a72', 'shield'),
        ring_of_ferocity: ring(BRASS, '#a3408f', 'heart')
    };

    drawings.poison_flask = flask('#9a55c4', '#7a3aa3', SKULL);
    drawings.fire_flask = flask('#ef7a2d', '#c94f1c', flat('M24 23Q32 28 31 35Q30 41.500 24 41.500Q17 41.500 17 35Q17 31 20.500 29Q20.500 32 22.500 32.500Q21.500 27 24 23Z', '#ffe27a') + flat('M24.500 32Q27.500 35 27 37.500Q26.500 40 24 40Q21.500 40 21.500 37.500Q21.500 35 24.500 32Z', '#ffffff'));
    drawings.stoneskin_potion = small('#8d97a3', '#eef2f7', 'rock');
    drawings.elixir_of_insight = CORK + shape('M19 8H29V15H19Z', '#dfe9f5') + shape('M24 12L41 27L32 45H16L7 27Z', '#dfe9f5') +
        flat('M11 27H37L30.500 42.500H17.500Z', '#f0b429') + flat('M30 27H37L30.500 42.500H24Z', '#cf8a1d') + line('M13.500 24L20 18', '#ffffff', 2.500) + symbol('star', 24, 33.500, 0.950, '#fff6cf');
    drawings.frost_flask = flask('#5fbfe6', '#3c94c2', FLAKE);
    for (const [name, look] of Object.entries(POTION)) {
        drawings[`${name}_potion`] = small(...look);
        drawings[`greater_${name}_potion`] = great(...look);
    }
    for (const material of ['wooden', 'iron', 'steel']) {
        const m = MATERIAL[material];
        Object.assign(drawings, {
            [`${material}_dagger`]: dagger(m), [`${material}_sword`]: sword(m), [`${material}_spear`]: spear(m), [`${material}_hammer`]: hammer(m), [`${material}_shield`]: shields[material](m)
        });
    }
    for (const material of ['leather', 'iron', 'steel']) {
        const m = MATERIAL[material];
        Object.assign(drawings, { [`${material}_helm`]: helms[material](m), [`${material}_armor`]: bodies[material](m), [`${material}_legs`]: legs[material](m) });
    }

    return Object.fromEntries(Object.entries(drawings).map(([id, body]) => [id, svg(body)]));
})();

/** Small badges added on top of an item once a workshop has improved it. */
window.spriteEffects = (() => {
    const { dot, symbol } = IconPen;
    const badge = (x, y, colour, mark, ink = '#ffffff') =>
        `<g stroke="#140f1c" stroke-width="2">${dot(x, y, 7, colour)}${symbol(mark, x, y, 0.600, ink)}</g>`;
    return {
        sharpened: badge(8, 8, '#d8434b', 'sword'),
        honed: badge(8, 23, '#f0c93a', 'bolt', '#140f1c'),
        reinforced: badge(8, 8, '#3f86c9', 'shield'),
        fortified: badge(8, 23, '#4fa65a', 'heart'),
        forged: badge(40, 40, '#e07a2f', 'star')
    };
})();
