/**
 * Pictures for events, relics, talents and stats, in the same style as the items in data/items/sprites.js.
 * To add one, add an entry using the id from data/events_data.js or data/relics.js.
 * Anything without a drawing falls back to the emoji in its data file.
 */
const Icons = (() => {
    const { svg, shape, flat, line, dot, tilt, symbol } = IconPen;
    const RED = '#d8434b', BRASS = '#e8b24a', BONE = '#f1e6cf', WOOD = '#b97d47', GRIP = '#6b4430';
    const IRON = '#8790a0', IRON_DARK = '#626b7b', STEEL = '#cfe3ee', STEEL_DARK = '#8fb0c6', INK = '#140f1c';

    const fire = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">` +
        shape('M0 0Q-13-1-12-13Q-11-20-5-25Q-5-19-1-18Q-2-28 5-34Q5-26 10-20Q14-14 12-8Q9 0 0 0Z', '#ef7a2d') +
        flat('M0-2Q-7-3-6-10Q-5-13-2-15Q-1-11 2-11Q2-16 4-18Q8-12 7-7Q5-2 0-2Z', '#ffd65a') + '</g>';
    const coin = (x, y, r, mark = '') => dot(x, y, r, BRASS) + `<circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="#f7d27a" stroke="#b97f22" stroke-width="1.500"/>` + mark;
    const uprightSword = shape('M20 32V7L24 0L28 7V32Z', STEEL) + flat('M24 2.500L26.800 7.500V31H24Z', STEEL_DARK) +
        shape('M14 31H34V36H14Z', BRASS) + shape('M21.500 36H26.500V44H21.500Z', GRIP) + dot(24, 45.500, 3, BRASS);
    const mirror = (body) => `<g transform="translate(48 0) scale(-1 1)">${body}</g>`;
    const bigHeart = 'M24 44C-4 24 3 5 14 5Q22 5 24 13Q26 5 34 5C45 5 52 24 24 44Z';
    const buckler = (colour) => dot(24, 24, 20, colour) + `<circle cx="24" cy="24" r="14" fill="none" stroke="${INK}" stroke-width="2"/>` + dot(24, 24, 6, BRASS);
    const fishShape = (body, fin) => shape('M33 24L45 14Q42 24 45 34Z', fin) + shape('M17 15Q24 7 31 15Z', fin) +
        shape('M3 25Q12 12 24 13Q33 14 38 24Q33 35 23 35Q11 35 3 25Z', body) + line('M16 18Q20 24 16 30', INK, 2) + dot(11, 22, 2, INK);

    const events = {
        rest: shape('M3 41L20 8L37 41Z', '#4f8f6b') + shape('M20 8L37 41H45L26 8Z', '#35694d') + shape('M20 19L12 41H28Z', '#211a30') + line('M17 3L20 8L25 3', WOOD, 2.500) + fire(36, 45, 0.550),
        shop: shape('M7 18H41V43H7Z', WOOD) + shape('M12 24H28V34H12Z', '#211a30') + shape('M31 24H38V43H31Z', GRIP) + dot(17, 31, 3, RED) + dot(23.500, 31, 3, '#6fbf73') +
            shape('M7 5H41L46 18Q42 24 37.500 19Q33 24 28.500 19Q24 24 19.500 19Q15 24 10.500 19Q6 24 2 18Z', RED) + flat('M15.300 6.300H22L21 18Q17 21.500 12 18ZM28.500 6.300H35.200L38 18Q33 21.500 29.500 18Z', BONE),
        alchemist: line('M27 14Q40 10 41 26', INK, 8) + line('M27 14Q40 10 41 26', '#dfe9f5', 3.500) + shape('M36 26H46V40Q41 45 36 40Z', '#a3408f') +
            shape('M14 6H24V16Q35 21 35 32Q34 43 19 43Q4 43 3 32Q3 21 14 16Z', '#dfe9f5') + flat('M5 30Q12 26 19 30T33 30Q33.500 41.500 19 41.500Q4.500 41.500 5 30Z', '#6fbf73') +
            shape('M12 4H26V9H12Z', WOOD) + dot(14, 35, 2.200, '#d9ffd6') + dot(23, 37, 1.500, '#d9ffd6') + dot(20, 23, 1.500, '#6fbf73'),
        treasure_room: shape('M4 21Q4 7 16 7H32Q44 7 44 21Z', '#a5623a') + shape('M4 21H44V42H4Z', WOOD) + flat('M5.300 34H42.700V40.700H5.300Z', '#8f5f35') +
            shape('M10 8.500L15 7V42H10ZM33 7L38 8.500V42H33ZM4 19H44V24H4Z', BRASS) + shape('M19 17H29V29H19Z', '#f7d27a') + line('M24 21V25', INK, 3),
        locked_chest: shape('M4 21Q4 7 16 7H32Q44 7 44 21Z', IRON) + shape('M4 21H44V42H4Z', IRON_DARK) + flat('M5.300 34H42.700V40.700H5.300Z', '#4d5565') +
            shape('M10 8.500L15 7V42H10ZM33 7L38 8.500V42H33ZM4 19H44V24H4Z', STEEL) + line('M19 25V20Q19 14 24 14T29 20V25', INK, 7) + line('M19 25V20Q19 14 24 14T29 20V25', BONE, 3) +
            shape('M15.500 24H32.500V38H15.500Z', BRASS) + dot(24, 30, 2, INK) + line('M24 30V34', INK, 3),
        forge: shape('M4 21H13V18H42V24Q33 25 31 31V35H36V43H12V35H18V31Q16 28 13 28Q5 28 4 21Z', IRON) + flat('M14.300 19.300H40.700V21.500H14.300Z', '#b0b8c6') + flat('M13.300 38H34.700V41.700H13.300Z', IRON_DARK) +
            `<g transform="rotate(-24 32 9)">${shape('M22 7H46V11H22Z', WOOD) + shape('M18 1H27V17H18Z', STEEL)}</g>` + line('M10 14L7 11M15 10V6M6 17H3', '#ffd65a', 2.500),
        weapon_station: shape('M8 45L16 27H26L34 45Z', WOOD) + dot(21, 28, 15, '#a39bb0') + `<circle cx="21" cy="28" r="9.500" fill="#8b829b" stroke="none"/>` + dot(21, 28, 3.500, BRASS) +
            `<g transform="translate(27 9) rotate(78) scale(.82) translate(-24 -24)">${uprightSword}</g>` + line('M41 19L46 21M39 25L43 29', '#ffd65a', 2.500),
        armour_station: shape('M21 34H27V41H37V46H11V41H21Z', WOOD) + shape('M21.500 6H26.500V18H21.500Z', WOOD) + dot(24, 5, 4, WOOD) +
            shape('M15 9Q24 19 33 9L36 10V21Q38 29 34 37Q24 41 14 37Q10 29 12 21V10Z', STEEL) + flat('M24 15.200Q29 14.500 33.400 10.600L34.700 11V21.300Q36.500 29 33 36Q29 38 24 38.300Z', STEEL_DARK) +
            line('M24 16V31', INK, 2) + shape('M13 30Q24 34 35 30Q35.500 34 34 37Q24 41 14 37Q12.500 34 13 30Z', BRASS) +
            shape('M16 8L14 21Q8 24 3 20Q2 10 9 7Q13 6 16 8Z', STEEL) + shape('M32 8L34 21Q40 24 45 20Q46 10 39 7Q35 6 32 8Z', STEEL_DARK) +
            `<g transform="translate(37 33) rotate(35) scale(.58) translate(-24 -24)">${shape('M21 16H27V46H21Z', WOOD) + shape('M9 4H39V18H9Z', IRON)}</g>`,
        fishing: line('M5 44Q14 20 34 4', INK, 6.500) + line('M5 44Q14 20 34 4', WOOD, 3) + line('M34 4Q40 8 38 17', '#dfe9f5', 1.800) +
            `<g transform="translate(35 30) rotate(78) scale(.62) translate(-24 -24)">${fishShape('#4c9ed0', '#2f6f9e')}</g>` + dot(12, 31, 4, BRASS),
        relic_room: flat('M24 0L28 12L42 6L34 18L48 22L34 27L40 38H8L14 27L0 22L14 18L6 6L20 12Z', '#5a4a7d') + shape('M14 14L19 7H29L34 14L24 32Z', '#a86be0') + flat('M24 8.300H28.300L32.500 14H24Z', '#d9b3ff') +
            line('M14 14H34M20 14L24 31L28 14', INK, 1.800) + shape('M10 36H38V41H42V46H6V41H10Z', '#8b829b'),
        ancient_shrine: shape('M8 45V16Q9 3 24 3Q39 3 40 16V45Z', '#8b829b') + flat('M25 4.300Q37.700 4.500 38.700 16V43.700H29Z', '#6d6480') + shape('M10 14H38V20H28L27 31H21L20 20H10Z', '#a39bb0') +
            line('M13 24H18M30 24H35', '#7ce0f0', 4) + line('M17 37H31', INK, 3) + shape('M4 41H44V46H4Z', '#6d6480') + line('M10 41Q13 35 11 31', '#6fbf73', 3),
        weapon_merchant: tilt(uprightSword, 1.100) + mirror(tilt(uprightSword, 1.100)) + coin(24, 36, 9, symbol('star', 24, 36, 0.600, '#8a5a12')),

        // Not events: these are used inside screens and in the debug menu.
        campfire: line('M9 43L39 36M9 36L39 43', INK, 8) + line('M9 43L39 36M9 36L39 43', WOOD, 4) + fire(24, 38, 1),
        flame: fire(24, 44, 1.200),
        warm_hands: fire(24, 43, 1.100) + [-1, 1].map(side => `<g transform="translate(${24 - side * 18.5} 36) scale(${side * 0.9} .9) rotate(4)">` +
            shape('M-6 0Q-8-8-6-14L-3-22Q0-26 3-22L3-12Q8-16 10-12Q11-8 5 0Z', '#e7b58f') + line('M-2-13L-.5-19', '#b98362', 1.800) + shape('M-7-1H7L6 10H-8Z', '#3f7d78') + '</g>').join(''),
        cook: fire(24, 45, 1) + line('M3 30L46 8', INK, 6) + line('M3 30L46 8', WOOD, 2.800) + '<g transform="translate(25 18) rotate(-27)">' +
            shape('M9 0L18-7Q16 0 18 7Z', '#8f4317') + shape('M-15 0Q-8-10 1-9Q9-7 12 0Q9 7 1 9Q-8 10-15 0Z', '#cf7a2b') + line('M-2-5L0 5M4-5L6 4', '#5a2d14', 2) + dot(-9, -2, 1.200, INK) + '</g>',
        rod: line('M5 45Q16 18 44 6', INK, 6.5) + line('M5 45Q16 18 44 6', WOOD, 3) + dot(12, 31, 4, BRASS),
        choices: shape('M21 12H27V46H21Z', GRIP) + shape('M8 6H36L43 12.500L36 19H8Z', WOOD) + shape('M40 22H14L7 28.500L14 35H40Z', '#d9a066'),
        area: shape('M5 45V20Q6 4 24 4Q42 4 43 20V45Z', '#8b829b') + shape('M12 45V22Q13 11 24 11Q35 11 36 22V45Z', '#211a30') + line('M24 40V22M18 28L24 21L30 28', BRASS, 3.500),
        loot: shape('M18 13L13 5Q24 1 35 5L30 13Q44 24 42 36Q41 45 24 45Q7 45 6 36Q4 24 18 13Z', WOOD) + flat('M29 14Q42 25 40.500 36Q39.500 43.700 26 43.700Q35 32 29 14Z', '#8f5f35') + line('M17 14H31', BRASS, 4) + coin(24, 30, 7),
        defeat: shape('M6 22Q6 4 24 4Q42 4 42 22Q42 31 35 34V43H13V34Q6 31 6 22Z', BONE) + shape('M11 23Q15 16 21 20Q22 29 16 30Q11 30 11 23ZM37 23Q33 16 27 20Q26 29 32 30Q37 30 37 23Z', INK) + line('M24 30V34M19 37V43M24 37V43M29 37V43', INK, 2.500),
        victory: shape('M5 38L3 13L15 23L24 7L33 23L45 13L43 38Z', BRASS) + shape('M5 36H43V43H5Z', '#c98a28') + dot(24, 30, 4, RED) + dot(13, 31, 2.500, '#7cc7d9') + dot(35, 31, 2.500, '#7cc7d9')
    };

    const relics = {
        relic_sword_atk: shape('M4 34L30 20L44 26L42 36L17 46L5 41Z', '#8b829b') + flat('M6 35L30 22L41.500 26.700L17 38Z', '#b8b0c6') +
            `<g transform="translate(22 19) rotate(70) scale(.85) translate(-24 -24)">${uprightSword}</g>` + line('M40 8L43 5M44 14H47M34 6V2', '#ffd65a', 2.500),
        relic_hammer_atk: tilt(shape('M20.500 16H27.500V48H20.500Z', GRIP) + shape('M6 3H42V20H6Z', WOOD) + flat('M7.200 14H40.800V18.800H7.200Z', '#8f5f35') + shape('M10 3H15V20H10ZM33 3H38V20H33Z', IRON), 0.930),
        relic_dagger_atk: tilt(shape('M19 31V8L24 0L31 5L28 9L32 13L28 17L32 21L28 25L30 31Z', STEEL) + flat('M20.300 30V9L23 5V30Z', STEEL_DARK) + shape('M14 30H34V35H14Z', RED) + shape('M21 35H27V45H21Z', GRIP), 1.150),
        relic_sword_speed: shape('M21 26Q8 28 2 14Q10 17 13 14Q8 11 7 5Q19 6 22 17ZM27 26Q40 28 46 14Q38 17 35 14Q40 11 41 5Q29 6 26 17Z', '#ffffff') + shape('M20 2H28V22H20Z', STEEL) + shape('M12 21H36V27H12Z', BRASS) + shape('M20.500 27H27.500V40H20.500Z', '#3f86c9') + line('M21 32L27 30M21 37L27 35', BONE, 1.500) + dot(24, 42, 4, BRASS),
        relic_hammer_speed: line('M24 6V42', INK, 8) + line('M24 6V42', BRASS, 4) + line('M7 13L41 13', INK, 7) + line('M7 13L41 13', BRASS, 3) + line('M8 14L3 28M8 14L14 28M40 14L34 28M40 14L45 28', '#c9d2df', 1.800) +
            shape('M1 28H16Q14 36 8.500 36Q3 36 1 28ZM32 28H47Q45 36 39.500 36Q34 36 32 28Z', IRON) + shape('M14 41H34V46H14Z', GRIP) + dot(24, 6, 4, RED),
        relic_dagger_speed: tilt(shape('M17 20H31L28 44L24 48L20 44Z', '#8f2f45') + shape('M16 18H32V24H16Z', BRASS) + shape('M19 42H29L24 49Z', BRASS) + shape('M13 13H35V18H13Z', IRON) + shape('M21 3H27V13H21Z', GRIP) + dot(24, 2, 3, IRON), 1.050) + line('M3 12H13M2 19H9M6 5H18', '#7cc7d9', 2.500),
        relic_spear_atk: tilt(shape('M21 30H27V49H21Z', GRIP) + shape('M24-3L36 16L33 29L28 22V32H20V22L15 29L12 16Z', STEEL) + flat('M24 0L34 16.500L32.200 25L26.800 18V30.800H24Z', STEEL_DARK) + shape('M19 31H29V36H19Z', RED), 1.050),
        relic_spear_speed: tilt(shape('M21.500 12H26.500V50H21.500Z', GRIP) + shape('M24-3L30 7L27 13H21L18 7Z', STEEL) + shape('M21 25Q9 25 7 41Q17 42 21 35ZM27 25Q39 25 41 41Q31 42 27 35Z', '#ffffff') + line('M20 28Q13 32 10 38M28 28Q35 32 38 38', '#8fb0c6', 1.800) + shape('M19 17H29V24H19Z', BRASS), 1.050),
        relic_no_platebody_atk: shape('M9 19Q8 10 14 10Q16 6 21 8Q25 4 29 8Q34 6 36 11Q42 12 41 22Q42 32 35 35V45H15V35Q9 30 9 19Z', '#e7b58f') + line('M17 11V19M24 9V19M31 10V19', INK, 2) + shape('M9 20L41 18V25L10 28Z', BONE) + shape('M14 33L36 31V37L14 40Z', BONE) + shape('M14 40L36 37V45H14Z', RED),
        relic_gold_per_kill: coin(24, 24, 20) + shape('M13 26H35Q34 36 24 36Q14 36 13 26Z', INK) + flat('M15 27.500H33L31 31L28 28L24 32L20 28L17 31Z', '#ffffff') + line('M13 16L20 19M35 16L28 19', INK, 3) + dot(17.500, 21, 1.500, INK) + dot(30.500, 21, 1.500, INK),
        relic_heal_every_3_attacks: line('M6 3Q10 18 24 18Q38 18 42 3', '#c9d2df', 2.500) + shape('M15 16H33V22H15Z', BRASS) + shape('M16 22H23Q24 34 17 41Q15 32 16 22ZM32 22H25Q24 34 31 41Q33 32 32 22Z', '#ffffff') + shape('M36 33Q42 40 40 43Q36 48 32 43Q31 40 36 33Z', RED),
        relic_execute: tilt(shape('M21 2H27V48H21Z', WOOD) + shape('M27 5Q38 6 45 0Q48 14 45 29Q38 22 27 23Z', IRON) + flat('M40 4.500L44 2Q46.500 14 44 26.500L40 23.500Q42 14 40 4.500Z', '#e6eef5') + shape('M21 8L13 12V16L21 20Z', IRON) + shape('M20 34H28V39H20Z', RED), 0.930),
        relic_revive: shape('M7 45Q8 18 33 3Q46 12 39 28Q32 41 14 39Z', '#ef7a2d') + flat('M14 37Q18 20 34 8Q41 14 36 26Q30 38 16 37Z', '#ffd65a') + line('M5 46Q16 26 32 10', '#8f2f45', 2.500) + line('M20 26L31 27M25 19L35 20M16 32L25 34', '#d8434b', 2),
        relic_double_damage_every_5: shape('M10 40H38L42 46H6Z', IRON) + dot(24, 23, 19, '#4a3c8c') + `<circle cx="24" cy="23" r="13" fill="#7b63d8" stroke="none"/>` + `<path transform="translate(24 23) scale(1.700)" d="${IconPen.symbols.bolt}" fill="#ffd65a" stroke-width="1.200"/>`,
        relic_reflect_damage: shape('M9 12L2 5L15 6ZM6 25L0 21L9 17ZM9 37L2 41L8 30ZM39 12L46 5L33 6ZM42 25L48 21L39 17ZM39 37L46 41L40 30ZM24 0L20 9H28Z', STEEL) + shape('M8 9Q24 3 40 9L37 41Q24 46 11 41Z', '#a5623a') + shape('M8 9Q24 3 40 9L39.500 15Q24 9 8.500 15ZM10.500 35Q24 40 37.500 35L37 41Q24 46 11 41Z', IRON) + shape('M24 16L29 25L24 34L19 25Z', STEEL),
        relic_fish_heal_bonus: fishShape('#6fbf73', '#3f8a56') + `<path transform="translate(25 25) scale(.8)" d="${IconPen.symbols.heart}" fill="${RED}" stroke-width="2.500"/>`,
        relic_strong_brew: shape('M18 4H30V9H28V18L41 38Q43 45 35 45H13Q5 45 7 38L20 18V9H18Z', '#dcebf0') + flat('M16 27H32L39 38.500Q40 43 35 43H13Q8 43 9 38.500Z', RED) + shape('M24 24L33 33H27.500V40H20.500V33H15Z', '#ffd65a'),
        relic_shield_def: buckler('#a5623a') + dot(24, 7, 2, STEEL) + dot(24, 41, 2, STEEL) + dot(7, 24, 2, STEEL) + dot(41, 24, 2, STEEL),
        relic_matching_armor_def: `<g transform="translate(4.500 0) scale(.8)">${shape('M15 5L19.500 8Q24 12 28.500 8L33 5L44 12L41 24L36 22V38H12V22L7 24L4 12Z', '#3f86c9') + symbol('star', 24, 22, 0.900, BRASS)}</g>` + shape('M14 31H34L36 46H27L24 38L21 46H12Z', '#2f679e') + line('M14 32H34', BRASS, 3),
        relic_no_helm_speed: line('M4 20Q5 10 12 10M44 20Q43 10 36 10M20 24Q24 20 28 24', INK, 6) + line('M4 20Q5 10 12 10M44 20Q43 10 36 10M20 24Q24 20 28 24', BRASS, 2.500) + dot(12.500, 26, 9.500, BRASS) + dot(35.500, 26, 9.500, BRASS) + dot(12.500, 26, 6.500, '#a9e3f0') + dot(35.500, 26, 6.500, '#a9e3f0') + line('M9.500 26L13 22.500M32.500 26L36 22.500', '#ffffff', 2),
        relic_fishing_bonus: line('M27 13V31Q27 41 18 41Q9 41 9 31V27', INK, 9) + line('M27 13V31Q27 41 18 41Q9 41 9 31V27', BRASS, 4.500) + shape('M9 20L16 30H4Z', BRASS) + `<circle cx="27" cy="8" r="4.500" fill="none" stroke-width="7"/><circle cx="27" cy="8" r="4.500" fill="none" stroke="${BRASS}" stroke-width="3"/>` + symbol('star', 38, 28, 0.900, '#ffd65a'),
        relic_shop_discount: shape('M5 22L23 4H42V23L24 43Z', '#4fa65a') + dot(35.500, 11, 3, INK) + line('M18 30L29 19', BONE, 3) + dot(19, 21.500, 2.800, BONE) + dot(28, 28, 2.800, BONE),
        relic_heal_on_kill: shape('M8 8H40Q41 28 27 30V38H34V44H14V38H21V30Q7 28 8 8Z', BRASS) + flat('M27 28.500Q39 26 38.700 10H33Q34 23 24 28.700Z', '#c98a28') + shape('M8 8Q24 14 40 8Q24 2 8 8Z', '#7ce0f0') + symbol('heart', 23, 19, 0.750, RED) + line('M17 4Q14 1 18-1M27 4Q31 1 27-1', '#7ce0f0', 2),
        relic_boss_atk: shape('M8 18Q1 12 4 2Q9 11 17 11ZM40 18Q47 12 44 2Q39 11 31 11Z', BONE) + shape('M8 13Q24 5 40 13Q43 34 24 46Q5 34 8 13Z', RED) + flat('M24 9.500Q32 9.500 39 14Q41 33 24 44.300Z', '#a92d38') + shape('M12 19L22 24Q17 29 13 26ZM36 19L26 24Q31 29 35 26Z', '#ffd65a') + shape('M15 33Q24 30 33 33L30 38L27 35L24 38L21 35L18 38Z', BONE),
        relic_low_health_atk: shape(bigHeart, RED) + flat('M24 42.300Q30 28 26 12Q28 6.300 34 6.300C43.500 6.300 49.500 24 24 42.300Z', '#a92d38') + line('M26 9L20 18L28 23L20 32L25 40', INK, 3),
        relic_slow_enemies: shape('M24 2L34 14L31 44H17L14 14Z', '#a9e3f0') + flat('M24 5L32.500 14.500L30 42.700H24Z', '#7cc7d9') + shape('M10 22L15 29L14 44H6L4 30ZM38 22L33 29L34 44H42L44 30Z', '#cdf1f8') + line('M20 14L21 34', '#ffffff', 2.500),
        relic_rest_bonus: shape('M6 14Q4 7 11 9Q24 13 37 9Q44 7 42 14Q38 25 42 36Q44 43 37 41Q24 37 11 41Q4 43 6 36Q10 25 6 14Z', '#a9b8e8') + flat('M8 35Q24 30 40 35Q42 41 37 39.500Q24 35.500 11 39.500Q6 41 8 35Z', '#8391c9') + line('M14 16H21L14 24H21M26 20H34L26 29H34', '#ffffff', 2.500),
        relic_kill_speed: `<g transform="translate(4 -3)">${tilt(uprightSword, 1.050)}</g>` + line('M3 14H15M2 22H11M6 6H21', '#7cc7d9', 3),
        relic_no_zero_atk: dot(24, 24, 20, BONE) + `<circle cx="24" cy="24" r="14.500" fill="${RED}" stroke="none"/><circle cx="24" cy="24" r="9" fill="${BONE}" stroke="none"/><circle cx="24" cy="24" r="4" fill="${RED}" stroke="none"/>` + line('M24 24L39 9', INK, 5) + line('M24 24L39 9', WOOD, 2.200) + shape('M37 11V5L42 1V6H47L43 11Z', '#7cc7d9'),
        relic_no_zero_def: shape('M10 4H22V28L28 33V42H6V32Q10 24 10 4Z', '#a5623a') + shape('M26 4H38Q38 24 42 32V42H24V33L26 28Z', '#8f5230') + shape('M9 4H23V11H9ZM25 4H39V11H25Z', IRON) + shape('M3 40H45V46H3Z', '#8b829b'),
        relic_boss_gold_bonus: shape('M1 44Q8 23 24 21Q40 23 47 44Z', BRASS) + flat('M20 42.700Q40 37 36 27Q43 33 45 42.700Z', '#c98a28') + coin(14, 34, 5) + coin(31, 32, 5) + coin(23, 39, 5) + shape('M15 20L13 9L19 14L24 6L29 14L35 9L33 20Z', '#f7d27a') + dot(24, 16, 2, RED),
        relic_boss_heal_full: shape('M19 2H29V9H19Z', WOOD) + `<g transform="translate(0 6) scale(1 .9)">${shape(bigHeart, '#f07ba0') + flat('M8 22Q16 18 24 22T40 22Q36 32 24 42Q12 32 8 22Z', RED)}</g>` + shape('M17 8H31V13H17Z', BRASS) + line('M10 17Q11 14 14 13.500', '#ffffff', 3),
        relic_boss_xp_bonus: shape('M10 7H38V41H10Z', BONE) + shape('M6 3H42V10H6ZM6 38H42V45H6Z', '#d9b27c') + symbol('star', 24, 19, 0.950, '#a86be0') + line('M16 29H32M18 34H30', '#8f6f4a', 2)
    };

    const talents = {
        opening_strike: flat('M35 0L37 8L45 5L41 12L48 15L40 18L42 26L35 21L30 27L29 18L21 17L28 12L24 5L32 8Z', '#ffd65a') + tilt(uprightSword, 1.05),
        double_strike: `<g transform="translate(-5 3) scale(.9)">${tilt(uprightSword, 1)}</g><g transform="translate(9 3) scale(.9)">${tilt(uprightSword, 1)}</g>`,
        shield_up: shape('M7 6Q24 0 41 6Q43 32 24 46Q5 32 7 6Z', STEEL) + flat('M24 4Q33 4 39 7.500Q40 30 24 43.500Z', STEEL_DARK) + shape('M21 10H27V20H36V26H27V37H21V26H12V20H21Z', BRASS),
        thick_skin: shape('M30 12L33 4L39 12Z', '#9aa7b5') + shape('M46 10Q34 7 27 15L21 23Q15 25 11 30Q5 34 7 40Q10 45 20 43Q29 43 33 40Q38 45 46 45Z', '#9aa7b5') + flat('M44.500 32Q38 33 33 38Q38 43 44.500 43.500Z', '#748394') + shape('M8 33Q2 24 3 11Q9 20 17 25.500Z', BONE) + shape('M17 25Q15 20 17 15Q20 19 22 22Z', BONE) + dot(28, 25, 2, INK) + line('M36 16Q33 24 37 31M13 38H19', '#5f6d7d', 2.500),
        hearty_food: `<ellipse cx="24" cy="38" rx="22" ry="7" fill="${BONE}"/>` + shape('M33 21L42 11Q40 5 45 6Q49 9 44 13L36 25Z', BONE) + shape('M5 32Q3 14 20 12Q36 11 38 25Q37 37 21 37Q8 38 5 32Z', '#a5623a') + flat('M9 26Q10 17 19 15.500Q15 20 13 27Z', '#d98a55') + line('M14 6Q11 3 14 0M23 6Q20 3 23 0', BONE, 2),
        fast_food: `<g transform="rotate(-18 24 24)">${shape('M8 3V17Q8 21 13 22V45H18V22Q23 21 23 17V3H19V15H17.500V3H13.500V15H12V3Z', STEEL)}</g><g transform="rotate(18 24 24)">${shape('M29 45V3Q39 6 38 25H34V45Z', STEEL) + shape('M29 28H34V45H29Z', GRIP)}</g>`,
        bounty: shape('M7 4H41V44L36 41L31 45L25 41L19 45L13 41L7 44Z', '#efdcb0') + flat('M36 5.500H39.500V41L36 39Z', '#d3b67c') + line('M14 11H33', RED, 4) + coin(23.500, 26, 9.500) + dot(24, 4, 3, RED),
        big_spender: events.shop,
        counter: shape('M4 10Q15 5 26 10Q28 30 15 41Q2 30 4 10Z', '#6fb6e8') + flat('M15 9Q21 9 24 11.500Q25 28 15 38Z', '#4c8fa0') + line('M44 12Q28 17 29 26Q31 34 40 34', INK, 8) + line('M44 12Q28 17 29 26Q31 34 40 34', RED, 3.5) + shape('M38 27L47 34L38 42Z', RED),
        tough_cookie: shape('M23 3Q29 3 33 6Q32 12 38 13Q39 18 44 19Q46 31 38 39Q30 46 19 44Q5 40 3 26Q3 7 23 3Z', '#d99a4a') + flat('M42.500 21Q44 31 37 37.500Q29 44 19 42.500Q34 38 38 19Z', '#b97a33') + dot(14, 15, 2.500, GRIP) + dot(26, 10, 2, GRIP) + dot(8.500, 27, 2, GRIP) + dot(35, 21, 2, GRIP) +
            `<g transform="translate(12 17) scale(.58)">${shape('M2 6Q20 0 38 6Q40 32 20 45Q0 32 2 6Z', STEEL) + flat('M20 4.500Q30 4.500 36 7.500Q37 30 20 42Z', STEEL_DARK)}</g>`,
        forager: line('M9 24Q10 4 24 4Q38 4 39 24', INK, 7) + line('M9 24Q10 4 24 4Q38 4 39 24', WOOD, 3) + dot(16, 21, 7, RED) + dot(31, 21, 7, '#8fbf4f') + dot(24, 17, 7, '#ef8a3a') + shape('M4 23H44L39 44H9Z', WOOD) + line('M7 31H41M9 38H39M17 24L19 43M31 24L29 43', GRIP, 2),
        hired_blade: line('M3 13H12M1 22H9M5 31H13', BONE, 3) + `<g transform="translate(3 0) scale(.95)">${tilt(shape('M19 27L17 12L24 0L31 12L29 27Z', STEEL) + flat('M24 3L29 12.500L27.500 26H24Z', STEEL_DARK) + shape('M15 27H33V32H15Z', BRASS) + shape('M21 32H27V41H21Z', GRIP) + `<circle cx="24" cy="44" r="3.500" fill="none" stroke="${BRASS}" stroke-width="3"/>`, 1)}</g>`
    };

    const STATS = {
        speed: ['bolt', '#ffd65a'], health: ['heart', '#ee5a62'], xp: ['star', '#b48cf0']
    };

    const stats = Object.fromEntries(Object.entries(STATS).map(([name, [mark, colour]]) => [name,
        `<svg class="stat-glyph" viewBox="-10 -10 20 20" aria-hidden="true"><path transform="scale(1.080)" d="${IconPen.symbols[mark]}" fill="${colour}" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" paint-order="stroke"/></svg>`]));
    // Few and bold shapes, because these are often only as tall as a line of text.
    const emblem = (body) => `<svg class="stat-glyph" viewBox="-12 -12 24 24" aria-hidden="true"><g stroke="${INK}" stroke-width="1.700" stroke-linejoin="round">${body}</g></svg>`;
    stats.attack = emblem(`<g transform="rotate(45) translate(0 -.5)">${shape('M-3.200 4V-9L0-13.500L3.200-9V4Z', '#eaf1f7')}${flat('M0-12V3.500H2.400V-8.700Z', '#9db0c3')}
        ${shape('M-1.900 6H1.900V12H-1.900Z', '#b23a4e')}${shape('M-7 3.500H7V7H-7Z', BRASS)}${dot(0, 12.800, 2.200, BRASS)}</g>`);
    stats.defense = emblem(`${shape('M-9.500-8.500Q0-12.500 9.500-8.500Q10.300 4 0 11.200Q-10.300 4-9.500-8.500Z', '#dbe4ec')}
        ${flat('M-6.800-6.400Q0-9.200 6.800-6.400Q7.400 2.700 0 8.200Q-7.400 2.700-6.800-6.400Z', '#56a5e0')}${flat('M0-7.900Q3.600-7.800 6.800-6.400Q7.400 2.700 0 8.200Z', '#3577ad')}${dot(0, -1, 3, BRASS)}`);
    stats.dps = `<svg class="stat-glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 12h4v6h-4zM8 7h4v11h-4zM14 2h4v16h-4z" fill="#f09a4a"/></svg>`;
    stats.gold = `<svg class="stat-glyph" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="${BRASS}"/><circle cx="10" cy="10" r="5.500" fill="#f7d27a" stroke="#b97f22" stroke-width="1.500"/></svg>`;
    stats.special = `<svg class="stat-glyph" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1Q11 9 19 10Q11 11 10 19Q9 11 1 10Q9 9 10 1Z" fill="#ffd65a"/></svg>`;

    /** Emoji written in the item descriptions, and the stat each one stands for. */
    const EMOJI = [[/⚔️?/gu, 'attack'], [/🛡️?/gu, 'defense'], [/⚡️?/gu, 'speed'], [/❤️?/gu, 'health']];

    return {
        events, relics,
        talent: (id) => svg(talents[id]),
        event: (id) => events[id] ? svg(events[id]) : (EVENTS_DATA[id]?.icon || '❔'),
        relic: (relic) => relics[relic.id] ? svg(relics[relic.id]) : (relic.emoji || '❔'),
        stat: (name) => stats[name],
        /** Swaps the emoji in a piece of text for the drawn stat icons. */
        inline: (text) => EMOJI.reduce((result, [emoji, name]) => result.replace(emoji, stats[name]), text),
        /** Fills in the icons that index.html marks with data-icon. */
        fillPage: () => document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = stats[element.dataset.icon]; })
    };
})();

Icons.fillPage();
