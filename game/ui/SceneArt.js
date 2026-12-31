/**
 * Pieces shared by the drawings at the top of the event screens: the relic room, camp, shrine and treasure.
 * A drawing is 450 wide and usually 190 high. How each one moves is in css/theme.css, under the name of its class.
 */
const SceneArt = {
    INK: '#140f1c',

    /** The frame around a drawing. `name` is its class, and `defs` holds any gradients. */
    frame: (name, defs, body, height = 190) => `
        <svg class="event-scene ${name}" viewBox="0 0 450 ${height}" aria-hidden="true">
            <defs>${defs}</defs>
            <g stroke="${SceneArt.INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${body}</g>
        </svg>`,

    fade: (id, from, to) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`,

    /** The hero in their current gear, with their feet at 0,0. `hide` lists slots to leave out. */
    hero(player, hide = ['weapon']) {
        const gear = { ...HeroArt.gearOf(player), ...Object.fromEntries(hide.map(slot => [slot, null])) };
        return `<g stroke="none"><ellipse cy="2" rx="28" ry="4" fill="${SceneArt.INK}" opacity=".5"/><g transform="scale(.62)">${HeroArt.draw(gear)}</g></g>`;
    },

    torch: (x) => IconPen.shape(`M${x - 4} 96H${x + 4}L${x + 2} 118H${x - 2}Z`, '#b97d47') +
        `<g class="scene-flame" style="transform-origin:${x}px 96px"><path d="M${x} 96q-12-8-5-20q1 6 5 7q-1-9 4-15q1 8 5 13q5 10-9 15Z" fill="#ff8c3a"/><path d="M${x} 95q-6-5-2-11q3 3 4 0q5 7-2 11Z" fill="#ffe27a"/></g>`
};
