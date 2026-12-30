/**
 * Flat SVG artwork for the combat stage.
 *
 * Every actor is drawn with its feet at 0,0. The player faces right, enemies face left. The player is in HeroArt.js.
 * The other monsters are in MonsterArt.js. To add one, add an entry to ActorArt.enemies using its id from data/monsters.
 * Monsters without an entry are drawn as a shadowy placeholder.
 */
const ActorArt = {
    wolf({ body, head, light, dark, tip, eye, scar = false }) {
        return `
        <g class="tail">
            <path class="o" d="M44-66Q88-76 86-128Q70-116 66-104Q62-90 36-82Z" fill="${body}"/>
            <path d="M86-128Q72-118 68-106L80-102Z" fill="${tip}"/>
        </g>
        <path class="o" d="M30-48L44-24L34 0H52L68-30L56-62ZM-18-44L-22 0H-4L2-42Z" fill="${dark}"/>
        <path class="o" d="M-48-78Q-20-112 20-92Q62-90 64-58Q52-30 22-38Q-8-28-40-42Z" fill="${body}"/>
        <path d="M-30-46Q-4-58 22-40Q-8-30-38-42Z" fill="${light}"/>
        <path class="o" d="M32-46L40-20L24 0H42L62-22L56-52ZM-40-48L-52-2H-32L-20-46Z" fill="${body}"/>
        <path d="M-52-2l-6 2M-46-2v3M-38-2v3M24 0l-5 2M31 0v3" stroke="#140f1c" stroke-width="3"/>
        <path class="o" d="M-28-100L-20-118L-12-96L2-108L2-88L20-98L14-78Q-10-60-36-62Z" fill="${light}"/>
        <path class="o" d="M-56-72L-92-60L-84-48L-48-52Z" fill="${dark}"/>
        <path d="M-86-60l4 9l5-8l5 8l6-8" fill="#f1e6cf" stroke="#140f1c" stroke-width="2"/>
        <path class="o" d="M-40-116L-32-142L-20-108Z" fill="${dark}"/>
        <path class="o" d="M-66-108Q-42-126-22-106Q-10-84-30-66Q-48-58-60-66L-98-68Q-104-78-92-82L-72-90Z" fill="${head}"/>
        <path class="o" d="M-60-110L-62-142L-40-114Z" fill="${head}"/>
        <path d="M-57-116L-58-132L-47-116Z" fill="#8f2f45"/>
        <ellipse class="o" cx="-97" cy="-76" rx="7" ry="6" fill="#140f1c"/>
        <path class="eye-glow" d="M-80-93h30" stroke="#ff4b4b" stroke-width="12"/>
        <path class="o eye" style="stroke-width:2.5" d="M-72-92L-56-98Q-56-86-66-86Z" fill="${eye}"/>
        <path d="M-72-102L-52-105" stroke="#140f1c" stroke-width="4"/>
        ${scar ? '<path d="M-68-110L-52-80" stroke="#f1e6cf" stroke-width="3"/>' : ''}`;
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
            scale: 1,
            draw: () => ActorArt.wolf({ body: '#9aa1bb', head: '#aeb4cb', light: '#c9cddd', dark: '#666d89', tip: '#e3e6f0', eye: '#f6d65b', scar: true })
        },
        wolf: {
            scale: 0.86,
            draw: () => ActorArt.wolf({ body: '#8a6f5c', head: '#9c7f69', light: '#c9ae8f', dark: '#5b4638', tip: '#d9c4a5', eye: '#f6d65b' })
        },
        wolf_pup: {
            scale: 0.6,
            draw: () => ActorArt.wolf({ body: '#a98f78', head: '#bba188', light: '#e0cbaa', dark: '#7a6350', tip: '#eadabd', eye: '#8fd0e0' })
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
        spider_cave: { sky: '#241d38', moon: 'none', far: '#352b52', near: '#221a33', ground: '#40364f' },
        wolf_den: { sky: '#2a2140', moon: '#e9dfc4', far: '#3a2d55', near: '#241b36', ground: '#4a3b4f' },
        blighted_swamp: { sky: '#1f3036', moon: '#b9cf8f', far: '#2b4545', near: '#1a2c2e', ground: '#3f4a34' },
        grizzly_hills: { sky: '#3a3350', moon: '#f0c98a', far: '#574a5c', near: '#35293a', ground: '#5a4638' },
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
