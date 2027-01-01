/**
 * Flat SVG artwork for the combat stage.
 *
 * Every actor is drawn with its feet at 0,0. The player faces right, enemies face left. The player is in HeroArt.js.
 * The other monsters are in MonsterArt.js. To add one, add an entry to ActorArt.enemies using its id from data/monsters.
 * Monsters without an entry are drawn as a shadowy placeholder.
 */
const ActorArt = {
    /**
     * A wolf whose body reads as one smooth shape: every outline is drawn before any colour, which hides the joins.
     * The parts of "body" must all run clockwise, or holes appear where they overlap.
     */
    joined({ coat, dark, far, tail, tip, tipColor, body, details }) {
        const outline = 'stroke="#140f1c" stroke-width="10" stroke-linejoin="round"';
        return `
        <path class="o" d="${far}" fill="${dark}"/>
        <g class="tail"><path d="${tail}" ${outline}/></g>
        <path d="${body.join('')}" ${outline}/>
        <g class="tail"><path d="${tail}" fill="${coat}"/><path d="${tip}" fill="${tipColor}"/></g>
        <path d="${body.join('')}" fill="${coat}"/>
        ${details}`;
    },

    wolf() {
        const LIGHT = '#c9ae8f', SHADE = '#6c5344';
        return ActorArt.joined({
            coat: '#8f735f', dark: '#5b4638', tipColor: '#d9c4a5',
            far: 'M-16-48Q-6-26-10-11L-7 0H-30Q-30-7-22-10Q-20-26-26-44ZM48-56Q75-43 73-28L64-12L66 0H44Q44-8 53-11L56-24Q46-36 38-46ZM-46-102L-36-134L-20-96Z',
            tail: 'M36-66Q80-62 94-104Q72-105 60-92Q50-82 28-84Z',
            tip: 'M94-104Q78-105 68-99L72-92L79-96L82-85Q90-93 94-104Z',
            body: [
                'M-42-82Q-18-98 14-90Q54-90 62-60Q60-44 48-41Q30-40 14-46Q-8-35-36-44Q-52-60-42-82Z', // Body
                'M-34-104Q-14-107 0-114Q-1-104-6-98Q8-97 22-101Q17-89 4-80L-14-50L-44-50Q-56-64-50-78Z', // Neck
                'M-66-100Q-46-117-26-100Q-14-80-32-58Q-46-50-60-56L-93-56Q-106-65-94-75L-74-83Z', // Head
                'M-62-97L-66-133L-36-106Z', // Ear
                'M-43-58Q-20-60-17-46Q-21-26-28-11L-27 0H-53Q-53-8-44-11Q-41-26-46-44Z', // Front leg
                'M24-60Q54-68 61-46Q63-34 51-24L45-11L46 0H20Q20-8 30-11L35-25Q22-38 24-60Z' // Back leg
            ],
            details: `
        <path d="M-14-46Q4-56 24-46Q4-38-14-40Z" fill="${LIGHT}"/>
        <path d="M-22-96Q-10-84-4-72L-14-70L-12-56L-24-60L-32-46L-40-54L-48-52Q-52-56-50-58Q-32-50-24-68Q-18-82-22-96Z" fill="${LIGHT}"/>
        <path d="M-95-58Q-102-66-92-73Q-76-68-58-70Q-42-68-33-58Q-46-50-60-56Z" fill="${LIGHT}"/>
        <path d="M-18-44Q-21-28-27-14M26-56Q23-40 35-27M-6-98L-13-91" fill="none" stroke="${SHADE}" stroke-width="4"/>
        <path d="M-59-103L-61-121L-46-107Z" fill="#7a2c3c"/>
        <path d="M-84-62l4 9l5-9ZM-71-62l3 7l4-7Z" fill="#fff" stroke="#140f1c" stroke-width="2"/>
        <path d="M-95-63Q-74-60-54-65" fill="none" stroke="#140f1c" stroke-width="4"/>
        <path d="M-48-2v-4M-39-2v-4M26-2v-4M35-2v-4" stroke="#140f1c" stroke-width="3"/>
        <ellipse class="o" cx="-97" cy="-70" rx="7" ry="6" fill="#140f1c"/>
        <path class="eye-glow" d="M-80-86h30" stroke="#ff4b4b" stroke-width="12"/>
        <path class="o eye" style="stroke-width:2.5" d="M-74-85L-55-92Q-56-79-67-78Z" fill="#f6d65b"/><path d="M-66-87v6" stroke="#140f1c" stroke-width="3"/>
        <path d="M-76-90L-53-99" stroke="#140f1c" stroke-width="4"/>`
        });
    },

    /** All head, ears and paws. */
    wolf_pup() {
        const LIGHT = '#e6d3b6', SHADE = '#8a7059';
        return ActorArt.joined({
            coat: '#b39a82', dark: '#7a6350', tipColor: '#eadabd',
            far: 'M-14-34L-3-12L-1 0H-24Q-24-8-15-11L-24-30ZM36-42Q60-32 57-20L51-12L53 0H32Q32-8 41-11L34-26ZM-36-108L-16-148L-4-96Z',
            tail: 'M30-46Q64-50 70-94Q50-90 41-77Q34-66 20-64Z',
            tip: 'M70-94Q55-91 47-83L53-77L58-82L64-73Q69-83 70-94Z',
            body: [
                'M-32-62Q-8-76 18-69Q46-67 50-42Q48-27 34-25Q10-20-24-27Q-44-42-32-62Z', // Body
                'M-34-100L-2-76L4-50L-28-32L-46-44Z', // Neck
                'M-76-98Q-50-127-18-106Q4-80-18-52Q-38-36-62-45L-92-46Q-107-55-96-66L-84-74Z', // Head
                'M-66-102L-80-148Q-48-142-34-112Z', // Ear
                'M-36-42Q-12-44-10-29L-15-12L-14 0H-43Q-43-9-34-12L-38-28Z', // Front leg
                'M14-46Q44-50 48-31L40-12L42 0H13Q13-9 24-12L17-27Z' // Back leg
            ],
            details: `
        <path d="M-12-28Q4-36 18-26Q4-22-12-25Z" fill="${LIGHT}"/>
        <path d="M-6-76L4-64L-4-58L2-46L-10-46L-14-34L-26-40L-38-34L-44-41Q-22-42-12-58Q-5-68-6-76Z" fill="${LIGHT}"/>
        <path d="M-94-48Q-103-56-94-64Q-76-64-60-62Q-40-60-30-46Q-46-38-62-45Z" fill="${LIGHT}"/>
        <path d="M-11-28L-17-14M17-42Q14-32 21-20" fill="none" stroke="${SHADE}" stroke-width="4"/>
        <path d="M-62-106L-71-136Q-52-130-44-112Z" fill="#a8505a"/>
        <path d="M-82-52l4 8l4-9Z" fill="#fff" stroke="#140f1c" stroke-width="2"/>
        <path d="M-95-53Q-78-50-64-57" fill="none" stroke="#140f1c" stroke-width="4"/>
        <path d="M-37-2v-4M-28-2v-4M20-2v-4M29-2v-4" stroke="#140f1c" stroke-width="3"/>
        <ellipse class="o" cx="-97" cy="-62" rx="7" ry="6" fill="#140f1c"/>
        <path class="eye-glow" d="M-74-81h24" stroke="#ff4b4b" stroke-width="16"/>
        <ellipse class="o eye" style="stroke-width:3" cx="-62" cy="-80" rx="9" ry="10" fill="#8fd0e0"/><ellipse cx="-64" cy="-79" rx="4" ry="6" fill="#140f1c"/><circle cx="-66" cy="-82" r="2" fill="#fff"/>
        <path d="M-75-92L-52-98" stroke="#140f1c" stroke-width="4"/>`
        });
    },

    /** The leader of the wolves. */
    silverfang() {
        const LIGHT = '#ced3e2', SHADE = '#7f86a3';
        return ActorArt.joined({
            coat: '#a3aac4', dark: '#666d89', tipColor: '#eef0f7',
            far: 'M-16-48Q-5-26-9-11L-6 0H-30Q-30-7-21-10Q-19-26-26-44ZM50-58Q78-44 76-28L67-12L69 0H46Q46-8 55-11L59-24Q48-36 40-46ZM-42-114L-30-148L-16-106Z',
            tail: 'M36-70Q86-74 92-130Q72-122 64-106Q54-90 28-88Z',
            tip: 'M92-130Q72-122 64-106L71-101L75-108L81-101Q90-114 92-130Z',
            body: [
                'M-44-84Q-20-106 16-95Q58-94 65-62Q64-44 50-40Q32-34 14-41Q-8-32-38-42Q-54-60-44-84Z', // Body
                'M-30-114Q-10-118 5-127Q3-116-3-108Q12-109 27-115Q23-103 15-96Q28-95 43-100Q32-84 10-70L-20-50L-48-50Q-56-66-50-82Z', // Neck and mane
                'M-64-108Q-42-126-22-108Q-10-84-28-64Q-44-56-58-64L-96-68Q-104-77-92-83L-72-91Z', // Head
                'M-60-106L-60-146L-32-114Z', // Ear
                'M-46-72L-36-46L-72-43Q-84-44-85-55Z', // Jaw
                'M-44-60Q-18-64-14-46Q-18-26-27-12L-25 0H-54Q-54-8-44-11Q-40-26-46-44Z', // Front leg
                'M22-62Q56-72 64-48Q67-34 53-24L47-11L49 0H20Q20-8 31-11L36-25Q20-38 22-62Z' // Back leg
            ],
            details: `
        <path d="M-16-44Q4-54 24-43Q20-38 14-41Q0-35-16-37Z" fill="${LIGHT}"/>
        <path d="M-20-106L-8-98L-10-89L4-84L-4-74L4-63L-10-60L-12-47L-24-54L-34-43L-40-56L-50-54Q-52-60-50-64Q-30-54-20-74Q-14-90-20-106Z" fill="${LIGHT}"/>
        <path d="M-15-44Q-19-28-26-14M24-58Q21-40 35-27M-3-108L-10-101M15-96L7-90" fill="none" stroke="${SHADE}" stroke-width="4"/>
        <path d="M-96-68Q-103-76-94-81Q-76-76-56-76Q-40-74-30-63Q-44-56-58-64Z" fill="${LIGHT}"/>
        <path d="M-56-114L-56-133L-43-116Z" fill="#8f2f45"/>
        <path d="M-93-67L-58-63L-50-60L-82-53Z" fill="#5a2338" stroke="#140f1c" stroke-width="4" stroke-linejoin="round"/>
        <path d="M-91-68l3 11l6-9l5 7l5-6ZM-79-53l3-8l5 6Z" fill="#fff"/>
        <path d="M-48-2v-4M-39-2v-4M26-2v-4M35-2v-4" stroke="#140f1c" stroke-width="3"/>
        <ellipse class="o" cx="-97" cy="-77" rx="7" ry="6" fill="#140f1c"/>
        <path class="eye-glow" d="M-80-93h30" stroke="#ff4b4b" stroke-width="12"/>
        <path class="o eye" style="stroke-width:2.5" d="M-74-93L-53-100Q-54-87-65-86Z" fill="#f6d65b"/><path d="M-65-95L-64-88" stroke="#140f1c" stroke-width="3"/>
        <path d="M-77-97L-50-107" stroke="#140f1c" stroke-width="5"/>`
        });
    },

    placeholder() {
        return `
        <path class="o" d="M-52 0Q-60-70-38-108Q-18-140 10-132Q48-122 54-62Q56-26 62 0L44-9L30 0L14-9L-2 0L-18-9L-34 0Z" fill="#3b3352"/>
        <path d="M18-128Q48-112 52-60Q54-26 58-3L44-9L34-3Q40-70 18-128Z" fill="#2d2743"/>
        <path class="o" d="M-46-66Q-74-62-82-38L-72-42L-70-32L-62-41L-54-34Q-46-44-40-50Z" fill="#4a4166"/>
        <path class="eye-glow" d="M-34-96h36" stroke="#ff4b4b" stroke-width="16"/>
        <path class="eye" d="M-34-102L-18-94L-32-89ZM-4-94L12-102L10-89Z" fill="#f6d65b"/>
        <path d="M-24-74l6 5l6-5l6 5l6-5" fill="none" stroke="#140f1c" stroke-width="4"/>`;
    },

    enemies: {
        silverfang: {
            scale: 0.92,
            draw: () => ActorArt.silverfang()
        },
        wolf: {
            scale: 0.86,
            draw: () => ActorArt.wolf()
        },
        wolf_pup: {
            scale: 0.6,
            draw: () => ActorArt.wolf_pup()
        }
    },

    /** The art for a monster id: { scale, draw(), isPlaceholder }. */
    forEnemy(monsterId) {
        if (this.enemies[monsterId]) return this.enemies[monsterId];
        const monster = MONSTERS[monsterId];
        const isBoss = monster?.isBoss || monster?.isMiniBoss;
        return { scale: isBoss ? 1.15 : 0.9, draw: this.placeholder, isPlaceholder: true };
    },

    /** A small still picture for cards, or null if the monster has no art of its own yet. */
    portrait(monsterId) {
        const art = this.enemies[monsterId];
        if (!art) return null;
        return `<svg class="actor-portrait" viewBox="${art.view || '-112 -152 208 160'}" aria-hidden="true">${art.draw()}</svg>`;
    },

    /** Scenery colours for each area. */
    areas: {
        spider_cave: { sky: '#5d4a39', moon: 'none', far: '#7a624a', near: '#48382a', ground: '#8a6c4c' },
        wolf_den: { sky: '#41525a', moon: '#f1e3bd', far: '#5b6f72', near: '#36463f', ground: '#75603f' },
        blighted_swamp: { sky: '#1f3036', moon: '#b9cf8f', far: '#2b4545', near: '#1a2c2e', ground: '#3f4a34' },
        grizzly_hills: { sky: '#6b5a48', moon: '#f5cf8c', far: '#8a6d4d', near: '#4e3c2a', ground: '#7a5a3a' },
        giants_pass: { sky: '#2b3b55', moon: '#dfe9ee', far: '#4a5f7c', near: '#2b3850', ground: '#5c6474' },
        twisted_forest: { sky: '#1d2f33', moon: '#cfdca6', far: '#28463f', near: '#172925', ground: '#3b3f2c' },
        dragon_peak: { sky: '#3b1a2a', moon: '#f08a4b', far: '#5a2532', near: '#2c131f', ground: '#4d2f33' }
    },

    scene(areaId) {
        const c = this.areas[areaId] || this.areas.wolf_den;
        return `
        <svg class="scene-back" viewBox="0 0 360 400" preserveAspectRatio="xMidYMax slice">
            <rect width="360" height="400" fill="${c.sky}"/>
            ${c.moon === 'none' ? '' : `<circle cx="272" cy="150" r="40" fill="${c.moon}"/><circle cx="258" cy="141" r="37" fill="${c.sky}" opacity=".22"/>`}
            <path d="M0 250L40 160L70 215L120 110L170 225L215 165L260 240L320 140L360 210V400H0Z" fill="${c.far}"/>
            <path d="M0 300Q50 225 105 285Q150 240 200 300Q260 230 360 290V400H0Z" fill="${c.near}"/>
            <path d="M0 345Q180 318 360 345V400H0Z" fill="${c.ground}" stroke="#140f1c" stroke-width="5"/>
            <path d="M30 370q20-6 40 0M250 362q25-7 50 2M160 385h35" stroke="${c.near}" stroke-width="5" fill="none" stroke-linecap="round"/>
        </svg>`;
    }
};
