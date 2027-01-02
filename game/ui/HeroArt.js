/**
 * The hero, drawn in layers so that each piece of equipped gear shows.
 * Feet at 0,0, facing right, the same as the monsters in ActorArt.js.
 *
 * An item's look comes from its id: "steel_sword" is a sword made of steel. A new material only needs
 * colours in IconPen.materials (data/items/sprites.js). A new kind of weapon needs an entry in `weapons`.
 */
const HeroArt = (() => {
    const { materials } = IconPen;
    const INK = '#140f1c', SKIN = '#e7b58f', CLOAK = '#8f2f45', GRIP = '#6b4430', BRASS = '#e8b24a';
    const TUNIC = { main: '#3f7d78', dark: '#2f615f' };

    const shape = (d, fill) => `<path class="o" d="${d}" fill="${fill}"/>`;
    const flat = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
    const line = (d, colour = INK, width = 3) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dot = (x, y, r, fill) => `<circle class="o" cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
    const star = (x, y, scale) => `<path transform="translate(${x} ${y}) scale(${scale})" d="${IconPen.symbols.star}" fill="${BRASS}"/>`;

    /** A sleeve that bends at the elbow, from shoulder to wrist, with a cuff at the wrist. */
    const limb = (d, cuff, colour) => line(d, INK, 20) + line(d, colour.dark, 14.5) + `<g transform="translate(-1 -2)">${line(d, colour.main, 10.5)}</g>` + line(cuff, INK, 9) + line(cuff, colour.dark, 4);
    /** A closed hand, seen from the side with the grip running through it. */
    const fist = shape('M-7-8Q0-11 7-8Q10-1 8 7Q0 10-8 7Q-10-1-7-8Z', SKIN) + line('M-1-2.500H7.500M-1 2.500H7.500', '#b98362', 2);

    /** An open hand with the fingers up and the palm to the right. The wrist is at 0,0. */
    const palm = shape('M-7 5Q-10-6-8-14L-5-25Q-2-29 2-26L3-15Q9-19 12-15Q13-10 7-3L5 5Z', SKIN) + line('M-3-15L-1.500-22', '#b98362', 2);

    /* ---------- Weapons: upright, with the hand at 0,0 ---------- */

    const weapons = {
        dagger: { angle: 40, draw: (m) => shape('M-8-12Q-11-32 0-50Q11-32 8-12Z', m.main) + flat('M0-45Q8-31 6-14H0Z', m.dark) +
            shape('M-13-15H13V-8H-13Z', m.trim) + shape('M-3.500-8H3.500V9H-3.500Z', GRIP) + dot(0, 11, 4, m.trim) },
        sword: { angle: 35, draw: (m) => shape('M-6.500-14V-64L0-77L6.500-64V-14Z', m.main) + flat('M0-72L4.500-63V-16H0Z', m.dark) + line('M-2.500-60V-20', m.light, 2) +
            shape('M-15-17H15V-9H-15Z', m.trim) + shape('M-3.500-9H3.500V10H-3.500Z', GRIP) + dot(0, 12, 4, m.trim) },
        spear: { angle: 26, thrusts: true, draw: (m) => shape('M-3.500-48H3.500V60H-3.500Z', GRIP) + shape('M0-80Q12-66 9-55L4-46H-4L-9-55Q-12-66 0-80Z', m.main) + flat('M0-75Q9-65 7-55.500L3-48H0Z', m.dark) +
            shape('M-6-49H6V-41H-6Z', m.trim) },
        hammer: { angle: 24, twoHanded: true, draw: (m) => shape('M-4-70H4V32H-4Z', GRIP) + shape('M-25-90H25V-62H-25Z', m.main) + flat('M-23-72H23V-64H-23Z', m.dark) +
            flat('M-23-88H23V-83H-23Z', m.light) + shape('M-7-90H7V-62H-7Z', m.trim) }
    };

    /* ---------- Clothes and armour ---------- */

    const legs = (m, material) => {
        const colour = m || { main: '#3b3352', dark: '#2d2743' };
        const boots = !m || material === 'leather' ? GRIP : m.dark;
        let art = shape('M-18-46L-24-4H-4L0-40L8-4H28L18-48Z', colour.main) + flat('M3-43L16-45L25-6H10Z', colour.dark) +
            shape('M-26-6h22v8h-28ZM8-6h20l8 8H8Z', boots);
        if (material === 'leather') art += line('M-20-30L-5-27M9-30L22-31M-22-17L-6-15M11-17L25-18', m.trim, 2.5);
        else if (m) art += shape('M-23-31Q-13-37-4-30L-6-18Q-15-13-24-19ZM8-30Q16-37 24-31L26-19Q18-13 10-18Z', m.light);
        if (material === 'steel') art += line('M-24-9H-5M10-9H27', BRASS, 3);
        return art;
    };

    const body = (m, material) => {
        const colour = m || TUNIC;
        let art = shape('M-22-100Q0-112 20-98L24-42Q0-32-24-44Z', colour.main) + flat('M6-102L18-97L22-43L8-38Z', colour.dark);
        if (material === 'leather') art += line('M-4-90L6-83M6-90L-4-83M-4-77L6-70M6-77L-4-70', m.trim, 2.5);
        else if (m) art += line('M-20-76Q2-68 21-77M6-101V-72', INK, 2.5) + line('M-14-94L-4-99', m.light, 3);
        if (material === 'steel') art += star(1, -73, 0.9);
        return art + shape('M-23-60Q0-52 23-60V-49Q0-41-23-49Z', GRIP) + `<rect class="o" x="-3" y="-58" width="12" height="11" fill="${BRASS}"/>`;
    };

    const FACE = `<circle cx="17" cy="-120" r="2.8" fill="${INK}"/>` + line('M14-111h9', INK, 2.5);
    const COLLAR = shape('M-24-108Q2-98 27-107L25-94Q0-86-23-96Z', CLOAK);
    const helms = {
        none: () => shape('M-24-112Q-26-152 6-156Q30-150 30-118Q14-96-8-98Z', CLOAK) + shape('M0-134Q22-142 27-122Q22-104 4-106Q-4-118 0-134Z', SKIN) +
            flat('M0-134Q22-142 27-124L4-126Z', '#5a2338') + FACE,
        leather: (m) => shape('M-16-136Q10-152 27-134Q32-110 14-104Q-10-100-16-136Z', SKIN) + FACE + COLLAR +
            shape('M-25-126Q-24-160 4-161Q31-159 33-130Q14-137-3-131L-5-108Q-10-100-18-106Z', m.main) + flat('M8-159Q29-155 31-132Q20-135 8-134Z', m.dark) +
            line('M-23-133Q4-147 32-137', m.trim, 3.5),
        iron: (m) => COLLAR + shape('M-24-104Q-30-158 4-161Q35-159 34-128L31-101Q6-93-24-104Z', m.main) + flat('M14-158Q33-153 32-128L29-103L14-99Z', m.dark) +
            flat('M3-132H34V-122H3Z', INK) + `<circle cx="20" cy="-127" r="2.5" fill="#f1e6cf"/>` + line('M16-115V-105M23-115V-106', INK, 2.5) + line('M-14-146Q-6-154 3-155', m.light, 4),
        steel: (m) => shape('M8-157Q-4-184-32-174Q-46-156-37-124Q-28-146 0-148Z', '#d8434b') + helms.iron(m) + line('M2-136H33M2-118H32', BRASS, 3)
    };

    const shields = {
        wooden: () => shape('M-34-90Q-14-98 6-90Q6-52-14-36Q-34-52-34-90Z', '#9a6438') + flat('M-27-84Q-14-89-1-84Q-1-56-14-45Q-27-56-27-84Z', '#b97d47') +
            line('M-14-86V-47', GRIP, 3) + dot(-14, -69, 7, '#aab4c2'),
        iron: (m) => shape('M-36-92Q-14-101 8-92Q8-50-14-32Q-36-50-36-92Z', m.main) + flat('M-14-96Q-3-96 6-91Q5-52-14-35Z', m.dark) +
            line('M-14-93V-38M-33-72H5', m.light, 6) + dot(-14, -72, 6, m.trim),
        steel: (m) => shape('M-38-94Q-14-104 10-94Q10-48-14-28Q-38-48-38-94Z', m.main) + flat('M-14-99Q-2-99 8-93Q7-50-14-31Z', m.dark) +
            line('M-31-88Q-14-95 3-88Q2-54-14-38Q-30-54-31-88Z', BRASS, 3.5) + star(-14, -70, 1.5)
    };

    /** Works out the look of an item, falling back to something sensible for ids it doesn't know. */
    const look = (item, fallback) => {
        if (!item) return null;
        const id = item.baseId || item.id;
        const material = Object.keys(materials).find(name => id.startsWith(name)) || fallback;
        return { id, material, m: materials[material] };
    };

    const RING_GEMS = { strength: '#d8434b', vitality: '#4fa65a', protection: '#3f86c9', swiftness: '#f0c93a', might: '#d8434b', fortitude: '#3f86c9', warding: '#3fb598', ferocity: '#c45ab0' };

    /** What each slot holds, taken from a Player. */
    const gearOf = (player) => Object.fromEntries(Object.entries(player.equipment).map(([slot, index]) => [slot, index === null ? null : player.inventory[index]]));

    const weaponFor = ({ id }) => weapons[Object.keys(weapons).find(kind => id.includes(kind))] || weapons.sword;

    /** Just a weapon, standing upright with its grip at 0,0. Empty if there is none. */
    const weapon = (item) => {
        const found = look(item, 'iron');
        return found ? weaponFor(found).draw(found.m) : '';
    };

    const draw = (gear = {}) => {
        const weaponLook = look(gear.weapon, 'iron');
        const weapon = weaponLook && weaponFor(weaponLook);
        const shield = look(gear.shield, 'iron'), helm = look(gear.helm, 'iron');
        const chest = look(gear.body, 'iron'), trousers = look(gear.legs, 'iron');

        const sleeve = chest?.m || TUNIC;
        const plated = chest && chest.material !== 'leather';
        const gem = gear.ring && (RING_GEMS[Object.keys(RING_GEMS).find(name => gear.ring.id.includes(name))] || BRASS);

        // The free arm holds the shield, helps with a two-handed weapon, or hangs by the hero's side.
        const helpingArm = weapon?.twoHanded ? limb('M-13-87L-5-58L22-43', 'M22-49L20-36', sleeve) + `<g transform="translate(33 -38) rotate(${weapon.angle})">${fist}</g>` : '';
        const idleArm = shield || weapon?.twoHanded ? '' : `<g class="idle-arm">${shape('M-26-90Q-17-100-7-91L-8-62Q-17-57-25-62Z', sleeve.main) + dot(-17, -56, 8, SKIN)}</g>`;

        // The weapon arm comes off the front edge of the body. It is drawn behind the body, unless both hands must meet.
        const hand = `<g transform="translate(43 -60) rotate(${weapon ? weapon.angle : 15})">${weapon ? weapon.draw(weaponLook.m) : ''}${fist}</g>` +
            (gem ? `<circle cx="47" cy="-61" r="3.6" fill="${gem}" stroke="${BRASS}" stroke-width="2"/>` : '');
        const arm = shape('M10-97Q23-103 30-92L47-71L34-58L12-76Z', sleeve.main) + flat('M14-79L35-61L39-65L18-85Z', sleeve.dark) + line('M45-73L33-60', INK, 9) + line('M45-73L33-60', sleeve.dark, 4);
        const weaponArm = `<g class="sword-arm">${weapon?.twoHanded ? arm + hand + helpingArm : arm + `<g class="wrist${weapon?.thrusts ? ' thrusts' : ''}">${hand}</g>`}</g>`;

        return shape('M-8-102Q-46-70-52-14L-34-24L-26-8L-4-40Z', CLOAK).replace('class="o"', 'class="o cape"') +
            legs(trousers?.m, trousers?.material) + (weapon?.twoHanded ? '' : weaponArm) + body(chest?.m, chest?.material) +
            (plated ? shape('M6-88Q6-102 19-101Q32-98 31-85Q18-78 6-88Z', chest.m.light) : '') +
            (helms[helm?.material] || (helm ? helms.iron : helms.none))(helm?.m) + `
            ${weapon?.twoHanded ? weaponArm : ''}
            ${idleArm}
            ${shield ? `<g class="shield">${(shields[shield.material] || shields.iron)(shield.m)}</g>` : ''}`;
    };

    /** Both arms held out with open palms, as if to a fire. `far` goes behind the hero and `near` in front. */
    const reachingArms = (gear) => {
        const sleeve = look(gear.body, 'iron')?.m || TUNIC;
        return {
            far: limb('M12-88L36-68L66-74', 'M63-81L66-67', sleeve) + `<g transform="translate(74 -76) rotate(12)">${palm}</g>`,
            near: limb('M-12-86L10-60L48-62', 'M45-69L47-55', sleeve) + `<g transform="translate(56 -63) rotate(12)">${palm}</g>`
        };
    };

    /** Both hands closed around a stick that rises gently to the right, through 54,-62 and 78,-70. `near` goes in front of the stick. */
    const holdingArms = (gear) => {
        const sleeve = look(gear.body, 'iron')?.m || TUNIC;
        const grip = (x, y) => `<g transform="translate(${x} ${y}) rotate(71)">${fist}</g>`;
        return {
            far: limb('M12-88L38-66L68-69', 'M65-76L67-62', sleeve),
            near: grip(78, -70) + limb('M-12-86L10-58L45-60', 'M42-67L44-53', sleeve) + grip(54, -62)
        };
    };

    /* ---------- Poison and fire: hidden until StageUI marks the hero as poisoned or burning ---------- */

    const flame = (x, y, scale, delay) => `<g transform="translate(${x} ${y}) scale(${scale})"><g class="flicker" style="animation-delay:-${delay}s">` +
        shape('M-16 2Q-30-18-14-42Q-10-32-3-34Q-6-54 6-68Q6-50 15-36Q28-14 16 2Q0 8-16 2Z', '#ff8c3a') + flat('M-9 1Q-15-13-5-27Q0-19 5-24Q15-9 9 1Q0 4-9 1Z', '#ffe27a') + '</g></g>';
    const rising = (x, y, r, delay, look) => `<circle class="mote" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" r="${r}" ${look}/>`;
    const BUBBLE = 'fill="#c98be8" stroke="#4a1f63" stroke-width="3"';
    const EMBER = 'fill="#ffd36b"';

    const ailments = {
        behind: `
            <g class="on-poison">
                <filter id="poison-tint" color-interpolation-filters="sRGB"><feColorMatrix values=".65 .30 .06 0 0  .09 .68 .03 0 0  .20 .39 .57 0 .04  0 0 0 1 0"/></filter>
                <radialGradient id="poison-haze"><stop offset=".3" stop-color="#a04fd0"/><stop offset="1" stop-color="#a04fd0" stop-opacity="0"/></radialGradient>
                <ellipse class="heal-aura" cx="0" cy="-78" rx="84" ry="108" fill="url(#poison-haze)"/>
            </g>
            <g class="on-fire">${flame(-34, 0, 1.2, 0.1) + flame(28, 0, 1.15, 0.6) + flame(-34, -62, 1.05, 0.4) + flame(28, -70, 0.85, 0.8) + flame(-6, -136, 1, 0.2)}</g>`,
        front: `
            <g class="on-poison">${rising(-34, -70, 6, 0, BUBBLE) + rising(26, -104, 5, 0.6, BUBBLE) + rising(-12, -40, 4, 1.1, BUBBLE) + rising(-26, -124, 4, 1.7, BUBBLE) + rising(30, -46, 7, 2.1, BUBBLE) + rising(6, -146, 5, 2.5, BUBBLE)}</g>
            <g class="on-fire">${flame(-22, 4, 0.75, 0.5) + flame(18, 6, 0.8, 0) + flame(-22, -84, 0.45, 0.7) + rising(-40, -110, 3, 0.4, EMBER) + rising(34, -120, 3, 1.2, EMBER) + rising(-8, -150, 2.5, 2, EMBER) + rising(44, -70, 2.5, 2.4, EMBER)}</g>`
    };

    return {
        draw,
        reachingArms,
        holdingArms,
        weapon,
        ailments,
        gearOf,
        /** Changes whenever the hero would look different. */
        keyOf: (player) => Object.values(gearOf(player)).map(item => item ? item.baseId || item.id : '-').join(),
        portrait: (player) => `<svg class="actor-portrait" viewBox="-58 -186 162 194" aria-hidden="true">${draw(gearOf(player))}</svg>`
    };
})();
