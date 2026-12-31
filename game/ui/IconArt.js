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
        armour_station: `<g transform="translate(-4 2) scale(.94)">${shape('M7 8Q24 1 41 8Q42 33 24 46Q6 33 7 8Z', '#3f86c9') + flat('M24 5.500Q32 5 39.800 9Q40 32 24 44.400Z', '#2f679e') + line('M24 5V44M8 21H40', BONE, 3.500)}</g>` +
            `<g transform="translate(32 30) rotate(35) scale(.72) translate(-24 -24)">${shape('M21 16H27V46H21Z', WOOD) + shape('M9 4H39V18H9Z', IRON)}</g>`,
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
        relic_no_platebody_atk: shape('M9 19Q8 10 14 10Q16 6 21 8Q25 4 29 8Q34 6 36 11Q42 12 41 22Q42 32 35 35V45H15V35Q9 30 9 19Z', '#e7b58f') + line('M17 11V19M24 9V19M31 10V19', INK, 2) + shape('M9 20L41 18V25L10 28Z', BONE) + shape('M14 33L36 31V37L14 40Z', BONE) + shape('M14 40L36 37V45H14Z', RED),
        relic_gold_per_kill: coin(24, 24, 20) + shape('M13 26H35Q34 36 24 36Q14 36 13 26Z', INK) + flat('M15 27.500H33L31 31L28 28L24 32L20 28L17 31Z', '#ffffff') + line('M13 16L20 19M35 16L28 19', INK, 3) + dot(17.500, 21, 1.500, INK) + dot(30.500, 21, 1.500, INK),
        relic_heal_every_3_attacks: line('M6 3Q10 18 24 18Q38 18 42 3', '#c9d2df', 2.500) + shape('M15 16H33V22H15Z', BRASS) + shape('M16 22H23Q24 34 17 41Q15 32 16 22ZM32 22H25Q24 34 31 41Q33 32 32 22Z', '#ffffff') + shape('M36 33Q42 40 40 43Q36 48 32 43Q31 40 36 33Z', RED),
        relic_execute: tilt(shape('M21 2H27V48H21Z', WOOD) + shape('M27 5Q38 6 45 0Q48 14 45 29Q38 22 27 23Z', IRON) + flat('M40 4.500L44 2Q46.500 14 44 26.500L40 23.500Q42 14 40 4.500Z', '#e6eef5') + shape('M21 8L13 12V16L21 20Z', IRON) + shape('M20 34H28V39H20Z', RED), 0.930),
        relic_revive: shape('M7 45Q8 18 33 3Q46 12 39 28Q32 41 14 39Z', '#ef7a2d') + flat('M14 37Q18 20 34 8Q41 14 36 26Q30 38 16 37Z', '#ffd65a') + line('M5 46Q16 26 32 10', '#8f2f45', 2.500) + line('M20 26L31 27M25 19L35 20M16 32L25 34', '#d8434b', 2),
        relic_double_damage_every_5: shape('M10 40H38L42 46H6Z', IRON) + dot(24, 23, 19, '#4a3c8c') + `<circle cx="24" cy="23" r="13" fill="#7b63d8" stroke="none"/>` + `<path transform="translate(24 23) scale(1.700)" d="${IconPen.symbols.bolt}" fill="#ffd65a" stroke-width="1.200"/>`,
        relic_reflect_damage: shape('M9 12L2 5L15 6ZM6 25L0 21L9 17ZM9 37L2 41L8 30ZM39 12L46 5L33 6ZM42 25L48 21L39 17ZM39 37L46 41L40 30ZM24 0L20 9H28Z', STEEL) + shape('M8 9Q24 3 40 9L37 41Q24 46 11 41Z', '#a5623a') + shape('M8 9Q24 3 40 9L39.500 15Q24 9 8.500 15ZM10.500 35Q24 40 37.500 35L37 41Q24 46 11 41Z', IRON) + shape('M24 16L29 25L24 34L19 25Z', STEEL),
        relic_fish_heal_bonus: fishShape('#6fbf73', '#3f8a56') + `<path transform="translate(25 25) scale(.8)" d="${IconPen.symbols.heart}" fill="${RED}" stroke-width="2.500"/>`,
        relic_no_eat_delay: `<g transform="rotate(-18 24 24)">${shape('M8 3V17Q8 21 13 22V45H18V22Q23 21 23 17V3H19V15H17.500V3H13.500V15H12V3Z', STEEL)}</g><g transform="rotate(18 24 24)">${shape('M29 45V3Q39 6 38 25H34V45Z', STEEL) + shape('M29 28H34V45H29Z', GRIP)}</g>`,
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
        riposte: shape('M3 14Q14 8 25 14Q26 33 14 43Q2 33 3 14Z', '#6fb6e8') + flat('M14 13Q20 13 23 15.500Q23 31 14 40Z', '#4c8fa0') + shape('M43 3L45 12L27 33L20 27L36 6Z', STEEL) + line('M18 22L32 36', INK, 8) + line('M18 22L32 36', BRASS, 4),
        hearty_meal: shape('M6 6Q24 0 42 6Q44 32 24 46Q4 32 6 6Z', STEEL_DARK) + shape('M29 27L36 34Q41 32 40 37Q36 41 33 37L26 30Z', BONE) + shape('M9 22Q9 10 21 9Q33 10 32 21Q30 32 19 31Q10 30 9 22Z', '#a5623a') + flat('M13 20Q14 14 20 13Q17 16 16 21Z', '#d98a55'),
        hunters_meal: fishShape('#7cc4f2', '#4c8fa0') + line('M8 43L38 5', INK, 8) + line('M8 43L38 5', STEEL, 4) + line('M9 33L19 42', INK, 8) + line('M9 33L19 42', BRASS, 4),
        opening_strike: flat('M35 0L37 8L45 5L41 12L48 15L40 18L42 26L35 21L30 27L29 18L21 17L28 12L24 5L32 8Z', '#ffd65a') + tilt(uprightSword, 1.05),
        find_the_gap: shape('M8 7Q24 1 40 7Q42 32 24 45Q6 32 8 7Z', IRON) + shape('M27 3L20 17L28 23L21 44L25 45Q42 32 40 7Q34 4 27 3Z', IRON_DARK) + line('M27 3L20 17L28 23L22 43', '#ffd65a', 3.5),
        trophy_hunter: line('M13 10H5Q4 24 16 25M35 10H43Q44 24 32 25', INK, 8) + line('M13 10H5Q4 24 16 25M35 10H43Q44 24 32 25', BRASS, 3.5) + shape('M20 28H28V37H34V44H14V37H20Z', BRASS) + shape('M11 4H37Q38 31 24 32Q10 31 11 4Z', '#ffd65a') + symbol('star', 24, 16, 0.75, '#b5532c'),
        finish_them: shape(bigHeart, '#8f2f3a') + flat('M8 10Q4 15 7 23Q9 12 17 9Q12 7 8 10Z', RED) + shape('M29 3L12 26H22L17 46L37 20H27Z', '#ffd65a'),
        brace: shape('M7 6Q24 0 41 6Q43 32 24 46Q5 32 7 6Z', STEEL) + flat('M24 4Q33 4 39 7.500Q40 30 24 43.500Z', STEEL_DARK) + shape('M21 10H27V20H36V26H27V37H21V26H12V20H21Z', BRASS),
        counter: shape('M4 10Q15 5 26 10Q28 30 15 41Q2 30 4 10Z', '#6fb6e8') + flat('M15 9Q21 9 24 11.500Q25 28 15 38Z', '#4c8fa0') + line('M44 12Q28 17 29 26Q31 34 40 34', INK, 8) + line('M44 12Q28 17 29 26Q31 34 40 34', RED, 3.5) + shape('M38 27L47 34L38 42Z', RED),
        thick_skin: shape('M38 26Q46 22 46 30Q45 36 37 35Z', '#8fae6b') + dot(42.5, 28, 0.8, INK) + shape('M8 33H16V42H8ZM28 33H36V42H28Z', '#8fae6b') + shape('M3 35Q4 10 22 10Q40 10 41 35Z', '#6f8f3a') + line('M15 35L18 22H27L30 35M18 22L12 15M27 22L32 15', '#3f5a24', 2.5),
        last_stand: shape('M4 45Q12 34 24 34Q36 34 44 45Z', '#7a5a3a') + line('M18 40V4', INK, 7) + line('M18 40V4', WOOD, 3) + shape('M20 5Q29 1 43 7L36 14L43 22Q29 17 20 22Z', RED) + dot(18, 4, 3, BRASS),
        forager: line('M9 24Q10 4 24 4Q38 4 39 24', INK, 7) + line('M9 24Q10 4 24 4Q38 4 39 24', WOOD, 3) + dot(16, 21, 7, RED) + dot(31, 21, 7, '#8fbf4f') + dot(24, 17, 7, '#ef8a3a') + shape('M4 23H44L39 44H9Z', WOOD) + line('M7 31H41M9 38H39M17 24L19 43M31 24L29 43', GRIP, 2),
        strong_brew: shape('M18 4H30V9H28V18L41 38Q43 45 35 45H13Q5 45 7 38L20 18V9H18Z', '#dcebf0') + flat('M16 27H32L39 38.500Q40 43 35 43H13Q8 43 9 38.500Z', RED) + shape('M24 24L33 33H27.500V40H20.500V33H15Z', '#ffd65a'),
        careful_hands: tilt(shape('M21 16H27V47H21Z', GRIP) + shape('M12 5H36V17H12Z', IRON) + flat('M13.500 13H34.500V16H13.500Z', IRON_DARK), 0.95) + `<g transform="translate(48 0) scale(-1 1)">${line('M10 38L33 15', INK, 8) + line('M10 38L33 15', BRASS, 4) + line('M15 33L20 38M21 27L25 31', BRASS, 4) + dot(35, 12, 7.5, BRASS) + dot(35, 12, 2.500, GRIP)}</g>`,
        feast: `<ellipse cx="24" cy="38" rx="22" ry="7" fill="${BONE}"/>` + shape('M33 21L42 11Q40 5 45 6Q49 9 44 13L36 25Z', BONE) + shape('M5 32Q3 14 20 12Q36 11 38 25Q37 37 21 37Q8 38 5 32Z', '#a5623a') + flat('M9 26Q10 17 19 15.500Q15 20 13 27Z', '#d98a55') + line('M14 6Q11 3 14 0M23 6Q20 3 23 0', BONE, 2)
    };

    const STATS = {
        attack: ['sword', '#e6eef5', 45], defense: ['shield', '#6fb6e8'], speed: ['bolt', '#ffd65a'], health: ['heart', '#ee5a62'], xp: ['star', '#b48cf0']
    };

    const stats = Object.fromEntries(Object.entries(STATS).map(([name, [mark, colour, turn = 0]]) => [name,
        `<svg class="stat-glyph" viewBox="-10 -10 20 20" aria-hidden="true"><path transform="rotate(${turn}) scale(1.080)" d="${IconPen.symbols[mark]}" fill="${colour}" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round" paint-order="stroke"/></svg>`]));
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
