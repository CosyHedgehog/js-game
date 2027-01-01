/**
 * The end of a run. In defeat the hero falls, a grave rises and their soul drifts up to the moon.
 * In victory the hero finds the dead dragon's hoard and reaches for its crown. Then the dragon's eye opens, and all goes black.
 * How everything moves is in css/theme.css, under "End of the run".
 */
class EndUI {
    static FLOOR = 196;
    /** The victory scenes, and when each one cuts to black. `seamless` ones carry straight on from the fight, with no loot in between. */
    static VICTORIES = {
        hoard: { cutMs: 6500, lines: ['You have defeated the Ancient Dragon.', '...or have you?'] },
        curse: { cutMs: 8600, lines: ['The Ancient Dragon is dead.', 'Long live the dragon.'], seamless: true }
    };
    /** The one that plays. The debug menu changes this for a moment to show the other. */
    static CHOSEN = 'curse';
    static victory = EndUI.CHOSEN;
    static TAP_GUARD_MS = 500; // The tap that led here must not skip the scene.
    static FADE_MS = 500; // Matches .body-fade-out and .body-fade-in.

    constructor(ui) { this.ui = ui; }

    render(win) {
        const scene = win ? EndUI.VICTORIES[EndUI.victory] : null;
        const backdrop = document.createElement('div');
        backdrop.className = 'escape-backdrop';
        const container = document.createElement('div');
        container.className = `game-over-container ${win ? `is-victory is-${EndUI.victory}` : 'is-defeat'}`;
        if (win) container.style.setProperty('--cut', `${scene.cutMs}ms`);
        container.setAttribute('role', 'dialog');
        container.setAttribute('aria-labelledby', 'end-title');
        const [title, lines] = win
            ? ['Victory', scene.lines]
            : ['Game Over', ['Your journey has come to an end...', 'Better luck on your next adventure!']];
        container.innerHTML = `
            ${!win ? this.drawDefeat() : EndUI.victory === 'curse' ? EndCurse.draw(this.ui.game.player) : this.drawHoard()}
            ${win ? '<p class="end-skip">Tap to skip</p>' : ''}
            <div class="end-words">
                ${!win ? '' : EndUI.victory === 'curse' ? EndCurse.watcher() : `<svg class="end-watcher" viewBox="-34 -20 68 40" aria-hidden="true">${this.eye()}</svg>`}
                <h2 id="end-title">${title}</h2>
                ${lines.map(line => `<p>${line}</p>`).join('')}
                <button type="button" id="play-again-button">Play Again</button>
            </div>`;
        if (!scene?.seamless) document.body.append(backdrop);
        document.body.append(container);
        container.querySelector('button').onclick = ({ currentTarget }) => {
            currentTarget.disabled = true;
            this.playAgain();
        };
        if (win) this.letSkip(container, scene.cutMs);
    }

    /** A tap during the victory scene jumps to where it cuts to black. */
    letSkip(container, cutMs) {
        const shownAt = performance.now();
        container.onclick = () => {
            const shownFor = performance.now() - shownAt;
            if (shownFor < EndUI.TAP_GUARD_MS || shownFor >= cutMs) return;
            container.onclick = null;
            container.getAnimations({ subtree: true }).forEach(animation => { animation.currentTime = cutMs; });
        };
    }

    playAgain() {
        document.body.classList.add('body-fade-out');
        setTimeout(() => {
            document.querySelectorAll('.escape-backdrop, .game-over-container').forEach(element => element.remove());
            window.game = new Game();
            window.game.start();
            document.body.classList.replace('body-fade-out', 'body-fade-in');
            setTimeout(() => document.body.classList.remove('body-fade-in'), EndUI.FADE_MS);
        }, EndUI.FADE_MS);
    }

    /** Dust thrown up where something heavy lands. */
    dust(x, y, width, colour) {
        return `<g transform="translate(${x} ${y})" stroke="none" fill="${colour}">${[-1, -0.55, 0.55, 1].map(side =>
            `<circle class="end-dust" style="--drift:${side * width}px" cx="${side * width * 0.5}" r="${13 - Math.abs(side) * 4}"/>`).join('')}</g>`;
    }

    drawDefeat() {
        const { shape, flat, line } = IconPen;
        const { player } = this.ui.game;
        const INK = SceneArt.INK, FLOOR = EndUI.FLOOR, X = 225;
        const gear = HeroArt.gearOf(player);

        const stars = [[30, 24], [66, 58], [98, 20], [136, 44], [158, 14], [300, 20], [318, 58], [352, 26], [396, 48], [428, 18], [22, 84], [436, 86]]
            .map(([x, y], i) => `<circle class="camp-star" style="animation-delay:-${i * 0.7}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.9}" fill="#f4ecd8"/>`).join('');
        const hills = flat('M0 160Q70 118 150 148T300 142T450 134V230H0Z', '#252c48') + flat('M0 176Q110 148 220 170T450 160V230H0Z', '#1d2338');
        const tree = (colour, grow) => [['M372 204Q382 160 372 122', 15], ['M374 152Q394 138 400 108', 8], ['M373 136Q350 122 342 98', 7], ['M372 124Q378 100 368 78', 6], ['M396 122Q410 116 416 100', 4], ['M350 112Q338 110 328 114', 4]]
            .map(([d, width]) => line(d, colour, width + grow)).join('');
        const oldGrave = (x, scale, lean) => `<g transform="translate(${x} ${FLOOR - 2}) rotate(${lean}) scale(${scale})">${shape('M-5 4V-22H-18V-32H-5V-46H5V-32H18V-22H5V4Z', '#4d5670')}</g>`;
        const grave = shape('M-32 8V-46Q-32-78 0-78Q32-78 32-46V8Z', '#8b93a8') + flat('M10-75Q30-70 30-46V6H18V-46Q18-66 10-75Z', '#6b7389') +
            '<text y="-36" text-anchor="middle" fill="#3b4259" stroke="none" style="font: 700 21px var(--display)">RIP</text>' +
            line('M-18-24H14M-12-15H8', '#5a627a', 3) + line('M-31-54L-20-48L-22-38L-14-32', '#4b536a', 2.5);
        const raven = shape('M-2-3L26-1L10-12Q6-24-8-22Q-16-22-18-15L-28-11L-17-9Q-12 0-2-3Z', '#2b2f45') + `<g class="end-raven-wing">${shape('M-4-15Q10-22 22-3Q6-2-4-15Z', '#3c4260')}</g>` +
            '<circle cx="-12" cy="-16" r="1.800" fill="#ffd65a" stroke="none"/>' + line('M-3-3V2M3-3V2', INK, 2);
        const flower = line('M0 4V-12', '#4f8f6b', 3) + [0, 72, 144, 216, 288].map(turn => `<circle cx="0" cy="-19" r="4" fill="#d8434b" stroke="${INK}" stroke-width="1.500" transform="rotate(${turn} 0 -14)"/>`).join('') + '<circle cy="-14" r="3" fill="#e8b24a" stroke="none"/>';
        const fog = [[90, 206, 130, 0], [330, 212, 150, 3], [210, 222, 170, 6]].map(([x, y, width, late]) =>
            `<ellipse class="end-fog" style="animation-delay:-${late}s" cx="${x}" cy="${y}" rx="${width}" ry="13" fill="#aebbe0" opacity=".16"/>`).join('');
        const wisps = [[-46, 0], [-20, 1.3], [24, 0.6], [48, 2]].map(([x, late]) => `<circle class="end-wisp" style="--late:${late}s" cx="${x}" cy="-10" r="3" fill="#c9e6ff"/>`).join('');
        const halo = (colour, width) => `<ellipse cx="2" cy="-107" rx="15" ry="4.500" fill="none" stroke="${colour}" stroke-width="${width}"/>`;

        return SceneArt.frame('end-scene', `
            ${SceneArt.fade('end-night', '#10142b', '#46507c')}
            ${SceneArt.fade('end-soul-fade', '#fff', '#000')}
            <mask id="end-soul-mask" maskUnits="userSpaceOnUse" x="-90" y="-210" width="180" height="230"><path d="M-90-210H90V-62H-90Z" fill="#fff"/><path d="M-90-62.500H90V-4H-90Z" fill="url(#end-soul-fade)"/></mask>
            <filter id="end-ghost" color-interpolation-filters="sRGB"><feColorMatrix values=".28 .36 .10 0 .30  .28 .38 .10 0 .40  .22 .32 .16 0 .55  0 0 0 1 0"/></filter>
            <radialGradient id="end-moonlight"><stop offset=".3" stop-color="#dfe9ff" stop-opacity=".55"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/></radialGradient>
            <clipPath id="end-ground"><path d="M0 0H450V${FLOOR + 3}H0Z"/></clipPath>`, `
            <g stroke="none">
                <path d="M0 0H450V230H0Z" fill="url(#end-night)"/>${stars}
                <circle class="end-moonlight" cx="${X}" cy="76" r="118" fill="url(#end-moonlight)"/>
                <circle cx="${X}" cy="76" r="54" fill="#f4ecd8"/><circle cx="196" cy="58" r="8" fill="#d9cfb4"/><circle cx="252" cy="100" r="6" fill="#d9cfb4"/><circle cx="256" cy="50" r="5" fill="#d9cfb4"/>
                ${hills}
            </g>
            ${tree(INK, 5)}${tree('#39324a', 0)}
            <path d="M-4 ${FLOOR - 6}Q110 ${FLOOR - 12} 225 ${FLOOR - 4}T454 ${FLOOR - 8}V236H-4Z" fill="#2f3d3a"/>
            ${oldGrave(64, 1, -7)}${oldGrave(122, 0.75, 6)}
            <g clip-path="url(#end-ground)"><g transform="translate(${X} ${FLOOR})"><g class="end-grave">${grave}</g></g></g>
            <g transform="translate(${X + 48} ${FLOOR - 42})" stroke="none"><g class="end-blade"><g transform="rotate(188) scale(.62)">${HeroArt.weapon(gear.weapon)}</g></g></g>
            <path class="end-mound" d="M176 ${FLOOR + 5}Q186 ${FLOOR - 5} 206 ${FLOOR - 1}Q226 ${FLOOR - 8} 246 ${FLOOR - 1}Q270 ${FLOOR - 7} 288 ${FLOOR + 5}Z" fill="#40524a"/>
            <g transform="translate(186 ${FLOOR + 3})"><g class="end-flower">${flower}</g></g>
            ${this.dust(X, FLOOR, 52, '#8fa097')}
            <g transform="translate(${X + 50} ${FLOOR + 4})" stroke="none"><g class="end-fall"><g transform="scale(.68)">${HeroArt.draw(gear)}</g></g></g>
            <g transform="translate(${X} ${FLOOR})" stroke="none">${wisps}</g>
            <g transform="translate(${X} 132)" stroke="none">
                <g class="end-soul"><g class="end-float">
                    <g transform="scale(.62)"><g mask="url(#end-soul-mask)"><g filter="url(#end-ghost)">${HeroArt.draw({ ...gear, weapon: null, shield: null })}</g></g></g>
                    ${halo(INK, 6.5)}${halo('#ffe27a', 3)}
                </g></g>
            </g>
            <g transform="translate(338 100)"><g class="end-raven">${raven}</g></g>
            <g stroke="none">${fog}</g>`, 230);
    }

    /** The dragon's open eye, centred on 0,0. */
    eye() {
        return `<path d="M-25 3Q-10-15 8-13Q20-10 25 1Q10 13-6 12Q-18 10-25 3Z" fill="#ffc22e" stroke="${SceneArt.INK}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M-13 1Q-2-9 10-7Q16-2 12 5Q0 11-13 1Z" fill="#ff6a1f"/><path d="M1-12Q7 0 1 11Q-5 0 1-12Z" fill="${SceneArt.INK}"/><circle cx="-6" cy="-5" r="2.200" fill="#fff6d0"/>`;
    }

    drawHoard() {
        const { shape, flat, line } = IconPen;
        const { player } = this.ui.game;
        const INK = SceneArt.INK, FLOOR = EndUI.FLOOR;
        const gear = HeroArt.gearOf(player);
        const HERO_X = 150, CROWN = [206, 153], EYE = [322, 131];

        const cave = flat('M0 0H450V230H0Z', 'url(#end-cave)') +
            flat('M0 0H450V34L430 70L412 30L388 44L366 18L330 24L312 62L296 20L250 14L232 40L216 12L160 18L142 74L122 24L86 30L70 56L54 26L26 40L0 110Z', '#1a1220') +
            flat('M0 230V120Q22 110 30 140Q40 168 62 172L84 200V230ZM96 200L106 160L118 200Z', '#1f1624');

        // The body lies behind the head, with the weapon that killed it still in its back.
        const spikes = [[372, 84, -14], [398, 62, -4], [450, 48, 8]].map(([x, y, turn]) => `<g transform="translate(${x} ${y}) rotate(${turn})">${shape('M-10 8L0-20L12 8Z', '#b8862f')}</g>`).join('');
        const body = spikes + `<g transform="translate(424 24) rotate(192) scale(.68)" stroke="none">${HeroArt.weapon(gear.weapon)}</g>` +
            shape('M330 204Q334 92 396 66Q430 50 470 52V204Z', '#6b1a2b') + flat('M350 204Q356 116 404 92Q440 76 470 80V204Z', '#571524') +
            [[416, 108], [440, 124], [412, 138], [436, 154], [442, 96]].map(([x, y]) => line(`M${x - 7} ${y}q7 9 14 0`, '#8f2436', 3)).join('');
        const teeth = [246, 262, 279, 297, 315, 333, 349].map((x, i) => shape(`M${x - 5} ${173 + Math.min(i, 3) * 1.6}L${x} ${187 + (i % 2) * 3}L${x + 6} ${174 + Math.min(i, 3) * 1.4}Z`, '#f1e6cf')).join('');
        const head = shape('M358 104Q380 62 420 60Q400 84 398 122Z', '#c9b994') +
            shape('M240 178Q300 190 372 176L392 202H256Q240 196 240 178Z', '#8f2436') +
            shape('M392 142L430 134L406 160ZM386 166L424 168L394 186Z', '#b8862f') +
            shape('M228 166Q224 146 244 140Q266 134 290 117Q312 97 348 97Q388 100 402 132Q410 158 390 180Q382 170 372 172Q300 186 244 177Q230 176 228 166Z', '#a82a3c') + teeth +
            flat('M234 168Q300 176 366 164Q388 158 398 138Q404 160 389 176Q382 168 372 170Q300 184 246 175Q236 174 234 168Z', '#8a2033') +
            shape('M244 140L250 118L262 133Z', '#b8862f') + shape('M264 132L274 108L284 121Z', '#b8862f') +
            shape('M336 102Q350 66 394 44Q378 76 372 112Z', '#f1e6cf') + flat('M358 106Q360 78 386 52Q376 78 370 110Z', '#c9b994') +
            '<ellipse cx="243" cy="154" rx="5" ry="3.500" fill="#3a0c16" stroke="none" transform="rotate(-24 243 154)"/>' +
            [[276, 142], [290, 156], [352, 142], [366, 128], [346, 158], [268, 160]].map(([x, y]) => line(`M${x - 6} ${y}q6 8 12 0`, '#c9414a', 2.5)).join('') +
            line('M297 133Q320 149 347 133', INK, 3.5) + shape('M292 124Q318 102 352 116L348 126Q320 114 298 131Z', '#7a1c2d');
        const smoke = [[0, 0], [5, 1.1], [-3, 2.2]].map(([x, late]) => `<circle class="end-smoke" style="--late:${late}s" cx="${240 + x}" cy="148" r="6" fill="#b9a9b5"/>`).join('');

        const coin = (x, y, turn) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" transform="rotate(${turn} ${x} ${y})" fill="#ffd65a" stroke="#8a5a1c" stroke-width="1.800"/>`;
        const gem = (x, y, colour) => `<path d="M${x - 5} ${y}L${x - 2} ${y - 5}H${x + 3}L${x + 6} ${y}L${x} ${y + 7}Z" fill="${colour}" stroke="${INK}" stroke-width="1.800"/>`;
        const hoard = shape('M152 204Q172 182 190 160Q206 146 222 159Q244 176 286 184Q330 190 356 204Z', '#c98a28') + flat('M172 190Q188 168 206 157Q222 158 236 174Q268 188 300 192Q230 198 172 190Z', '#e8b24a') +
            [[176, 192, 10], [188, 178, -20], [196, 190, 5], [206, 166, 0], [212, 180, 18], [226, 172, 30], [226, 193, -8], [242, 184, 12], [258, 194, -14], [274, 189, 8], [292, 196, 0], [312, 195, 12], [162, 201, -6], [212, 200, 4], [244, 202, 0], [330, 201, -5], [138, 203, 4], [128, 207, 0]].map(args => coin(...args)).join('') +
            gem(200, 181, '#d8434b') + gem(238, 193, '#6fb6ff') + gem(266, 184, '#4fa65a') + gem(184, 200, '#c45ab0');
        const crown = shape('M-23 2L-27-24L-13-13L0-32L13-13L27-24L23 2Q0 8-23 2Z', '#ffcf4a') + flat('M-21-5Q0 1 21-5L22 1Q0 7-22 1Z', '#c98a28') +
            '<circle cy="-8" r="4" fill="#d8434b" stroke="none"/><circle cx="-13" cy="-6" r="2.500" fill="#6fb6ff" stroke="none"/><circle cx="13" cy="-6" r="2.500" fill="#6fb6ff" stroke="none"/>';
        const glints = [[206, 126, 0], [188, 172, 0.7], [240, 180, 1.2], [276, 184, 0.3], [222, 156, 1.6]].map(([x, y, late]) =>
            `<g transform="translate(${x} ${y})"><path class="end-glint" style="--late:${late}s" d="M0-9Q0 0 9 0Q0 0 0 9Q0 0-9 0Q0 0 0-9Z" fill="#fff6d0" stroke="#fff6d0" stroke-width="1.500"/></g>`).join('');

        const lantern = line('M0-14V-4', INK, 3) + shape('M-7-4H7L9 14H-9Z', '#ffd97a') + flat('M-3 1Q0-5 3 1Q5 9 0 11Q-5 9-3 1Z', '#fff6d0') + shape('M-9-7H9V-2H-9ZM-11 13H11V19H-11Z', '#6b4430');
        const embers = [[120, 190, 0], [180, 150, 1.4], [260, 110, 0.6], [330, 80, 2.1], [390, 130, 1], [70, 140, 2.6]].map(([x, y, late]) => `<circle class="end-ember" style="--late:-${late}s" cx="${x}" cy="${y}" r="1.700" fill="#ff8c3a"/>`).join('');

        return SceneArt.frame('end-scene end-lair', `
            ${SceneArt.fade('end-cave', '#120d18', '#3a2430')}
            <radialGradient id="end-lamp"><stop offset="0" stop-color="#ffc46a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc46a" stop-opacity="0"/></radialGradient>
            <radialGradient id="end-gold"><stop offset="0" stop-color="#ffd65a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd65a" stop-opacity="0"/></radialGradient>
            <radialGradient id="end-glare"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".75"/><stop offset="1" stop-color="#ff2a1f" stop-opacity="0"/></radialGradient>
            <linearGradient id="end-sides"><stop offset="0"/><stop offset=".14" stop-opacity="0"/><stop offset=".86" stop-opacity="0"/><stop offset="1"/></linearGradient>
            <linearGradient id="end-edges" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset=".16" stop-opacity="0"/><stop offset=".88" stop-opacity="0"/><stop offset="1"/></linearGradient>`, `
            <g class="end-shake"><g class="end-camera">
                <g stroke="none">${cave}</g>
                ${body}${head}
                <path d="M-4 ${FLOOR}Q120 ${FLOOR - 5} 240 ${FLOOR + 2}T454 ${FLOOR}V236H-4Z" fill="#2c1d26"/>
                ${hoard}
                <g transform="translate(${CROWN}) scale(.6)" stroke-width="3.500">${crown}</g>
                <path class="end-gloom" d="M-4-4H454V234H-4Z" fill="#07040c" stroke="none"/>
                <ellipse class="end-treasure" cx="222" cy="168" rx="120" ry="76" fill="url(#end-gold)" stroke="none"/>
                <g stroke="none">${glints}${smoke}${embers}</g>
                <g transform="translate(${EYE})" stroke="none">
                    <circle class="end-glare" r="120" fill="url(#end-glare)"/>
                    <g class="end-eye">${this.eye()}</g>
                </g>
                <g transform="translate(${HERO_X} ${FLOOR + 5})" stroke="none"><g class="end-walk">
                    <circle cx="14" cy="-34" r="104" fill="url(#end-lamp)"/>
                    <ellipse cy="1" rx="28" ry="4" fill="${INK}" opacity=".6"/>
                    <g class="end-step"><g transform="scale(.62)">
                        ${HeroArt.draw({ ...gear, weapon: null })}
                        <g transform="translate(20 -46)" stroke="${INK}" stroke-width="3.500"><g class="end-lantern">${lantern}</g></g>
                    </g></g>
                </g></g>
            </g></g>
            <g stroke="none"><path d="M0 0H450V230H0Z" fill="url(#end-sides)"/><path d="M0 0H450V230H0Z" fill="url(#end-edges)"/></g>`, 230);
    }
}
