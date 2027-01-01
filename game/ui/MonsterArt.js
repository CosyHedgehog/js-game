/**
 * Artwork for every monster except the wolves (those are in ActorArt.js).
 *
 * Same rules as ActorArt: feet at 0,0, facing left, class "o" adds the ink outline.
 * "eye" turns red and "eye-glow" lights up when a monster is enraged.
 * "strike" is a part that swings during an attack; its transform-origin is the shoulder.
 */
const MonsterArt = {
    /** A jointed leg or tail: an outlined line of the given thickness. */
    limb(d, color, width = 8) {
        return `<path d="${d}" fill="none" stroke="#140f1c" stroke-width="${width + 8}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
    },

    /* ---------- Spider Cave ---------- */

    spider({ body, back, leg, far, eye, behind = '', marks = '', front = '' }) {
        const limb = MonsterArt.limb;
        return `
        ${behind}
        ${limb('M-24-50L-70-98L-98-14', far, 5)}${limb('M-12-50L-34-106L-46-10', far, 5)}
        ${limb('M0-50L30-108L50-10', far, 5)}${limb('M8-48L70-100L88-14', far, 5)}
        <path class="o" d="M-6-58Q0-106 44-104Q84-98 82-62Q76-26 38-26Q2-28-6-58Z" fill="${back}"/>
        ${marks}
        ${limb('M-28-44L-62-82L-82 0', leg)}${limb('M-16-40L-34-76L-28 0', leg)}
        ${limb('M-6-40L16-78L22 0', leg)}${limb('M4-44L50-80L70 0', leg)}
        <path class="o" d="M-62-34L-68-14L-52-28ZM-46-30L-48-10L-36-28Z" fill="#f1e6cf"/>
        <path class="o" d="M-70-54Q-66-78-38-78Q-6-76-4-50Q-10-26-40-26Q-68-28-70-54Z" fill="${body}"/>
        <path class="eye-glow" d="M-58-54h24" stroke="#ff4b4b" stroke-width="18"/>
        <circle class="o eye" style="stroke-width:3" cx="-57" cy="-52" r="7" fill="${eye}"/>
        <circle class="o eye" style="stroke-width:3" cx="-38" cy="-52" r="8" fill="${eye}"/>
        <circle class="eye" cx="-52" cy="-67" r="3.5" fill="${eye}"/><circle class="eye" cx="-38" cy="-69" r="3.5" fill="${eye}"/><circle class="eye" cx="-25" cy="-63" r="3" fill="${eye}"/>
        <path d="M-59-54v5M-40-55v6" stroke="#140f1c" stroke-width="3"/>
        ${front}`;
    },

    giant_spider: () => MonsterArt.spider({
        body: '#7d5a45', back: '#8f6448', leg: '#7d5a45', far: '#4a342b', eye: '#f6d65b',
        marks: '<path d="M22-96Q34-64 20-36M44-100Q58-64 42-30M64-92Q74-64 62-38" fill="none" stroke="#573b2d" stroke-width="7"/>'
    }),

    web_weaver: () => MonsterArt.spider({
        body: '#5d5590', back: '#7369ab', leg: '#8b82c4', far: '#3d3764', eye: '#8fe0e0',
        behind: '<path d="M40-66L-40-148M40-66L30-150M40-66L94-140M40-66L96-60M-22-130Q14-122 32-136Q56-120 82-126Q80-90 96-84M-2-108Q18-104 34-114Q48-104 64-104" fill="none" stroke="#d9d4ee" stroke-width="2.5" opacity=".6"/>',
        marks: '<path d="M40-64L10-86M40-64L42-98M40-64L72-84M40-64L76-52M40-64L48-32M40-64L10-46M22-76Q32-74 41-84Q50-74 60-76Q58-66 62-58Q52-56 45-46Q34-54 23-54Q28-64 22-76Z" fill="none" stroke="#e3dff5" stroke-width="3"/>'
    }),

    venox: () => MonsterArt.spider({
        body: '#2f3a45', back: '#3b4a52', leg: '#46565c', far: '#222b33', eye: '#b6f24a',
        behind: '<path class="o" d="M4-92L2-122L22-98ZM28-100L36-134L50-100ZM58-98L78-124L76-84ZM74-72L96-80L80-52Z" fill="#8fd43a"/>',
        marks: '<path d="M24-82Q40-96 56-82Q62-68 52-60V-50H28V-60Q18-68 24-82Z" fill="#b6f24a"/><path d="M29-74l8 3l-6 6ZM51-74l-8 3l6 6ZM36-50v-6M44-50v-6" fill="#24303a" stroke="#24303a" stroke-width="3"/>',
        front: '<path d="M-68-12Q-74-2-68 0Q-62-2-68-12ZM-48-8Q-53 0-48 2Q-43 0-48-8Z" fill="#b6f24a"/><ellipse cx="-60" cy="3" rx="20" ry="4" fill="#8fd43a" opacity=".7"/>'
    }),

    large_spider: () => MonsterArt.spider({
        body: '#4a3038', back: '#5b2f3a', leg: '#6b3a45', far: '#33222a', eye: '#ff9a5c',
        marks: '<path class="o" style="stroke-width:3" d="M24-88H56L44-66L56-42H24L36-66Z" fill="#d94a4a"/>'
    }),

    cave_bat: () => `
        <ellipse cx="0" cy="-2" rx="30" ry="5" fill="#140f1c" opacity=".3"/>
        <g class="wing left quick"><path class="o" d="M-20-88L-52-130L-104-122Q-88-108-94-84Q-76-90-66-68Q-52-82-40-62Q-32-74-18-68Z" fill="#54406e"/><path d="M-52-128L-92-88M-52-128L-66-72M-52-128L-40-66" stroke="#3a2b50" stroke-width="4"/></g>
        <g class="wing quick"><path class="o" d="M18-88L48-130L92-122Q80-106 86-84Q68-90 58-68Q46-82 34-62Q28-74 16-68Z" fill="#54406e"/><path d="M48-128L84-88M48-128L58-72M48-128L34-66" stroke="#3a2b50" stroke-width="4"/></g>
        <path class="o" d="M-14-54L-18-36L-10-42L-6-34L-2-52ZM6-52L8-34L14-42L20-36L18-54Z" fill="#54406e"/>
        <path class="o" d="M-24-104L-34-140L-6-116ZM8-116L30-140L24-102Z" fill="#7a5f9c"/><path d="M-23-112L-29-130L-14-116ZM14-114L25-130L20-108Z" fill="#c9476a"/>
        <path class="o" d="M-32-84Q-32-118 0-118Q32-116 30-82Q26-48 0-46Q-28-50-32-84Z" fill="#7a5f9c"/>
        <path d="M-20-62Q-4-74 14-62Q8-48-2-48Q-14-50-20-62Z" fill="#a78fc4"/>
        <path class="eye-glow" d="M-18-94h22" stroke="#ff4b4b" stroke-width="18"/>
        <circle class="o eye" style="stroke-width:3" cx="-19" cy="-93" r="8" fill="#f6d65b"/><circle class="o eye" style="stroke-width:3" cx="5" cy="-93" r="8" fill="#f6d65b"/><path d="M-21-95v4M3-95v4" stroke="#140f1c" stroke-width="4"/>
        <path d="M-30-104L-14-100M16-104L0-100" stroke="#140f1c" stroke-width="4"/>
        <path d="M-22-76Q-8-70 8-76" fill="none" stroke="#140f1c" stroke-width="4"/><path d="M-19-74l4 10l4-8ZM-3-72l4 8l4-10Z" fill="#fff"/>`,

    /* ---------- Blighted Swamp ---------- */

    giant_frog: () => `
        <circle class="o" cx="-60" cy="-94" r="14" fill="#4c7a3d"/><circle class="o eye" style="stroke-width:3" cx="-64" cy="-96" r="8" fill="#f6d65b"/>
        <path class="o" d="M-50-30L-66-6L-82 0H-44L-34-26Z" fill="#4c7a3d"/>
        <path class="o" d="M-86-62Q-78-94-40-98Q18-96 52-52Q68-22 54-2H-30Q-62-14-80-44Q-88-52-86-62Z" fill="#6aa04e"/>
        <path d="M-83-54Q-46-40-10-54Q-4-24-22-4H-30Q-60-14-78-42Z" fill="#cfd98f"/>
        <path d="M-84-60Q-46-42-6-62" fill="none" stroke="#140f1c" stroke-width="4"/>
        <circle cx="16" cy="-74" r="6" fill="#8a4f8f"/><circle cx="34" cy="-56" r="8" fill="#8a4f8f"/><circle cx="-6" cy="-82" r="4" fill="#8a4f8f"/>
        <path class="o" d="M10-8Q-2-52 34-58Q72-54 70-18L88 0H2Z" fill="#578a43"/>
        <path d="M22-14Q22-38 42-42" fill="none" stroke="#3b6130" stroke-width="5"/>
        <path class="o" d="M-24-38L-30-8L-48 0H-6L-4-34Z" fill="#6aa04e"/>
        <path d="M-38 0v-4M-28 0v-4M-18 0v-4M58 0v-5M70 0v-5" stroke="#140f1c" stroke-width="3"/>
        <circle class="o" cx="-32" cy="-100" r="18" fill="#6aa04e"/>
        <path class="eye-glow" d="M-42-102h14" stroke="#ff4b4b" stroke-width="18"/>
        <circle class="o eye" style="stroke-width:3" cx="-36" cy="-102" r="11" fill="#f6d65b"/><path d="M-43-102h13" stroke="#140f1c" stroke-width="5"/>
        <path d="M-74-66h.1M-66-68h.1" stroke="#140f1c" stroke-width="5"/>`,

    mutated_mushroom: () => `
        <path class="o" d="M48-34Q46-14 42 0H66Q62-16 62-34Z" fill="#d8c9a8"/><path class="o" d="M32-32Q36-58 56-58Q78-56 80-32Q56-24 32-32Z" fill="#7b4a93"/><circle cx="52" cy="-45" r="4" fill="#b6f24a"/><circle cx="66" cy="-41" r="3" fill="#b6f24a"/>
        ${MonsterArt.limb('M-26-46Q-52-48-60-30Q-64-18-78-22', '#c9b994', 8)}
        <path class="o" d="M-30-84Q-32-40-46-12L-56 0H-26L-16-8L-4 0H14L22-8L34 0H46Q28-34 28-84Z" fill="#e6d9b8"/>
        <path d="M10-80Q12-34 26-4L34 0H44Q28-34 28-82Z" fill="#c9b994"/>
        ${MonsterArt.limb('M22-50Q42-46 38-26Q30-12 40-6', '#e6d9b8', 8)}
        <path class="o" d="M-70-84Q0-52 66-84Q0-98-70-84Z" fill="#a78fb0"/>
        <path class="o" d="M-78-82Q-74-140-4-146Q68-142 74-82Q40-94 0-92Q-44-94-78-82Z" fill="#8f3f78"/>
        <path d="M30-140Q66-126 71-86Q56-90 40-91Q50-116 30-140Z" fill="#6f2f62"/>
        <ellipse cx="-34" cy="-116" rx="13" ry="10" fill="#b6f24a"/><ellipse cx="6" cy="-128" rx="10" ry="7" fill="#b6f24a"/><ellipse cx="14" cy="-104" rx="8" ry="6" fill="#b6f24a"/><ellipse cx="-58" cy="-96" rx="6" ry="5" fill="#b6f24a"/><ellipse cx="50" cy="-108" rx="8" ry="8" fill="#b6f24a"/>
        <path class="eye-glow" d="M-24-50h26" stroke="#ff4b4b" stroke-width="16"/>
        <path class="eye" d="M-32-58L-14-50L-28-44ZM-2-50L16-58L12-44Z" fill="#8f3f78"/>
        <path d="M-34-60L-13-51M-3-51L18-60" stroke="#140f1c" stroke-width="4"/>
        <path d="M-24-32l6-5l6 5l6-5l6 5l6-5" fill="none" stroke="#140f1c" stroke-width="4"/>`,

    miremaw: () => `
        <path class="o" d="M44-106L59-141L71-136L58-98Z" fill="#cfd6df"/>
        <path d="M66-142L74-160" stroke="#140f1c" stroke-width="14"/><path d="M66-142L74-160" stroke="#8a6540" stroke-width="6"/>
        <path d="M52-147L80-135" stroke="#140f1c" stroke-width="15"/><path d="M53-146.500L79-135.500" stroke="#d9a441" stroke-width="7"/><circle class="o" style="stroke-width:3" cx="76" cy="-164" r="5" fill="#d9a441"/>
        <path class="o" d="M-40-122L-50-150L-22-130ZM-12-134L-8-166L14-134ZM22-132L32-156L44-124Z" fill="#d8cba6"/>
        <path class="o" d="M-98 0Q-110-20-90-40Q-102-86-76-112Q-46-142 2-138Q56-134 74-92Q100-58 90-20Q100-6 90 0Q66 9 46-2Q26 10 4 0Q-18 10-42-1Q-66 9-98 0Z" fill="#4b6b33"/>
        <path d="M2-138Q56-134 74-92Q100-58 90-20Q100-6 90 0Q66 9 46-2Q34 5 20 4Q74-44 2-138Z" fill="#344d27"/>
        <path d="M-82-92Q-70-118-42-126" fill="none" stroke="#7f9f4a" stroke-width="6"/>
        <path class="o" d="M-28-136Q0-148 34-134Q62-122 74-94L62-100L58-82L44-106L32-92L20-116L4-106L-6-124L-20-116Z" fill="#26381f"/>
        <path class="o" d="M-92-68Q-54-94-10-86Q28-80 38-56Q36-12-18-7Q-74-4-88-28Q-97-48-92-68Z" fill="#180f1a"/>
        <path d="M-66-42Q-34-64 12-44Q10-20-24-16Q-58-16-66-42Z" fill="#5c1f35"/><path d="M-46-34Q-24-46-2-34Q-6-22-24-21Q-42-22-46-34Z" fill="#8f2f45"/>
        <path d="M-58-78Q-60-50-56-20M-6-84Q0-50-4-14" fill="none" stroke="#7f9f4a" stroke-width="4"/>
        <path class="o" style="stroke-width:3" d="M-86-32L-80-48L-70-20L-61-37L-50-12L-38-32L-26-12L-12-30L0-14L10-34L20-20L30-36Q20-10-18-7Q-74-4-86-32Z" fill="#e8dcb8"/>
        <path class="o" style="stroke-width:3" d="M-92-68Q-54-94-10-86Q28-80 38-56L29-46L21-66L11-40L1-76L-14-44L-27-80L-40-46L-52-81L-64-46L-74-75L-83-50Z" fill="#f1e6cf"/>
        <path class="o" d="M-96-70Q-94-98-60-104Q-8-112 26-92Q44-80 42-54Q28-76-10-82Q-54-90-96-66Z" fill="#4b6b33"/>
        <path d="M-60-102v.1M16-90Q34-78 40-60" fill="none" stroke="#344d27" stroke-width="5"/>
        <path class="eye-glow" d="M-70-100h66" stroke="#ff4b4b" stroke-width="18"/>
        <path class="o" style="stroke-width:3" d="M-80-102L-52-94Q-56-82-68-84Q-78-88-80-102Z" fill="#ffc93c"/><path class="o" style="stroke-width:3" d="M-34-94L0-106Q2-88-14-85Q-28-84-34-94Z" fill="#ffc93c"/>
        <path d="M-66-96L-65-87M-15-99L-14-87" stroke="#140f1c" stroke-width="5"/>
        <path d="M-86-108L-50-96M-36-96L6-112" stroke="#140f1c" stroke-width="7"/>
        <circle class="o" style="stroke-width:3" cx="-44" cy="-113" r="5" fill="#ffc93c"/><circle class="o" style="stroke-width:3" cx="-24" cy="-118" r="4" fill="#ffc93c"/>
        <path d="M-78-4v-8M-30 0v-5M34-2v-10" stroke="#7f9f4a" stroke-width="5"/>
        <g class="strike" style="transform-origin:58px -34px">
            <path class="o" d="M40-22Q72-30 76-58Q78-84 62-98L50-120L70-110L76-130L82-108L97-114L89-96Q100-64 89-34Q78-8 50-6Z" fill="#4b6b33"/>
            <path d="M89-96Q100-64 89-34Q78-8 54-8Q86-28 84-62Q84-82 78-94Z" fill="#344d27"/>
        </g>`,

    /** Drawn over the monster that wears it. */
    slime_coat: () => `
        <g class="coat">
            <path d="M-106 3Q-122-28-104-52Q-112-102-82-124Q-46-152 2-148Q60-148 90-130Q110-122 102-92Q112-58 101-28Q110-8 100 3Q78 14 56 4Q34 16 10 4Q-16 16-44 4Q-74 14-106 3Z" fill="#c6f07a" fill-opacity=".3" stroke="#e4ffa8" stroke-width="5"/>
            <path d="M-96-66Q-98-98-76-114M-46-134Q-28-141-10-141" fill="none" stroke="#fbffe8" stroke-width="7" opacity=".85"/>
            <path d="M101-70Q103-48 95-28" fill="none" stroke="#fbffe8" stroke-width="5" opacity=".6"/>
        </g>`,

    /* ---------- Grizzly Hills ---------- */

    mountain_goat: () => `
        <g class="tail"><path class="o" d="M44-76Q54-100 72-94Q70-76 52-66Z" fill="#f1ead9"/></g>
        <path class="o" d="M-24-46L-28-10H-14L-6-46ZM26-46L34-10H48L46-50Z" fill="#a89d8c"/><path class="o" d="M-30-12H-12V0H-32ZM32-12H50V0H30Z" fill="#3b3352"/>
        <path class="o" d="M-46-84Q-6-100 46-86Q66-66 54-44L44-50L36-38L24-46L12-34L0-44L-14-34L-24-44L-38-38Q-54-60-46-84Z" fill="#e3dac6"/>
        <path d="M-34-50L-24-56L-14-46L0-56L12-46L24-58L36-50L50-58" fill="none" stroke="#b9ad97" stroke-width="5"/>
        <path class="o" d="M-46-48L-44-10H-28L-18-46ZM36-54L44-28L42-10H58L60-32L56-60Z" fill="#cfc4ae"/><path class="o" d="M-46-12H-26V0H-50ZM40-12H60V0H38Z" fill="#4a4166"/>
        <path class="o" d="M-56-108L-22-106Q-4-96-6-80L-16-62L-26-66L-34-48L-44-60L-54-66Z" fill="#f1ead9"/>
        <path class="o" d="M-48-120Q-34-154-2-142Q24-122 4-98Q0-122-18-126Q-32-126-32-108Z" fill="#6f6152"/>
        <path class="o" d="M-78-64Q-76-46-64-38Q-56-52-58-68Z" fill="#cfc4ae"/>
        <path class="o" d="M-66-120Q-40-130-30-108Q-28-88-46-80L-66-66Q-86-60-94-70Q-96-80-86-88Z" fill="#f1ead9"/>
        <path class="o" d="M-58-120Q-50-152-18-150Q14-140 10-108Q-2-134-22-132Q-38-130-40-110Z" fill="#8f7f6b"/>
        <path d="M-46-138l8 10M-30-148l4 15M-12-146l-4 14M2-134l-10 10" stroke="#5c4f41" stroke-width="4"/>
        <path class="o" d="M-34-108L-8-104L-30-92Z" fill="#cfc4ae"/>
        <path class="o eye" style="stroke-width:2.5" d="M-68-104L-54-108Q-54-96-64-96Z" fill="#f6d65b"/><path d="M-70-108L-52-114" stroke="#140f1c" stroke-width="4"/>
        <path d="M-88-78h.1M-90-68Q-80-68-74-74" fill="none" stroke="#140f1c" stroke-width="4"/>`,

    mountain_lion: () => `
        ${MonsterArt.limb('M44-66Q82-60 78-92Q74-118 85-120', '#c98f52', 9)}<path d="M77-104Q77-117 85-120" fill="none" stroke="#5a3a28" stroke-width="9"/>
        <path class="o" d="M28-50L38-26L30 0H50L62-28L54-60ZM-22-46L-32 0H-12L2-42Z" fill="#93643a"/>
        <path class="o" d="M-46-82Q-24-98 4-84Q38-92 60-74Q68-50 48-38Q16-44-8-34Q-34-30-46-44Z" fill="#d49b5b"/>
        <path d="M-40-44Q-10-50 20-46Q0-38-8-36Q-32-32-40-44Z" fill="#f0d5a8"/>
        <path class="o" d="M26-52L36-22L20-6L16 0H44L58-26L62-62ZM-46-58L-62-10L-74 0H-44L-20-48Z" fill="#d49b5b"/>
        <path d="M-66 0v-4M-56 0v-4M24 0v-4M33 0v-4" stroke="#140f1c" stroke-width="3"/>
        <circle class="o" cx="-60" cy="-114" r="10" fill="#93643a"/>
        <path class="o" d="M-90-82Q-86-114-56-114Q-26-110-26-84Q-28-58-54-54L-76-54Q-86-58-84-66Q-98-68-90-82Z" fill="#d49b5b"/>
        <circle class="o" cx="-34" cy="-108" r="12" fill="#d49b5b"/><circle cx="-34" cy="-107" r="5" fill="#5a3a28"/>
        <path d="M-86-82Q-70-88-60-74Q-56-58-70-56Q-82-58-82-68Q-94-70-86-82Z" fill="#f7e6c6"/>
        <path class="o" style="stroke-width:3" d="M-96-84L-82-86L-86-76Z" fill="#8f2f45"/>
        <path class="o" style="stroke-width:3" d="M-84-68Q-72-66-62-72Q-60-58-72-57Q-82-58-84-68Z" fill="#5a2338"/><path d="M-80-67l3 7l4-7ZM-70-68l3 7l3-9Z" fill="#fff"/>
        <path d="M-62-78L-40-82M-62-72L-42-70" stroke="#140f1c" stroke-width="2"/>
        <path class="eye-glow" d="M-70-96h16" stroke="#ff4b4b" stroke-width="12"/>
        <path class="o eye" style="stroke-width:2.5" d="M-74-98L-56-102Q-56-88-68-90Z" fill="#a9e06a"/><path d="M-76-102L-54-108" stroke="#140f1c" stroke-width="4"/>
        <path d="M-6-82l4 10M8-82l4 10M22-84l4 10" stroke="#93643a" stroke-width="5"/>`,

    raging_grizzly: () => `
        <path class="o" d="M-34-98Q-66-92-82-62L-68-48Q-58-60-36-62Z" fill="#54341f"/>
        <path class="o" d="M-86-64L-104-56L-90-52L-98-40L-82-44L-80-30L-66-48Z" fill="#f1e6cf"/>
        <path class="o" d="M-42-34L-48-8L-64 0H-12L-6-30ZM10-32L16-8L4 0H60L54-36Z" fill="#54341f"/>
        <path class="o" d="M-46-26Q-62-72-38-108Q0-130 42-108L50-114L52-100L64-98L58-84Q72-46 52-18Q8-2-46-26Z" fill="#7d4f2e"/>
        <path d="M-46-30Q-54-66-38-92Q-2-86 4-54Q2-22-16-16Q-36-20-46-30Z" fill="#a87447"/>
        <path d="M-58-2v-5M-46-2v-5M-34-2v-5M12-2v-5M24-2v-5M36-2v-5" stroke="#f1e6cf" stroke-width="4"/>
        <circle class="o" cx="-46" cy="-144" r="9" fill="#54341f"/>
        <path class="o" d="M-62-128Q-54-150-24-148Q6-142 8-112Q4-86-24-86L-54-88Q-64-92-62-100L-84-110Q-88-124-76-126Z" fill="#7d4f2e"/>
        <circle class="o" cx="-6" cy="-142" r="11" fill="#7d4f2e"/><circle cx="-6" cy="-141" r="5" fill="#a87447"/>
        <path d="M-82-112Q-86-122-76-124L-56-120Q-46-112-54-104Z" fill="#c99a6b"/>
        <path class="o" d="M-82-108L-48-106Q-40-98-46-92L-62-86Q-76-88-74-98Z" fill="#8f2f45"/>
        <path d="M-80-108l4 9l5-8l5 7l5-8ZM-70-89l3-8l5 7l5-8l3 6Z" fill="#fff"/>
        <ellipse class="o" cx="-84" cy="-122" rx="7" ry="6" fill="#140f1c"/>
        <path class="eye-glow" d="M-50-128h22" stroke="#ff4b4b" stroke-width="16"/>
        <path class="o eye" style="stroke-width:2.5" d="M-50-128L-34-134Q-32-120-44-120Z" fill="#f6d65b"/><path d="M-54-130L-30-141" stroke="#140f1c" stroke-width="5"/>
        <path d="M-24-128L-10-104M-16-130L-2-108" stroke="#d98a7a" stroke-width="3"/>
        <g class="strike" style="transform-origin:36px -88px">
            <path class="o" d="M18-100Q46-112 58-90Q54-60 22-50L-14-50Q-26-60-18-72L10-76Z" fill="#6b4226"/>
            <path class="o" d="M-14-72L-34-70L-20-62L-38-56L-20-54L-30-42L-8-48Z" fill="#f1e6cf"/>
        </g>`,

    /* ---------- Twisted Forest ---------- */

    twigling: () => `
        ${MonsterArt.limb('M12-34L22-16L14-3L4-3', '#6f4e33', 7)}
        ${MonsterArt.limb('M-24-54L-48-44L-62-58M-62-58L-78-54M-62-58L-74-72M-62-58L-60-76', '#6f4e33', 5)}
        <g class="tail">
            <path class="o" d="M-4-106Q-34-116-36-142Q-8-138 0-108Z" fill="#7f9c3a"/>
            <path class="o" d="M4-106Q22-116 46-134Q44-106 14-98Z" fill="#7f9c3a"/>
            <path class="o" d="M-4-104Q-14-136 8-156Q24-132 10-104Z" fill="#a5c34c"/><path d="M4-110Q6-128 8-142" fill="none" stroke="#7f9c3a" stroke-width="4"/>
        </g>
        <path class="o" d="M-44-92L-58-108L-46-106L-46-120L-34-102ZM26-96L44-104L38-94L50-88L30-82Z" fill="#6f4e33"/>
        <path class="o" d="M-42-92Q-28-108 0-108Q26-106 32-88Q36-64 22-52Q28-34 18-26L8-32L0-22L-10-32L-22-24Q-28-38-24-52Q-46-64-42-92Z" fill="#a0764a"/>
        <path d="M8-108Q28-104 32-88Q36-64 22-52Q28-34 18-26L10-32Q14-50 8-58Q22-80 8-108Z" fill="#7d5938"/>
        <path d="M-10-42L-12-50M2-36L2-46M-20-100L-16-94M0-102V-95" stroke="#6f4e33" stroke-width="4"/>
        ${MonsterArt.limb('M-12-34L-22-18L-18-3L-30-3', '#a0764a', 7)}
        <path class="eye-glow" d="M-32-82h32" stroke="#ff4b4b" stroke-width="22"/>
        <ellipse class="o" cx="-29" cy="-82" rx="9" ry="11" fill="#1f1712"/><ellipse class="o" cx="-2" cy="-82" rx="11" ry="12" fill="#1f1712"/>
        <circle class="eye" cx="-31" cy="-81" r="5" fill="#ffd24a"/><circle class="eye" cx="-5" cy="-81" r="6" fill="#ffd24a"/>
        <path d="M-42-98L-22-91M-12-92L12-100" stroke="#140f1c" stroke-width="5"/>
        <path class="o" style="stroke-width:3" d="M-34-64L-26-67L-20-62L-12-67L-6-62L6-68Q2-52-14-52Q-30-52-34-64Z" fill="#1f1712"/>
        <g class="strike" style="transform-origin:18px -50px">
            ${MonsterArt.limb('M18-50L44-56L52-80M52-80L42-98M52-80L56-102M52-80L70-94', '#a0764a', 6)}
            <path class="o" style="stroke-width:3" d="M44-58Q58-62 64-50Q52-44 44-54Z" fill="#a5c34c"/>
        </g>`,

    hollow_stag: () => `
        ${MonsterArt.limb('M-18-50L-12-26L-19-12', '#39424a', 9)}${MonsterArt.limb('M30-54L44-32L35-12', '#39424a', 9)}
        <path class="o" d="M-28-10H-12L-10 0H-32ZM26-10H42L44 0H22Z" fill="#241d2b"/>
        <g class="tail"><path class="o" d="M56-82Q72-98 86-84Q78-76 84-64Q68-58 58-68Z" fill="#6f9348"/></g>
        <path class="o" d="M-46-92Q-8-104 42-96Q68-86 66-60Q54-40 28-46Q0-36-28-42Q-54-54-46-92Z" fill="#56636b"/>
        <path d="M-44-54Q-10-46 64-66Q56-40 28-46Q0-36-28-42Q-40-46-44-54Z" fill="#414c54"/>
        <path class="o" d="M-12-84Q16-94 38-80Q42-60 20-54Q-8-52-16-64Q-18-76-12-84Z" fill="#17231d"/>
        <ellipse class="flicker" cx="12" cy="-68" rx="15" ry="9" fill="#9be86a" opacity=".75"/>
        <path d="M-2-87Q-10-70 0-54M13-89Q6-70 15-54M28-86Q24-70 29-57" fill="none" stroke="#140f1c" stroke-width="10"/>
        <path d="M-2-87Q-10-70 0-54M13-89Q6-70 15-54M28-86Q24-70 29-57" fill="none" stroke="#e4dcc2" stroke-width="5"/>
        <path class="o" d="M-30-100Q0-112 44-102Q62-96 62-82L50-88L42-76L30-90L16-82L4-94L-10-84L-24-90Z" fill="#6f9348"/>
        ${MonsterArt.limb('M-34-50L-42-28L-35-13', '#56636b', 11)}${MonsterArt.limb('M50-58L62-32L53-13', '#56636b', 11)}
        <path class="o" d="M-44-11H-25L-23 0H-48ZM43-11H61L64 0H39Z" fill="#332a3d"/>
        <path class="o" d="M-52-54Q-66-90-56-126L-28-124Q-22-102-4-90L-22-50L-36-40Z" fill="#56636b"/>
        <path class="o" d="M-32-126Q-12-116-4-92Q-8-72-18-60L-22-74L-32-60L-34-78L-46-68L-42-92Z" fill="#6f9348"/>
        <g class="strike" style="transform-origin:-40px -112px">
            ${MonsterArt.limb('M-56-132Q-80-142-84-166L-76-190M-80-154L-102-160L-108-180', '#5b4232', 6)}
            <path class="o" d="M-34-128Q-16-138-6-130Q-14-114-34-114Z" fill="#56636b"/>
            <path class="o" d="M-68-134Q-50-146-34-134Q-26-120-38-108L-60-98L-88-82Q-102-82-102-94Q-98-104-84-114Z" fill="#e4dcc2"/>
            <path d="M-38-108L-60-98L-88-82Q-98-82-101-88Q-80-92-64-106Q-46-110-34-124Q-30-114-38-108Z" fill="#bdb391"/>
            <path d="M-94-88l3 6M-84-91l3 7M-74-97l3 7" stroke="#140f1c" stroke-width="3"/>
            <path d="M-95-96L-88-100" stroke="#140f1c" stroke-width="6"/>
            <path class="eye-glow" d="M-64-120h16" stroke="#ff4b4b" stroke-width="18"/>
            <path class="o" style="stroke-width:3" d="M-68-122Q-58-134-46-124Q-46-110-58-110Q-68-112-68-122Z" fill="#17231d"/><circle class="eye" cx="-58" cy="-119" r="5" fill="#b9f27c"/>
            ${MonsterArt.limb('M-44-136Q-22-148-20-172L-30-198M-25-156L2-168L8-190M-20-174L-6-186', '#7a5a42', 7)}
            <path class="o" style="stroke-width:3" d="M8-190Q0-206 12-214Q24-202 8-190ZM-30-198Q-46-200-46-212Q-30-214-30-198ZM-108-180Q-118-190-110-200Q-98-192-108-180Z" fill="#8fb357"/>
            <path d="M-8-164Q-8-152-4-146M-84-168Q-88-160-86-150" fill="none" stroke="#8fb357" stroke-width="5"/>
        </g>`,

    /** Thornroot has a look for each form: dark and covered in spikes, or in blossom with glowing sap. */
    thornroot(form = 'thorns') {
        const thorny = form === 'thorns';
        const c = thorny
            ? { bark: '#5d4a47', shade: '#453534', farArm: '#3f3130', crown: '#5e2c3d' }
            : { bark: '#8c6640', shade: '#6f4e33', farArm: '#634730', crown: '#58a047' };
        const spike = (x, y, angle, length = 26, width = 14) => `<path class="o" style="stroke-width:3" transform="translate(${x} ${y}) rotate(${angle})" d="M${-width / 2} 4L0 ${-length}L${width / 2} 4Z" fill="#e8596b"/>`;
        const flower = (x, y, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})"><path class="o" style="stroke-width:3" d="M0-5Q4-15 10-8Q17-1 6 2Q9 13 0 10Q-9 13-6 2Q-17-1-10-8Q-4-15 0-5Z" fill="#ffc4dc"/><circle r="4" fill="#ffe27a"/></g>`;
        const mote = (x, y, delay) => `<path class="mote" style="animation-delay:-${delay}s" d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="#c8ff8f" stroke-width="6"/>`;

        const crownSpikes = [-85, -60, -36, -12, 12, 36, 60, 85].map(angle => {
            const turn = angle * Math.PI / 180;
            return spike(Math.round(3 + 60 * Math.sin(turn)), Math.round(-142 - 34 * Math.cos(turn)), angle, 32, 18);
        }).join('');
        const behind = thorny
            ? crownSpikes + spike(-36, -52, -75, 30) + spike(-33, -30, -100, 22) + spike(33, -66, 70, 28) + spike(34, -40, 85, 26) + spike(-62, -122, 15, 24) + spike(-54, -84, -160, 22)
            : '<radialGradient id="heal-glow"><stop offset=".45" stop-color="#b9f27c"/><stop offset="1" stop-color="#b9f27c" stop-opacity="0"/></radialGradient><ellipse class="heal-aura" cx="0" cy="-92" rx="124" ry="128" fill="url(#heal-glow)"/>';
        const crownDetail = thorny
            ? '<path d="M-46-130L-26-146L-12-130L6-150L22-130L48-146M-20-166L-8-158M20-168L30-156" fill="none" stroke="#9a4457" stroke-width="6"/>'
            : '<path d="M-44-140Q-36-156-18-152M4-164Q18-174 32-162M24-134Q38-146 52-136" fill="none" stroke="#a9de6c" stroke-width="7"/>'
                + flower(-42, -132) + flower(-10, -138, 0.8) + flower(-22, -172, 0.8) + flower(12, -150, 1.1) + flower(50, -152) + flower(38, -124, 0.8);
        const barkDetail = thorny
            ? '<path d="M-40-30Q-10-18 8-36Q24-50 34-46" fill="none" stroke="#140f1c" stroke-width="11"/><path d="M-40-30Q-10-18 8-36Q24-50 34-46" fill="none" stroke="#a83a50" stroke-width="5"/>'
                + spike(26, -52, 40, 18, 11) + spike(-24, -28, -30, 18, 11) + spike(8, -26, 15, 16, 10)
            : '<path d="M-22-14Q-30-34-20-46M4-14Q12-26 6-40M24-20Q18-50 26-74M-28-106L-22-114M4-104V-114" fill="none" stroke="#c8ff8f" stroke-width="5"/>';
        const face = thorny
            ? `<path class="o" d="M-34-100L-10-90Q-14-76-26-78Q-34-84-34-100ZM0-90L22-100Q22-82 12-78Q0-78 0-90Z" fill="#1f1712"/>
               <circle class="eye" cx="-23" cy="-86" r="5" fill="#ff8a4a"/><circle class="eye" cx="10" cy="-86" r="5" fill="#ff8a4a"/>
               <path class="o" d="M-34-62L-24-68L-16-60L-6-68L2-60L12-68L20-60Q14-42-6-42Q-28-42-34-62Z" fill="#1f1712"/>`
            : `<path d="M-34-90Q-23-78-12-90M0-90Q11-78 22-90" fill="none" stroke="#140f1c" stroke-width="13"/>
               <path d="M-34-90Q-23-78-12-90M0-90Q11-78 22-90" fill="none" stroke="#d6ff9e" stroke-width="5"/>
               <path class="o" d="M-24-62Q-6-52 12-62Q8-46-6-46Q-20-46-24-62Z" fill="#1f1712"/>`;
        const armSpikes = spike(62, -112, 95, 26) + spike(46, -84, 160, 22) + spike(48, -106, -40, 22);
        const motes = mote(-74, -56, 0) + mote(-52, -20, 1.3) + mote(58, -46, 0.7) + mote(78, -80, 1.9) + mote(-84, -90, 2.3);

        return `
        ${behind}
        <path class="o" d="M-22-102Q-56-98-66-126L-86-140L-80-124L-98-122L-82-112L-94-98L-74-104Q-58-78-24-78Z" fill="${c.farArm}"/>
        <path class="o" d="M-60-134Q-76-164-42-170Q-30-194 0-184Q32-196 44-170Q76-164 66-134Q74-112 42-114Q0-96-34-114Q-62-112-60-134Z" fill="${c.crown}"/>
        ${crownDetail}
        <path class="o" d="M-34-122Q-24-130-14-118Q0-130 12-118Q24-130 34-122Q24-70 38-32L74-4L44-12L36 0L20-12L6 0L-8-12L-24 0L-34-12L-70-2L-42-34Q-34-80-34-122Z" fill="${c.bark}"/>
        <path d="M12-118Q24-130 34-122Q24-70 38-32L74-4L44-12L36 0L22-12Q10-60 12-118Z" fill="${c.shade}"/>
        ${barkDetail}
        ${face}
        <g class="strike" style="transform-origin:30px -92px">
            ${thorny ? armSpikes : ''}
            <path class="o" d="M22-104Q50-104 60-134L56-152L70-142L80-158L80-140L96-138L82-124Q76-84 26-78Z" fill="${c.bark}"/>
            ${thorny ? '' : flower(66, -112, 0.8)}
        </g>
        ${thorny ? '' : motes}`;
    },

    /* ---------- Giant's Pass ---------- */

    giant({ skin, dark, belly, cloth, foot, head, farArm, strike, over = '' }) {
        return `
        ${farArm}
        <path class="o" d="M-40-42L-42-6H-8L-4-40ZM8-40L12-6H46L42-46Z" fill="${dark}"/>
        <path class="o" d="M-40-14H-8V0H-60Q-62-12-40-14ZM12-14H46V0H-4Q-6-12 12-14Z" fill="${foot}"/>
        <path class="o" d="M-46-102Q-62-56-46-32Q0-12 48-32Q62-66 44-106Q0-122-46-102Z" fill="${skin}"/>
        <path d="M-48-70Q-26-86-2-68Q8-44-14-30Q-40-28-48-44Z" fill="${belly}"/>
        <path d="M-26-50h.1M-44-88Q-30-80-18-88M-2-90Q12-82 26-90" fill="none" stroke="${dark}" stroke-width="5"/>
        <path class="o" d="M-49-38Q0-18 50-38L46-14L32-22L18-8L2-18L-14-8L-28-18L-44-12Z" fill="${cloth}"/>
        ${over}${head}
        <g class="strike" style="transform-origin:36px -90px">${strike}</g>`;
    },

    hill_giant_grunt: () => MonsterArt.giant({
        skin: '#d9a679', dark: '#b07d55', belly: '#ebc49c', cloth: '#7a5638', foot: '#b07d55',
        farArm: '<path class="o" d="M-34-104Q-70-96-74-60L-80-44Q-76-28-60-32L-52-46Q-52-66-34-76Z" fill="#b07d55"/>',
        over: '<path d="M-42-96L30-26" stroke="#140f1c" stroke-width="14"/><path d="M-42-96L30-26" stroke="#7a5638" stroke-width="7"/>',
        head: `<path class="o" d="M4-128Q24-138 20-118Q14-108 4-112Z" fill="#b07d55"/>
            <path class="o" d="M-44-112Q-46-146-16-148Q12-146 10-114Q8-94-18-92Q-44-94-44-112Z" fill="#d9a679"/>
            <path class="o" d="M-24-146Q-26-160-12-158Q-14-150-4-154Q-2-146-8-142Z" fill="#5a3a28"/>
            <circle class="eye" cx="-34" cy="-126" r="4" fill="#140f1c"/><circle class="eye" cx="-12" cy="-126" r="4" fill="#140f1c"/>
            <path d="M-42-134h13M-19-135h14" stroke="#5a3a28" stroke-width="6"/>
            <path class="o" d="M-28-126Q-46-116-32-110Q-20-110-22-120Z" fill="#e8b78c"/>
            <path d="M-36-101Q-20-108-2-102" fill="none" stroke="#140f1c" stroke-width="4"/><path d="M-32-103l3-9l5 8ZM-10-104l4-8l4 9Z" fill="#fff"/>`,
        strike: `<path class="o" d="M60-98L50-146Q52-168 72-166Q90-162 86-142L76-96Z" fill="#8a6240"/><path class="o" d="M52-150L40-156L51-138ZM86-154L92-164L88-140Z" fill="#cfd6df"/><path d="M64-150v8M74-134v8" stroke="#5a3a28" stroke-width="5"/>
            <path class="o" d="M24-106Q46-112 56-104L80-102Q86-76 58-68Q38-64 26-76Z" fill="#d9a679"/><path class="o" d="M56-108Q68-116 82-106Q84-92 72-90Q58-92 56-108Z" fill="#d9a679"/>`
    }),

    moss_giant: () => MonsterArt.giant({
        skin: '#7f8f86', dark: '#5c6b64', belly: '#97a79c', cloth: '#4f6b34', foot: '#5c6b64',
        farArm: '<path class="o" d="M-34-104Q-62-98-66-66L-50-50L-34-76Z" fill="#5c6b64"/>',
        over: '<path d="M22-74l10 8l-6 10l10 8" fill="none" stroke="#5c6b64" stroke-width="4"/><path class="o" d="M-90-80L-66-90L-38-80Q-38-40-64-24Q-90-42-90-80Z" fill="#8d97a3"/><path d="M-80-74L-66-80L-50-74Q-50-50-64-38Q-78-50-80-74Z" fill="#6d7783"/><path d="M-90-78Q-80-60-70-80Q-62-66-54-84" fill="#6f9c3f"/>',
        head: `<path class="o" d="M-42-116Q-46-150-16-152Q14-150 10-114Q0-98-18-98Q-40-100-42-116Z" fill="#7f8f86"/>
            <path class="o" d="M-46-112Q-34-120-20-114Q-4-120 12-114Q12-84-2-78L-8-62L-18-74L-30-60L-34-78Q-46-88-46-112Z" fill="#6f9c3f"/>
            <path class="o" d="M-46-134Q-44-164-14-162Q18-160 14-132L4-140L-6-130L-16-140L-28-130L-36-140Z" fill="#567d31"/>
            <path class="eye-glow" d="M-34-126h26" stroke="#ff4b4b" stroke-width="14"/>
            <path class="eye" d="M-40-128L-26-124L-38-120ZM-16-124L0-128L-4-120Z" fill="#ffe27a"/>
            <circle cx="-2" cy="-98" r="3" fill="#f0d5e0"/><circle cx="-28" cy="-94" r="3" fill="#f0d5e0"/>
            <path class="o" d="M20-110Q28-126 44-116Q62-114 56-96Q40-86 26-94Q16-98 20-110Z" fill="#6f9c3f"/>`,
        strike: `<path class="o" d="M64-70L60-140H72L78-70Z" fill="#6b4430"/><path class="o" d="M40-160L88-164L94-136L46-130Z" fill="#8d97a3"/><path d="M58-160l4 12l-6 8M80-146l6 6" fill="none" stroke="#5c6573" stroke-width="4"/>
            <path class="o" d="M30-100Q48-104 56-98L80-98Q86-76 60-68Q42-64 32-74Z" fill="#7f8f86"/><path class="o" d="M56-104Q68-112 82-102Q84-88 72-86Q58-88 56-104Z" fill="#7f8f86"/>`
    }),

    /** Held over Gronk's head, and drawn again by StageUI when he throws it. Its middle is at 2,-181. */
    boulder: () => `<path class="o" d="M-52-176L-34-206L6-214L44-200L56-174L36-154L-8-148L-42-156Z" fill="#8d97a3"/>
            <path d="M6-214L44-200L56-174L36-154L10-151L26-180Z" fill="#6d7783"/><path d="M-26-196l12 12l-6 12M-34-166l12 4" fill="none" stroke="#5c6573" stroke-width="4"/>`,

    gronk: () => MonsterArt.giant({
        skin: '#a7667a', dark: '#7d4659', belly: '#c78a98', cloth: '#5a4632', foot: '#7d4659',
        farArm: '',
        over: '<path d="M-42-96L30-26" stroke="#140f1c" stroke-width="14"/><path d="M-42-96L30-26" stroke="#5a4632" stroke-width="7"/><circle class="o" cx="-8" cy="-62" r="9" fill="#f1e6cf"/>',
        head: '',
        strike: `<path class="o" d="M-28-100Q-66-108-66-150L-58-170L-40-166L-40-146Q-36-126-14-122Z" fill="#7d4659"/>
            <g class="boulder">${MonsterArt.boulder()}</g>
            <path class="o" d="M20-108Q50-112 50-146L42-160L58-172L72-156Q78-96 40-80Z" fill="#a7667a"/>
            <path class="o" d="M38-168Q52-180 64-168Q66-154 54-152Q42-152 38-168Z" fill="#a7667a"/><path class="o" d="M-66-168Q-56-178-46-168Q-44-156-54-154Q-66-156-66-168Z" fill="#a7667a"/>`
    }) + `
        <path class="o" d="M8-122Q28-134 26-112Q18-100 6-106Z" fill="#7d4659"/>
        <path class="o" d="M-46-108Q-48-142-16-144Q16-142 14-110Q10-84-18-84Q-46-86-46-108Z" fill="#a7667a"/>
        <path class="eye-glow" d="M-24-120h6" stroke="#ff4b4b" stroke-width="38"/>
        <circle class="o" cx="-21" cy="-119" r="14" fill="#f7efd9"/><circle class="o eye" style="stroke-width:3" cx="-25" cy="-118" r="6" fill="#e8b24a"/><circle cx="-26" cy="-118" r="2.5" fill="#140f1c"/>
        <path class="o" d="M-42-132L0-136L2-126Q-18-134-40-122Z" fill="#7d4659"/>
        <path class="o" d="M-40-100Q-18-106 6-100Q2-88-18-88Q-36-88-40-100Z" fill="#5a2338"/><path class="o" style="stroke-width:3" d="M-36-94L-34-110L-26-93ZM-8-93L0-110L3-94Z" fill="#fff"/>`,

    /* Its "club" is a large and unwilling fish. */
    river_troll: () => MonsterArt.giant({
        skin: '#5f9a94', dark: '#417570', belly: '#8fc0b0', cloth: '#5a5f3a', foot: '#417570',
        farArm: '<path class="o" d="M-34-104Q-70-96-74-60L-82-36L-70-42L-64-28L-56-42L-46-36L-52-54Q-52-66-34-76Z" fill="#417570"/>',
        over: '<circle cx="26" cy="-72" r="4" fill="#417570"/><circle cx="36" cy="-60" r="5" fill="#417570"/><circle cx="20" cy="-58" r="3" fill="#417570"/>',
        head: `<path class="o" d="M6-126L34-140L24-112L6-108Z" fill="#417570"/>
            <path class="o" d="M-44-112Q-48-146-16-148Q14-146 12-114Q8-92-18-92Q-44-94-44-112Z" fill="#5f9a94"/>
            <path class="o" d="M-42-138Q-30-162-8-156Q18-156 18-124L22-96L12-106L6-92L0-124Q-8-140-20-134L-28-124L-32-136Z" fill="#6f7f3a"/>
            <path class="eye-glow" d="M-34-122h22" stroke="#ff4b4b" stroke-width="14"/>
            <circle class="o eye" style="stroke-width:3" cx="-36" cy="-122" r="5" fill="#f6d65b"/><circle class="o eye" style="stroke-width:3" cx="-12" cy="-122" r="6" fill="#f6d65b"/>
            <path class="o" d="M-28-122Q-62-112-58-98Q-46-94-22-110Z" fill="#74b0a6"/>
            <path d="M-34-98Q-18-102 0-100" fill="none" stroke="#140f1c" stroke-width="4"/><path d="M-26-99l3-9l5 8ZM-10-101l4-8l4 9Z" fill="#fff"/>`,
        strike: `<path class="o" d="M70-104L58-84H84Z" fill="#5a86b8"/><path class="o" d="M70-100Q46-128 58-156Q68-168 82-156Q94-128 70-100Z" fill="#7fa8d0"/><path d="M58-154Q50-128 68-106Q62-130 68-158Z" fill="#c4dbea"/><circle class="o" style="stroke-width:3" cx="74" cy="-150" r="4" fill="#fff"/><path d="M62-140q8 5 18 0M66-122l5 4l5-4" fill="none" stroke="#3f628c" stroke-width="3"/>
            <path class="o" d="M24-106Q46-112 56-104L80-102Q86-76 58-68Q38-64 26-76Z" fill="#5f9a94"/><path class="o" d="M56-108Q68-116 82-106Q84-92 72-90Q58-92 56-108Z" fill="#5f9a94"/>`
    }),

    /* ---------- Dragon Peak ---------- */

    flame_whelp: () => `
        ${MonsterArt.limb('M22-20Q60-6 72-34', '#d9642e', 12)}
        <g class="flicker"><path class="o" d="M72-34Q50-56 66-78Q70-68 78-70Q76-88 88-98Q86-84 94-66Q98-42 72-34Z" fill="#ffb13b"/><path d="M74-42Q64-54 74-64Q78-58 84-64Q90-48 74-42Z" fill="#fff0a8"/></g>
        <path class="o" d="M-8-66L-6-116L14-100L30-106L28-86L40-76L10-52Z" fill="#a8432a"/>
        <path class="o" d="M-34-64Q-6-84 24-62Q46-32 32-6H-30Q-46-34-34-64Z" fill="#ee7f3a"/>
        <path d="M-36-58Q-42-28-28-8H-6Q-20-34-12-66Z" fill="#ffd98a"/><path d="M-37-44h18M-36-30h20M-32-17h20" stroke="#d9a24f" stroke-width="3"/>
        <path class="o" d="M8-8Q0-36 22-38Q42-32 40-8L46 0H0ZM-32-26L-40-6L-48 0H-16L-14-24Z" fill="#d9642e"/>
        <path class="o" d="M4-62L22-122L40-104L58-110L60-88L76-80Q50-70 24-46Z" fill="#d9642e"/><path d="M22-120L30-62M40-104L36-64M59-88L42-66" stroke="#a8432a" stroke-width="4"/>
        <path class="o" d="M-36-122Q-34-142-18-148Q-18-130-20-114ZM-58-122Q-62-140-50-150Q-44-134-42-118Z" fill="#f1e6cf"/>
        <path class="o" d="M-96-84Q-92-98-76-102Q-66-126-38-124Q-6-120-6-90Q-10-62-42-60H-78Q-96-66-96-84Z" fill="#ee7f3a"/>
        <path d="M-94-78Q-60-66-20-76Q-28-62-42-62H-78Q-92-66-94-78Z" fill="#ffd98a"/><path d="M-94-78Q-62-66-26-78" fill="none" stroke="#140f1c" stroke-width="4"/>
        <path d="M-80-74l4 8l5-7ZM-60-71l4 8l5-8Z" fill="#fff"/><path d="M-86-88h.1M-78-91h.1" stroke="#140f1c" stroke-width="5"/>
        <path class="eye-glow" d="M-52-98h10" stroke="#ff4b4b" stroke-width="22"/>
        <ellipse class="o eye" style="stroke-width:3" cx="-50" cy="-98" rx="10" ry="12" fill="#fff0a8"/><path d="M-53-104v12" stroke="#140f1c" stroke-width="5"/><path d="M-66-110L-42-116" stroke="#140f1c" stroke-width="4"/>
        <path class="o" d="M-10-108L8-114L-4-94L10-88L-8-82Z" fill="#ffb13b"/>`,

    stone_drake: () => `
        ${MonsterArt.limb('M44-44Q76-46 78-72', '#707a88', 16)}<path class="o" d="M62-78L66-102L84-108L96-92L92-72L76-64Z" fill="#8d97a3"/><path d="M76-104l2 16l12 4" fill="none" stroke="#5c6573" stroke-width="4"/>
        <path class="o" d="M-24-40L-30 0H-4L2-38ZM22-38L28 0H54L48-44Z" fill="#525b69"/>
        <path class="o" d="M-40-76L-34-106L-16-86ZM-18-88L-6-122L12-90ZM10-92L28-120L38-84ZM36-82L58-100L58-66Z" fill="#a9b2bd"/>
        <path class="o" d="M-52-72Q-8-102 46-80Q72-58 58-30Q4-18-44-28Q-62-46-52-72Z" fill="#808996"/>
        <path d="M-48-36Q4-46 60-40L56-30Q4-20-44-28Z" fill="#5f6876"/>
        <path d="M-20-78l8 14l-6 10l10 12M22-78l-4 14l10 8l-4 12M46-66l-6 12" fill="none" stroke="#ff9a3c" stroke-width="4"/>
        <path class="o" d="M-46-46L-54-10L-62 0H-26L-16-44ZM30-48L40-14L32 0H66L64-46Z" fill="#707a88"/>
        <path d="M-54 0v-5M-44 0v-5M-34 0v-5M40 0v-5M50 0v-5" stroke="#f1e6cf" stroke-width="4"/>
        <path class="o" d="M-44-92L-22-116L-24-84ZM-62-94L-52-120L-42-90Z" fill="#a9b2bd"/>
        <path class="o" d="M-90-52L-42-48L-38-34L-72-28Q-88-34-90-52Z" fill="#5f6876"/>
        <path class="o" d="M-102-70L-86-78L-72-96Q-44-104-28-84Q-22-58-42-44L-96-50Q-106-58-102-70Z" fill="#808996"/>
        <path d="M-92-52l5 9l5-9l6 9l5-8l6 8l5-7" fill="#f1e6cf" stroke="#140f1c" stroke-width="2"/>
        <path class="o" d="M-104-70L-100-86L-88-76Z" fill="#a9b2bd"/><path d="M-94-64h.1" stroke="#140f1c" stroke-width="6"/>
        <path class="eye-glow" d="M-68-76h14" stroke="#ff4b4b" stroke-width="14"/>
        <path class="o eye" style="stroke-width:2.5" d="M-74-78L-54-84Q-54-70-68-70Z" fill="#ffb13b"/><path d="M-78-81L-50-92" stroke="#140f1c" stroke-width="5"/>
        <path d="M-42-72l8 8l-6 8" fill="none" stroke="#ff9a3c" stroke-width="4"/>`,

    /** Stone scales for the dragon, hidden until it hardens. Each is [x, y, size, turn]. */
    stoneScales: (scales) => scales.map(([x, y, size, turn], index) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})"><g class="stone" style="transition-delay:${index * 45}ms">
        <path class="o" style="stroke-width:3" d="M-13-5L-5-12L9-10L14 2L5 11L-9 9Z" fill="#8f8a99"/><path d="M-8-4L-3-8L6-7" fill="none" stroke="#c3bfcc" stroke-width="3"/></g></g>`).join(''),

    ancient_dragon: () => `
        <path class="o" d="M-4-88L-20-182L-2-168L20-190L20-160L44-160L30-80Z" fill="#5a1c2e"/>
        ${MonsterArt.limb('M34-30Q72-22 74-6', '#8f2436', 18)}<path class="o" d="M64-8L84-26L86 0H62Z" fill="#e8b24a"/>
        <path class="o" d="M-18-40L-26-6L-38 0H-4L4-38Z" fill="#6b1a2b"/>
        <path class="o" d="M-6-104L4-118L12-100ZM14-100L28-112L32-92ZM34-90L50-98L48-76Z" fill="#e8b24a"/>
        <path class="o" d="M-36-86Q0-114 40-84Q64-50 48-18Q10-4-28-16Q-50-46-36-86Z" fill="#a82a3c"/>
        <path class="o" d="M-24-156L-6-150L-22-138ZM-28-134L-10-126L-26-116ZM-18-114L0-108L-14-98Z" fill="#e8b24a"/>
        <path class="o" d="M-42-54Q-74-98-52-138L-22-146Q-38-108 8-90Q0-58-42-54Z" fill="#a82a3c"/>
        <path d="M-52-134Q-72-98-42-56Q-46-36-30-18L-8-14Q-22-40-18-68Q-54-96-40-138Z" fill="#e6b676"/>
        <path d="M-58-116L-44-112M-59-98L-40-92M-53-80L-30-74M-44-62L-20-58M-41-44L-19-42M-36-28L-15-28" stroke="#a87440" stroke-width="4"/>
        <path class="o" d="M10-14Q4-52 34-54Q60-46 54-14L62 0H2ZM-40-44L-44-10L-58 0H-18L-12-40Z" fill="#8f2436"/>
        <path d="M-50 0v-6M-39 0v-6M-28 0v-6M12 0v-6M24 0v-6M36 0v-6" stroke="#f1e6cf" stroke-width="5"/>
        ${MonsterArt.stoneScales([[-28, -112, 0.9, 20], [-14, -92, 1, -10], [12, -80, 1.2, 15], [34, -66, 1, 40], [-4, -62, 1, -25], [28, -36, 1.1, 10], [44, -20, 0.8, 50], [16, -20, 0.8, -30], [-32, -30, 0.9, 0], [-38, -14, 0.7, 60]])}
        <g class="head" style="transform-origin:-28px -124px">
        <path class="o" d="M-46-160Q-34-190-6-194Q-16-172-26-150Z" fill="#c9b994"/>
        <path class="maw" d="M-92-128L-38-130L-36-108L-72-84Q-84-92-92-128Z" fill="#4a0f1c" opacity="0"/>
        <g class="jaw" style="transform-origin:-42px -118px"><path class="o" d="M-90-126L-46-128L-36-112L-74-104Q-88-110-90-126Z" fill="#8f2436"/></g>
        <path class="o" d="M-104-140Q-102-150-86-152L-68-168Q-36-178-20-154Q-14-134-36-122L-96-126Q-106-130-104-140Z" fill="#a82a3c"/>
        <path d="M-94-126l5 10l5-10l6 10l5-10l6 9l5-9l6 8l4-8" fill="#fff" stroke="#140f1c" stroke-width="2"/>
        <path class="o" d="M-34-160Q-16-184 14-182Q0-164-16-144Z" fill="#f1e6cf"/><path class="o" d="M-26-134L-4-138L-20-122Z" fill="#e8b24a"/>
        <path d="M-96-142h.1" stroke="#140f1c" stroke-width="6"/><path class="flicker" d="M-99-145Q-108-160-97-172Q-89-160-90-147Z" fill="#ff8c3a"/>
        <path class="eye-glow" d="M-66-150h14" stroke="#ff4b4b" stroke-width="16"/>
        <path class="o eye" style="stroke-width:2.5" d="M-72-150L-50-157Q-50-142-64-142Z" fill="#ffe27a"/><path d="M-76-153L-46-166" stroke="#140f1c" stroke-width="5"/>
        ${MonsterArt.stoneScales([[-86, -141, 0.7, 10], [-58, -166, 0.75, -20], [-32, -148, 0.9, 25]])}
        </g>
        <g class="wing"><path class="o" d="M12-84L34-194L48-172L80-176Q70-152 86-138Q72-126 84-106Q64-104 58-82Q42-90 28-66Z" fill="#c9414a"/>
        <path d="M36-182L85-138M34-168L83-107M30-150L57-84" stroke="#6b1a2b" stroke-width="5"/><path class="o" d="M12-84L30-196L40-188L24-72Z" fill="#8f2436"/></g>`
};

/* How big each one stands. "view" is the portrait frame for monsters taller than usual. */
const TALL_VIEW = '-120 -216 224 224';
Object.assign(ActorArt.enemies, {
    giant_spider: { scale: 0.8, draw: MonsterArt.giant_spider },
    web_weaver: { scale: 0.9, draw: MonsterArt.web_weaver },
    venox: { scale: 1, draw: MonsterArt.venox },
    large_spider: { scale: 0.95, draw: MonsterArt.large_spider },
    cave_bat: { scale: 0.85, draw: MonsterArt.cave_bat },
    giant_frog: { scale: 0.85, draw: MonsterArt.giant_frog },
    mutated_mushroom: { scale: 0.9, draw: MonsterArt.mutated_mushroom },
    miremaw: { scale: 0.87, draw: MonsterArt.miremaw, view: '-116 -170 228 178' },
    mountain_goat: { scale: 0.85, draw: MonsterArt.mountain_goat },
    mountain_lion: { scale: 0.95, draw: MonsterArt.mountain_lion },
    raging_grizzly: { scale: 1.1, draw: MonsterArt.raging_grizzly, view: '-112 -160 208 168' },
    twigling: { scale: 0.8, draw: MonsterArt.twigling, view: '-112 -160 208 168' },
    hollow_stag: { scale: 0.95, draw: MonsterArt.hollow_stag, view: TALL_VIEW },
    thornroot: { scale: 1, draw: MonsterArt.thornroot, view: TALL_VIEW },
    hill_giant_grunt: { scale: 0.95, draw: MonsterArt.hill_giant_grunt, view: '-112 -172 208 180' },
    moss_giant: { scale: 1, draw: MonsterArt.moss_giant, view: '-112 -172 208 180' },
    river_troll: { scale: 0.95, draw: MonsterArt.river_troll, view: '-112 -172 208 180' },
    gronk: { scale: 1.02, draw: MonsterArt.gronk, view: TALL_VIEW },
    flame_whelp: { scale: 0.75, draw: MonsterArt.flame_whelp },
    stone_drake: { scale: 0.95, draw: MonsterArt.stone_drake },
    ancient_dragon: { scale: 1.02, draw: MonsterArt.ancient_dragon, view: TALL_VIEW }
});
