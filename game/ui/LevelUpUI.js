/**
 * The moment of reaching a new level: the hero raises their weapon in a burst of light, and what was gained is listed.
 * It moves on by itself, or at a tap. How everything moves is in css/theme.css, under "Reaching a new level".
 */
class LevelUpUI {
    static SHOW_MS = 3000;
    static LEAVE_MS = 350;
    /** A second tap on the button that led here must not skip it. */
    static TAP_GUARD_MS = 500;

    constructor(ui) { this.ui = ui; }

    /** `gains` lists what the level gave, as HTML. */
    render({ level, gains, onDone }) {
        this.ui.clearMainArea();
        const screen = document.createElement('div');
        screen.id = 'level-up-screen';
        screen.className = 'area-transition-container';
        screen.innerHTML = `
            ${this.draw()}
            <div class="level-words" role="status">
                <h2>Level ${level}!</h2>
                <ul class="level-gains">${gains.map((gain, i) => `<li style="--late: ${i * 0.15}s">${gain}</li>`).join('')}</ul>
            </div>`;
        this.ui.mainContent.append(screen);

        const leave = () => {
            if (!screen.isConnected || screen.classList.contains('is-leaving')) return;
            // Waits while the player has the bag or another window open on top.
            if (this.ui.panels.current || document.querySelector('dialog[open]')) {
                setTimeout(leave, 300);
                return;
            }
            screen.classList.add('is-leaving');
            setTimeout(() => { if (screen.isConnected) onDone(); }, LevelUpUI.LEAVE_MS);
        };
        const shownAt = performance.now();
        screen.onclick = () => { if (performance.now() - shownAt > LevelUpUI.TAP_GUARD_MS) leave(); };
        setTimeout(leave, LevelUpUI.SHOW_MS);
    }

    draw() {
        const { game } = this.ui;
        const X = 225, FLOOR = 200;
        const { defs, body } = AreaArt.backdrop(game.currentArea, 'level-sky', FLOOR);
        const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-26-330H26Z" transform="rotate(${i * 30})"/>`).join('');
        const sparks = [[-92, 1.1, 5], [-66, 0.7, 4], [-44, 1.5, 6], [-24, 0.9, 4], [22, 1.3, 5], [46, 0.75, 6], [70, 1.6, 4], [96, 1, 5]].map(([x, late, r]) =>
            `<path class="level-spark" style="--late:${late}s" d="M${x} ${-r * 2}Q${x} 0 ${x + r * 2} 0Q${x} 0 ${x} ${r * 2}Q${x} 0 ${x - r * 2} 0Q${x} 0 ${x} ${-r * 2}Z"/>`).join('');
        return SceneArt.frame('level-scene', `${defs}
            <radialGradient id="level-light"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#f0b84a" stop-opacity=".6"/><stop offset="1" stop-color="#f0b84a" stop-opacity="0"/></radialGradient>
            <linearGradient id="level-pillar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0"/><stop offset="1" stop-color="#ffe9a8" stop-opacity=".85"/></linearGradient>`, `
            ${body}
            <path class="level-dusk" d="M0 0H450V230H0Z" fill="#0d090c" stroke="none"/>
            <g transform="translate(${X} ${FLOOR - 66})" stroke="none">
                <g class="level-rays"><g class="level-spin" fill="#ffd97a">${rays}</g></g>
                <circle class="level-glow" r="120" fill="url(#level-light)"/>
            </g>
            <g transform="translate(${X} ${FLOOR})" stroke="none">
                <path class="level-beam" d="M-44-200H44L54 6H-54Z" fill="url(#level-pillar)"/>
                <ellipse class="level-ring" rx="150" ry="24" fill="none" stroke="#ffe9a8" stroke-width="5"/>
                <ellipse class="level-ring is-second" rx="150" ry="24" fill="none" stroke="#ffc65a" stroke-width="4"/>
            </g>
            <g transform="translate(${X} ${FLOOR}) scale(1.2)"><g class="level-hero">${SceneArt.hero(game.player, [])}</g></g>
            <g transform="translate(${X} ${FLOOR - 8})" fill="#ffe27a" stroke="none">${sparks}</g>
            <path class="level-flash" d="M0 0H450V230H0Z" fill="#fff3cf" stroke="none"/>`, 230);
    }
}
