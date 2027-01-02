/** Draws and animates the two fighters during combat. It never changes game state. */
class StageUI {
    static THROW_MS = 620; // From the hero's hand to the enemy.

    constructor(ui) {
        this.ui = ui;
        this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.running = new Set();
        this.windup = { player: false, enemy: false };
    }

    render(enemy) {
        const scene = document.getElementById('combat-scene');
        if (!scene) return;
        this.running.clear();
        this.meal = null;
        this.windup = { player: false, enemy: false };
        this.wasAngry = false;
        this.coated = Boolean(enemy.coat);
        this.throwing = false;
        this.breathing = false;
        this.knifeThrown = false;
        this.stunned = false;
        this.plates = 0;
        this.ailing = { poison: false, burning: false };
        this.brief = null;
        this.form = enemy.currentForm;

        const monsterId = Object.keys(MONSTERS).find(id => MONSTERS[id].name === enemy.name);
        const art = ActorArt.forEnemy(monsterId);
        this.enemyArt = art;
        const rig = (who, x, inner, scale = 1, { behind = '', front = '' } = {}) => `
            <g transform="translate(${x} 232) scale(${scale})">
                <g class="rig rig-${who}"><g class="rig-hit">${behind}<g class="breathe">${inner}</g>${front}</g></g>
            </g>`;

        scene.innerHTML = ActorArt.scene(this.ui.game.currentArea) + `
            <svg class="scene-actors" viewBox="0 0 360 250" preserveAspectRatio="xMidYMax meet">
                <ellipse cx="82" cy="232" rx="50" ry="9" fill="#140f1c" opacity=".5"/>
                <ellipse cx="264" cy="232" rx="${80 * art.scale}" ry="11" fill="#140f1c" opacity=".5"/>
                ${rig('player', 82, HeroArt.draw(HeroArt.gearOf(this.ui.game.player)), 1, { behind: HeroArt.ailments.behind, front: HeroArt.ailments.front + this.drawPlates() + this.drawMeal() })}
                ${enemy.speedIncreaseThreshold ? this.drawGhosts(art) : ''}
                ${rig('enemy', 264, art.draw(enemy.currentForm || undefined) + (enemy.slimeCoat ? MonsterArt.slime_coat() : ''), art.scale, this.withFlasks(this.drawMood(enemy)))}
                ${enemy.hasTimedStun ? this.drawStun() : ''}
                <g class="knife" opacity="0" stroke="#140f1c" stroke-width="2.5" stroke-linejoin="round"><path d="M-2-5H14L25 0L14 5H-2Z" fill="#cfe3ee"/><path d="M-14-3H-4V3H-14Z" fill="#6b4430"/><path d="M-5-8H-1V8H-5Z" fill="#e8b24a"/></g>
                ${this.drawThrow()}
                <path class="slash" d="M0 0Q60 30 40 110Q48 40 0 0Z" fill="#fff" opacity="0"/>
                <g transform="translate(246 168)"><path class="pierce" d="M-58-3L6-8L14-30L20-10L42-20L28 0L42 20L20 10L14 30L6 8L-58 3Z" fill="#fff" opacity="0"/></g>
                ${enemy.hasBreathAttack ? this.drawFire() : ''}
                ${enemy.enrageAttackMultiplier ? '<g class="roar" fill="none" stroke="#ffd9c9" stroke-width="6" stroke-linecap="round" opacity="0"><path d="M160 108Q148 122 160 138"/><path d="M144 98Q124 122 144 148"/><path d="M128 88Q100 122 128 158"/></g>' : ''}
            </svg>`;

        this.heroKey = HeroArt.keyOf(this.ui.game.player);
        this.svg = scene.querySelector('.scene-actors');
        this.rigs = { player: this.svg.querySelector('.rig-player'), enemy: this.svg.querySelector('.rig-enemy') };
        this.layerHero();
        document.getElementById('combat-player-pops').innerHTML = '';
        document.getElementById('combat-enemy-pops').innerHTML = '';
        this.say(enemy.isBoss || enemy.isMiniBoss ? `${enemy.name} blocks the path` : `${enemy.name} appears`);
    }

    /** The enemy is in front of the hero, except when the hero has a spear: its tip must show as it goes in. */
    layerHero() {
        const [hero, enemy] = [this.rigs.player.parentNode, this.rigs.enemy.parentNode];
        const wantsTop = Boolean(hero.querySelector('.wrist.thrusts'));
        const isOnTop = Boolean(enemy.compareDocumentPosition(hero) & Node.DOCUMENT_POSITION_FOLLOWING);
        if (wantsTop && !isOnTop) enemy.after(hero);
        // Any shadows of a fast enemy stay between the two.
        else if (!wantsTop && isOnTop) this.svg.querySelectorAll(':scope > ellipse')[1].after(hero);
    }

    /** The flying boulder, the shockwave and rubble where it lands, and the stars that circle a stunned hero. */
    drawStun() {
        const star = `<path d="${IconPen.symbols.star}" fill="#ffe27a" stroke="#140f1c" stroke-width="2.5"/>`;
        return `
                <ellipse class="shock" cx="100" cy="228" rx="50" ry="10" fill="none" stroke="#f1e6cf" stroke-width="7" opacity="0"/>
                ${'<path class="rubble" d="M-9 5L-6-7L5-9L10 2L2 9Z" fill="#8d97a3" stroke="#140f1c" stroke-width="3" opacity="0"/>'.repeat(7)}
                <g class="thrown" opacity="0"><g transform="translate(-2 181)">${MonsterArt.boulder()}</g></g>
                <g class="stun-stars" transform="translate(88 64)">${[0, 1, 2, 3].map(i =>
                    `<g class="orbit-x" style="animation-delay:${-i * 0.4}s"><g class="orbit-y" style="animation-delay:${-i * 0.4 - 0.4}s"><g transform="scale(1.25)">${star}</g></g></g>`).join('')}</g>`;
    }

    /** A jet of flame from the dragon's mouth to the hero, with sparks flying ahead of it. */
    drawFire() {
        return `<g class="fire" opacity="0">
                    <path class="o" d="M172 112Q150 98 128 108Q116 92 96 102Q78 88 58 106Q34 112 40 138Q22 156 42 176Q52 200 78 192Q96 204 112 184Q132 178 138 156Q156 142 172 122Z" fill="#ff7a2e"/>
                    <path d="M170 114Q148 108 126 122Q104 112 84 122Q60 124 60 146Q56 168 80 172Q102 176 118 158Q142 146 170 120Z" fill="#ffb13b"/>
                    <path d="M168 115Q142 118 120 134Q96 134 84 144Q86 158 104 154Q132 144 168 119Z" fill="#fff0a8"/>
                </g>${'<circle class="cinder" r="5" fill="#ffd36b" stroke="#ff7a2e" stroke-width="3" opacity="0"/>'.repeat(7)}`;
    }

    /** What surrounds an enemy once its mood changes. Hidden until then. */
    drawMood(enemy) {
        if (enemy.enrageAttackMultiplier) {
            const steam = (x, y, r, delay) => `<circle class="mote" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" r="${r}" fill="#ffe3d6" opacity=".8"/>`;
            return {
                behind: `<g class="on-rage"><radialGradient id="rage-glow"><stop offset=".45" stop-color="#ff3b2e"/><stop offset="1" stop-color="#ff3b2e" stop-opacity="0"/></radialGradient>
                    <ellipse class="heal-aura" cx="-6" cy="-88" rx="122" ry="94" fill="url(#rage-glow)"/></g>`,
                front: `<g class="on-rage">${steam(-98, -128, 6, 0) + steam(-92, -120, 4, 1.4) + steam(-34, -152, 6, 0.7) + steam(6, -146, 7, 2) + steam(34, -122, 5, 1.1)}</g>`
            };
        }
        if (enemy.speedIncreaseThreshold) {
            const streak = (x, y, length, delay) => `<path class="streak" style="animation-delay:-${delay}s" d="M${x} ${y}h${length}" stroke="#cfe9f5" stroke-width="4"/>`;
            return { front: `<g class="on-speed">${streak(14, -112, 46, 0) + streak(30, -84, 40, 0.2) + streak(-6, -58, 50, 0.35) + streak(26, -30, 44, 0.1) + streak(-20, -12, 40, 0.28)}</g>` };
        }
        return {};
    }

    /** Slabs of stone that hang around the hero, one for each hit that Stoneskin will still block. */
    drawPlates() {
        return `<filter id="stone-tint" color-interpolation-filters="sRGB"><feColorMatrix values=".42 .42 .12 0 .05  .30 .55 .12 0 .05  .30 .44 .26 0 .08  0 0 0 1 0"/></filter>` +
            [[-54, -46], [-46, -132], [56, -116]].map(([x, y], i) => `<g class="plate" transform="translate(${x} ${y})"><g class="plate-rock"><g class="plate-bob" style="animation-delay:-${i * 0.7}s">
                <path d="M-15 11L-17-4L-5-16L11-13L17 1L10 14Z" fill="#8d97a3" stroke="#140f1c" stroke-width="4" stroke-linejoin="round"/><path d="M-13-3L-4-13L9-11L3-2Z" fill="#b9c2cd"/><path d="M4 1L9 6L6 11" fill="none" stroke="#5f6975" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`).join('');
    }

    /** Keeps the slabs in step with the hits that are left. One breaks for each hit. */
    showPlates() {
        const { stoneHits } = this.ui.game.player;
        if (stoneHits === this.plates) return;
        this.svg?.classList.toggle('stony', stoneHits > 0);
        this.svg?.querySelectorAll('.plate-rock').forEach((plate, index) => {
            const isLost = index >= stoneHits && index < this.plates;
            plate.classList.toggle('is-up', index < stoneHits);
            if (isLost) this.animate(plate, [
                { opacity: 1, transform: 'none' },
                { opacity: 1, transform: 'scale(1.5) rotate(20deg)', offset: 0.3 },
                { opacity: 0, transform: 'translateY(46px) scale(.5) rotate(110deg)' }], 520 / this.speed);
        });
        this.plates = stoneHits;
    }

    /** What a flask leaves on the enemy: bubbles for poison, and ice at its feet with falling snow for frost. Hidden until one lands. */
    withFlasks({ behind = '', front = '' }) {
        const INK = '#140f1c';
        const bubble = (x, y, r, delay) => `<circle class="mote" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" r="${r}" fill="#c98be8" stroke="#4a1f63" stroke-width="3"/>`;
        const flake = (x, y, size, delay) => `<g class="snow" style="animation-delay:-${delay}s"><path transform="translate(${x} ${y}) scale(${size})" d="M0-8V8M-7-4L7 4M7-4L-7 4" stroke="#eafaff" stroke-width="3.500" stroke-linecap="round" fill="none"/></g>`;
        const blaze = (x, y, scale, delay) => `<g transform="translate(${x} ${y}) scale(${scale})"><g class="flicker" style="animation-delay:-${delay}s"><path d="M-16 2Q-30-18-14-42Q-10-32-3-34Q-6-54 6-68Q6-50 15-36Q28-14 16 2Q0 8-16 2Z" fill="#ff8c3a" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M-9 1Q-15-13-5-27Q0-19 5-24Q15-9 9 1Q0 4-9 1Z" fill="#ffe27a"/></g></g>`;
        const spike = (x, height, lean) => `<path d="M${x - 10} 3L${x + lean} ${-height}L${x + 11} 3Z" fill="#a9e3f5" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/><path d="M${x + 1} 1L${x + lean} ${-height + 7}L${x + 8} 1Z" fill="#6cc0e0"/>`;
        return {
            behind: behind + `<filter id="frost-tint" color-interpolation-filters="sRGB"><feColorMatrix values=".50 .22 .06 0 .05  .14 .68 .10 0 .10  .16 .30 .62 0 .17  0 0 0 1 0"/></filter>`,
            front: front + `<g class="on-blaze">${blaze(-44, 0, 1.15, 0) + blaze(40, 0, 1.2, 0.2) + blaze(0, -6, 1.5, 0.35) + blaze(-22, -56, 0.8, 0.1) + blaze(28, -60, 0.75, 0.3)}</g><g class="on-venom">${bubble(-48, -60, 6, 0) + bubble(20, -84, 5, 0.6) + bubble(-16, -36, 4, 1.1) + bubble(-34, -98, 4, 1.7) + bubble(44, -48, 7, 2.1) + bubble(0, -108, 5, 2.5)}</g>
                <g class="on-frost">${spike(-62, 26, -5) + spike(-42, 40, -2) + spike(-20, 22, 2) + spike(30, 24, -2) + spike(52, 38, 4) + spike(72, 22, 6)}
                    ${flake(-58, -120, 1, 0) + flake(-22, -136, 0.8, 0.9) + flake(18, -124, 1.1, 1.7) + flake(52, -112, 0.8, 0.5) + flake(-38, -90, 0.7, 2.2)}</g>`
        };
    }

    /** The flask in the air, and the drops and glass where it breaks. */
    drawThrow() {
        return '<g class="flask" opacity="0"></g><g class="flask-burst" transform="translate(252 158)">' + '<circle class="flask-drop" r="7" stroke="#140f1c" stroke-width="2.500" opacity="0"/>'.repeat(9) +
            '<path class="flask-glass" d="M-5 5L0-7L6 4Z" fill="#dfe9f5" stroke="#140f1c" stroke-width="2.500" opacity="0"/>'.repeat(5) + '</g>';
    }

    /** Throws a flask over to the enemy, where it breaks. */
    throwFlask(item) {
        const kind = item.throwDamage ? 'blaze' : item.stats.tempPoison ? 'venom' : 'frost';
        const colours = { blaze: ['#ff8c3a', '#ffe27a'], venom: ['#9a55c4', '#c98be8'], frost: ['#5fbfe6', '#eafaff'] }[kind];
        const flask = this.svg?.querySelector('.flask');
        if (!flask) return;
        flask.innerHTML = this.ui.getItemSprite(item).replace('<svg ', '<svg x="-19" y="-19" width="38" height="38" overflow="visible" style="width:38px;height:38px;overflow:visible" ');

        const ms = StageUI.THROW_MS / this.speed;
        const arc = [0, 0.25, 0.5, 0.75, 1].map(along => ({
            opacity: 1, offset: 0.3 + 0.7 * along,
            transform: `translate(${96 + 156 * along}px, ${98 + 60 * along - 220 * along * (1 - along)}px) rotate(${-40 + 560 * along}deg)`
        }));
        const flight = this.animate(flask, [{ opacity: 1, transform: 'translate(122px, 152px) rotate(0deg)' }, ...arc], ms, { easing: 'linear' });
        this.animate(this.rigs.player.querySelector('.breathe'), [
            { transform: 'none' }, { transform: 'rotate(-11deg)', offset: 0.3 }, { transform: 'rotate(12deg)', offset: 0.5 }, { transform: 'none' }], ms);

        const svg = this.svg;
        const land = () => {
            if (this.svg === svg && kind === 'blaze') {
                svg.classList.add('blaze');
                setTimeout(() => svg.classList.remove('blaze'), 1000 / this.speed);
            }
            // It may have worn off, or the fight may be over.
            if (this.svg !== svg || !this.hasFlask(kind)) return;
            svg.classList.add(kind);
            this.say('');
            this.sayBriefly(kind === 'venom' ? 'Poisoned!' : 'Slowed!');
        };
        if (!flight) { land(); return; }
        flight.addEventListener('finish', () => {
            land();
            svg.querySelectorAll('.flask-drop').forEach((drop, index, all) => {
                drop.setAttribute('fill', colours[index % 2]);
                const angle = Math.PI * (1 + index / (all.length - 1)), reach = 44 + (index % 3) * 16;
                this.animate(drop, [
                    { opacity: 1, transform: 'scale(1.4)' },
                    { opacity: 1, transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px)`, offset: 0.5 },
                    { opacity: 0, transform: `translate(${Math.cos(angle) * reach * 1.25}px, ${Math.sin(angle) * reach + 50}px) scale(.4)` }], 620 / this.speed);
            });
            svg.querySelectorAll('.flask-glass').forEach((piece, index) => this.animate(piece, [
                { opacity: 1, transform: 'none' },
                { opacity: 1, transform: `translate(${-50 + index * 25}px, ${-38 - (index % 2) * 18}px) rotate(200deg)`, offset: 0.45 },
                { opacity: 0, transform: `translate(${-70 + index * 35}px, 62px) rotate(480deg)` }], 700 / this.speed));
            this.animate(this.rigs.enemy, [{ transform: 'none' }, { transform: 'translateX(8px) rotate(3deg)', offset: 0.3 }, { transform: 'none' }], 300 / this.speed);
        });
    }

    hasFlask(kind) { return this.ui.game.player.boostOf({ venom: 'poison', frost: 'frost' }[kind]) > 0; }

    /** Two faint copies of a fast enemy, which chase it as it lunges. */
    drawGhosts(art) {
        return `<g transform="translate(264 232) scale(${art.scale})">${`<g class="rig ghost" opacity="0">${art.draw()}</g>`.repeat(2)}</g>`;
    }

    /** The food or potion in the hero's hand, and the sparkles that follow it. */
    drawMeal() {
        return '<g class="sparkles">' + '<path class="sparkle" d="M0-9L2.500-2.500L9 0L2.500 2.500L0 9L-2.500 2.500L-9 0L-2.500-2.500Z" stroke="#140f1c" stroke-width="2" opacity="0"/>'.repeat(8) + '</g><g class="meal" opacity="0"></g>';
    }

    /** Eats or drinks, then sparkles in the colour of what it does. Eating lasts as long as it holds up the next attack. */
    consume(item, delaySeconds = 0) {
        if (!this.rigs?.player?.querySelector('.meal')) return;
        if (item.isThrown) { this.throwFlask(item); return; }
        this.showPlates();
        const eating = this.meal?.food;
        this.stopMeal();

        if (item.isPotion) {
            // A potion interrupts a meal, which carries on afterwards for whatever is left of the delay.
            this.showMeal(item, 0.75, () => {
                const left = this.ui.game.player.pendingActionDelay;
                if (eating && left > 0.3 && !this.stunned) this.showMeal(eating, left);
            });
            if (eating && this.meal) this.meal.food = eating;
        } else {
            this.showMeal(item, delaySeconds || 0.75);
        }

        const glow = item.stats?.tempAttack ? '#ff7a6b' : item.stats?.tempDefense ? '#7cc4f2' : item.stats?.tempSpeed ? '#ffe27a' : item.stats?.tempStone ? '#c4ccd6' : '#9df08f';
        this.rigs.player.querySelectorAll('.sparkle').forEach((sparkle, index) => {
            sparkle.setAttribute('fill', glow);
            const x = [-44, 38, -26, 48, -50, 16, 34, -12][index], y = [-40, -30, -100, -84, -84, -14, -128, -62][index];
            this.animate(sparkle, [
                { opacity: 0, transform: `translate(${x}px, ${y + 14}px) scale(.3)` },
                { opacity: 1, transform: `translate(${x}px, ${y - 6}px) scale(1.25) rotate(45deg)`, offset: 0.4 },
                { opacity: 0, transform: `translate(${x}px, ${y - 40}px) scale(.5) rotate(120deg)` }], 850 / this.speed, { delay: (560 + index * 50) / this.speed });
        });
    }

    /** Lifts the food or potion to the hero's mouth for this many seconds of fight time. */
    showMeal(item, seconds, onDone) {
        const front = this.rigs.player.querySelector('.meal');
        front.innerHTML = `${this.ui.getItemSprite(item) || ''}<circle class="o" cx="7" cy="13" r="7" fill="#e7b58f"/>`;
        const picture = front.querySelector('svg');
        if (picture) Object.entries({ x: -18, y: -18, width: 36, height: 36, style: 'width:36px;height:36px;overflow:visible' }).forEach(([name, value]) => picture.setAttribute(name, value));

        let hand = [
            { opacity: 1, transform: 'translate(44px, -72px)' },
            { opacity: 1, transform: 'translate(42px, -112px) rotate(-70deg)', offset: 0.35 },
            { opacity: 1, transform: 'translate(42px, -118px) rotate(-115deg)', offset: 0.85 },
            { opacity: 0, transform: 'translate(48px, -90px) rotate(-60deg)' }];
        let body = [
            { transform: 'none' },
            { transform: 'rotate(-7deg)', offset: 0.35 },
            { transform: 'rotate(-9deg)', offset: 0.85 },
            { transform: 'none' }];

        if (!item.isPotion) {
            // About two bites a second, with the food getting smaller after each one.
            const bites = Math.max(1, Math.round((seconds - 0.2) / 0.36));
            const first = Math.min(0.3, 0.2 / seconds);
            hand = [{ opacity: 1, transform: 'translate(46px, -72px)' }];
            body = [{ transform: 'none' }];
            for (let bite = 0; bite < bites; bite++) {
                const size = 1 - 0.65 * bite / bites, smaller = 1 - 0.65 * (bite + 1) / bites;
                const at = first + (1 - first) * bite / bites, lowered = at + (1 - first) * 0.5 / bites;
                hand.push({ opacity: 1, transform: `translate(31px, -108px) scale(${size})`, offset: at });
                hand.push({ opacity: 1, transform: `translate(42px, -103px) scale(${smaller})`, offset: lowered });
                body.push({ transform: 'rotate(3deg) scale(1.02, .97)', offset: at });
                body.push({ transform: 'none', offset: lowered });
            }
            hand.push({ opacity: 0, transform: 'translate(28px, -108px) scale(.2)' });
            body.push({ transform: 'none' });
        }

        const animations = [
            this.animate(front, hand, seconds * 1000, { easing: 'linear' }),
            this.animate(this.rigs.player.querySelector('.breathe'), body, seconds * 1000)].filter(Boolean);
        if (!animations.length) return;

        const meal = this.meal = { animations, food: item.isPotion ? null : item };
        animations[0].addEventListener('finish', () => {
            if (this.meal !== meal) return;
            this.meal = null;
            onDone?.();
        });
        this.paceMeal();
        if (this.ui.game.currentCombat?.isPaused) animations.forEach(animation => animation.pause());
    }

    /** Keeps a meal in step with the delay when the fight speed changes part-way through. */
    paceMeal() {
        this.meal?.animations.forEach(animation => {
            if (animation.playbackRate !== this.speed) animation.playbackRate = this.speed;
        });
    }

    stopMeal() {
        const meal = this.meal;
        this.meal = null;
        meal?.animations.forEach(animation => animation.cancel());
    }

    /** Redraws the hero when their gear has changed during a fight. */
    dress(player) {
        const key = HeroArt.keyOf(player);
        if (!this.svg || key === this.heroKey) return;
        this.heroKey = key;
        this.svg.querySelector('.rig-player .breathe').innerHTML = HeroArt.draw(HeroArt.gearOf(player));
        this.layerHero();
    }

    get speed() { return this.ui.game?.currentCombat?.speedMultiplier || 1; }

    say(text) {
        const banner = document.getElementById('combat-banner');
        if (banner) banner.textContent = text;
    }

    /** For messages that would cover the hero on short screens. Gone after about a second. */
    sayBriefly(text) {
        this.say(text);
        this.brief = { text, ticks: 13 };
    }

    /** Poison and fire stay on the hero for as long as they are doing damage. */
    showAilment(name, active, message) {
        if (this.ailing[name] === active) return;
        this.ailing[name] = active;
        this.svg?.classList.toggle(name, active);
        if (active) this.sayBriefly(message);
    }

    animate(element, frames, duration, options = {}) {
        if (!element || this.calm.matches) return null;
        const animation = element.animate(frames, { duration, easing: 'ease-out', ...options });
        this.running.add(animation);
        animation.onfinish = animation.oncancel = () => this.running.delete(animation);
        return animation;
    }

    setPaused(paused) {
        this.running.forEach(animation => paused ? animation.pause() : animation.play());
        this.svg?.classList.toggle('paused', paused);
    }

    /** Called every combat tick. Starts each swing just early enough to land when its timer reaches zero. */
    tick(player, enemy) {
        const LEAD_SECONDS = 0.28;
        this.paceMeal();
        const check = (who, timer, blocked) => {
            const realSeconds = timer / this.speed;
            if (realSeconds > LEAD_SECONDS) { this.windup[who] = false; return; }
            if (blocked || timer <= 0 || this.windup[who]) return;
            this.windup[who] = true;
            this.swing(who, Math.max(80, realSeconds * 1000));
        };
        check('player', player.attackTimer, player.attackTimerPaused);
        check('enemy', enemy.attackTimer, false);

        const throwSeconds = enemy.timedStunTimer === null ? Infinity : enemy.timedStunTimer / this.speed;
        if (throwSeconds > 0 && throwSeconds <= 0.8 && !this.throwing) this.throwBoulder(Math.max(150, throwSeconds * 1000));
        const breathSeconds = enemy.breathAttackTimer === null ? Infinity : enemy.breathAttackTimer / this.speed;
        if (breathSeconds > 0 && breathSeconds <= 0.7 && !this.breathing) this.breatheFire(Math.max(120, breathSeconds * 1000));
        if (this.stunned && !player.isStunned) this.setStunned(false);
        this.showAilment('poison', Boolean(player.activeEffects.poison), `${enemy.name} poisons you!`);
        this.showAilment('burning', Boolean(player.activeEffects.burning), 'You are on fire!');
        this.showPlates();
        ['venom', 'frost'].forEach(kind => { if (!this.hasFlask(kind)) this.svg?.classList.remove(kind); });
        this.svg?.classList.toggle('tough', player.fight?.toughSeconds > 0);
        const knifeSeconds = (player.fight?.knifeIn ?? Infinity) / this.speed;
        if (knifeSeconds <= 0.4 && !this.knifeThrown) this.throwKnife(Math.max(80, knifeSeconds * 1000));
        if (this.brief && --this.brief.ticks <= 0) {
            if (document.getElementById('combat-banner').textContent === this.brief.text) this.say('');
            this.brief = null;
        }

        if (enemy.currentForm !== this.form) this.changeForm(enemy);
        if (enemy.slimeCoat && this.coated !== enemy.coat > 0) this.changeCoat(enemy);
        const angry = enemy.currentSpeed < enemy.speed || enemy.currentAttack > enemy.attack || enemy.scalesHardened;
        if (angry && !this.wasAngry) this.enrage(enemy);
        this.svg?.classList.toggle('angry', Boolean(angry));
        this.svg?.classList.toggle('quick', enemy.currentSpeed < enemy.speed);
        this.svg?.classList.toggle('enraged', enemy.currentAttack > enemy.attack);
        this.svg?.classList.toggle('hardened', Boolean(enemy.scalesHardened));
        this.wasAngry = angry;
    }

    /** The attack has landed, so the next one may wind up again. */
    landed(who) { this.windup[who] = false; }

    swing(who, msUntilHit) {
        const duration = msUntilHit * 2;
        if (who === 'player' && this.svg?.querySelector('.wrist.thrusts')) {
            this.thrust(duration);
        } else if (who === 'player') {
            this.animate(this.rigs?.player, [
                { transform: 'none' },
                { transform: 'translateX(-12px) rotate(-6deg)', offset: 0.2 },
                { transform: 'translateX(58px) rotate(8deg)', offset: 0.5 },
                { transform: 'none' }], duration);
            // One-handed weapons get most of their swing from the wrist, which keeps the arm in front of the body.
            const wrist = this.svg?.querySelector('.wrist');
            const turn = (part, back, forward) => this.animate(part, [
                { transform: 'rotate(0)' },
                { transform: `rotate(${back}deg)`, offset: 0.3 },
                { transform: `rotate(${forward}deg)`, offset: 0.55 },
                { transform: 'rotate(0)' }], duration);
            turn(this.svg?.querySelector('.sword-arm'), -65, wrist ? 5 : 60);
            if (wrist) turn(wrist, -5, 70);
        } else {
            const lunge = [
                { transform: 'none' },
                { transform: 'translateX(18px) scale(1.05, .9)', offset: 0.2 },
                { transform: 'translate(-105px, -32px) rotate(-10deg)', offset: 0.5 },
                { transform: 'none' }];
            this.animate(this.rigs?.enemy, lunge, duration);
            if (this.svg?.classList.contains('quick')) this.svg.querySelectorAll('.ghost').forEach((ghost, index) =>
                this.animate(ghost, lunge.map(frame => ({ ...frame, opacity: 0.45 - index * 0.2 })), duration, { delay: (index + 1) * duration * 0.09 }));
            this.animate(this.rigs?.enemy?.querySelector('.strike'), [
                { transform: 'rotate(0)' },
                { transform: 'rotate(18deg)', offset: 0.25 },
                { transform: 'rotate(-50deg)', offset: 0.5 },
                { transform: 'rotate(0)' }], duration);
        }
    }

    /** A stab with a spear: it levels out, is pulled back, and is driven straight forward. */
    thrust(duration) {
        this.animate(this.rigs?.player, [
            { transform: 'none' },
            { transform: 'translateX(-30px) rotate(-2deg)', offset: 0.3 },
            { transform: 'translateX(34px) rotate(1deg)', offset: 0.5 },
            { transform: 'translateX(30px)', offset: 0.6 },
            { transform: 'none' }], duration);
        this.animate(this.svg.querySelector('.sword-arm'), [
            { transform: 'none' },
            { transform: 'translate(-24px, 4px)', offset: 0.3 },
            { transform: 'translate(18px, -2px)', offset: 0.5 },
            { transform: 'translate(14px, -2px)', offset: 0.6 },
            { transform: 'none' }], duration);
        this.animate(this.svg.querySelector('.wrist'), [
            { transform: 'rotate(0)' },
            { transform: 'rotate(60deg)', offset: 0.24 },
            { transform: 'rotate(64deg)', offset: 0.6 },
            { transform: 'rotate(0)' }], duration);
    }

    hit(who, withSlash = true) {
        const direction = who === 'enemy' ? 1 : -1;
        const target = this.rigs?.[who]?.querySelector('.rig-hit');
        if (!target) return;
        target.classList.add('flash');
        setTimeout(() => target.classList.remove('flash'), 90);
        this.animate(target, [
            { transform: 'none' },
            { transform: `translateX(${direction * 18}px) rotate(${direction * 7}deg)` },
            { transform: `translateX(${direction * -4}px)` },
            { transform: 'none' }], 320 / this.speed);

        if (!withSlash) return;
        if (who === 'enemy' && this.svg.querySelector('.wrist.thrusts')) {
            this.animate(this.svg.querySelector('.pierce'), [
                { opacity: 0, transform: 'scale(.3)' },
                { opacity: 1, transform: 'scale(1)', offset: 0.35 },
                { opacity: 0, transform: 'scale(1.15)' }], 260 / this.speed);
            return;
        }
        const slash = this.svg.querySelector('.slash');
        slash.style.transform = who === 'enemy' ? 'translate(222px, 110px)' : 'translate(105px, 110px) scaleX(-1)';
        this.animate(slash, [
            { opacity: 0, clipPath: 'inset(0 0 100% 0)' },
            { opacity: 1, clipPath: 'inset(0 0 30% 0)' },
            { opacity: 0, clipPath: 'inset(0)' }], 260 / this.speed);
    }

    block(who) {
        const target = who === 'player' ? this.svg?.querySelector('.shield') || this.rigs?.player?.querySelector('.rig-hit') : this.rigs?.enemy?.querySelector('.rig-hit');
        this.animate(target, [
            { transform: 'none' },
            { transform: who === 'player' ? 'translate(16px, -10px) scale(1.3)' : 'translateX(6px) scale(1.04)', offset: 0.3 },
            { transform: 'none' }], 380 / this.speed);
    }

    /** The moment an enemy changes for the rest of the fight: faster, tougher or stronger. */
    enrage(enemy) {
        const rig = this.rigs?.enemy;
        if (enemy.currentSpeed < enemy.speed) {
            this.say(`${enemy.name} quickens!`);
            this.animate(rig, [
                { transform: 'none' },
                { transform: 'translateX(16px) scale(1.1, .8)', offset: 0.35 },
                { transform: 'translateX(-26px) scale(1.12, .92) skewX(8deg)', offset: 0.55 },
                { transform: 'none' }], 600 / this.speed);
        } else if (enemy.scalesHardened) {
            this.say(`${enemy.name} hardens!`);
            this.animate(rig, [
                { transform: 'none' },
                { transform: 'scale(.95, .9)', offset: 0.35 },
                { transform: 'scale(1.06, 1.05)', offset: 0.7 },
                { transform: 'none' }], 900 / this.speed);
            this.shake(0.4);
        } else {
            this.say(`${enemy.name} is enraged!`);
            this.animate(rig, [
                { transform: 'none' },
                { transform: 'translateX(10px) scale(1.05, .9)', offset: 0.15 },
                { transform: 'translateX(6px) rotate(13deg) scale(1.06, 1.2)', offset: 0.35 },
                { transform: 'translateX(4px) rotate(10deg) scale(1.08, 1.17)', offset: 0.75 },
                { transform: 'none' }], 1200 / this.speed);
            this.animate(this.svg.querySelector('.roar'), [
                { opacity: 0, transform: 'scale(.4)' },
                { opacity: 1, transform: 'scale(1)', offset: 0.3 },
                { opacity: 1, transform: 'scale(1.15)', offset: 0.7 },
                { opacity: 0, transform: 'scale(1.5)' }], 750 / this.speed, { delay: 350 / this.speed });
            this.shake(0.7);
        }
    }

    shake(strength = 1) {
        this.animate(this.svg?.parentElement, [[0, 0], [-7, 6], [6, -4], [-4, 3], [2, -1], [0, 0]].map(([x, y]) => ({ transform: `translate(${x * strength}px, ${y * strength}px)` })), 420 / this.speed);
    }

    /** He leans back, then hurls the boulder so that it lands as his stun timer runs out. A new one follows. */
    throwBoulder(msUntilHit) {
        this.throwing = true;
        const release = msUntilHit * 0.55;
        const enemy = this.rigs.enemy;
        this.animate(enemy, [
            { transform: 'none' },
            { transform: 'translateX(20px) rotate(9deg) scale(1.04, .93)', offset: 0.28 },
            { transform: 'translateX(-22px) rotate(-10deg) scale(1, 1.05)', offset: 0.42 },
            { transform: 'none' }], msUntilHit * 1.5);
        this.animate(enemy.querySelector('.strike'), [
            { transform: 'rotate(0)' },
            { transform: 'rotate(14deg)', offset: 0.28 },
            { transform: 'rotate(-34deg)', offset: 0.42 },
            { transform: 'rotate(0)' }], msUntilHit * 1.5);

        const untilNext = msUntilHit + 1300 / this.speed;
        this.animate(enemy.querySelector('.boulder'), [
            { opacity: 1 },
            { opacity: 1, offset: release / untilNext },
            { opacity: 0, offset: release / untilNext },
            { opacity: 0, transform: 'scale(.2)', offset: 0.85 },
            { opacity: 1, transform: 'none' }], untilNext, { easing: 'linear' });
        this.animate(this.svg.querySelector('.thrown'), [
            { opacity: 1, transform: 'translate(258px, 46px)', easing: 'ease-out' },
            { opacity: 1, transform: 'translate(190px, 22px) rotate(-90deg) scale(.92)', offset: 0.45, easing: 'ease-in' },
            { opacity: 1, transform: 'translate(112px, 196px) rotate(-200deg) scale(.8)' }], msUntilHit - release, { delay: release, easing: 'linear' });
    }

    /** The Hired Blade talent: a knife flies in from behind the hero, over their head. */
    throwKnife(msUntilHit) {
        this.knifeThrown = true;
        this.animate(this.svg?.querySelector('.knife'), [
            { opacity: 1, transform: 'translate(-30px, 96px) rotate(-14deg) scale(1.3)' },
            { opacity: 1, transform: 'translate(110px, 74px) rotate(4deg) scale(1.3)', offset: 0.5 },
            { opacity: 1, transform: 'translate(238px, 138px) rotate(28deg) scale(1.3)' }], msUntilHit, { easing: 'linear' });
    }

    knifeLanded() { this.knifeThrown = false; }

    /** The boulder has landed on the hero. */
    boulderLanded(enemy) {
        this.throwing = false;
        this.sayBriefly(`${enemy.name} stuns you!`);

        // Any swing under way is knocked aside, and starts again once the hero recovers.
        [this.rigs.player, this.svg.querySelector('.sword-arm'), this.svg.querySelector('.wrist')].forEach(part => part?.getAnimations().forEach(animation => animation.cancel()));
        this.windup.player = false;
        this.setStunned(true);

        this.hit('player', false);
        this.shake();
        this.animate(this.svg.querySelector('.shock'), [
            { opacity: 1, transform: 'scale(.2)' },
            { opacity: 0, transform: 'scale(3.2, 2.4)' }], 650 / this.speed);
        this.svg.querySelectorAll('.rubble').forEach((stone, index, all) => {
            const sideways = (index / (all.length - 1) - 0.5) * 170;
            const height = 60 - Math.abs(sideways) * 0.35 + (index % 2) * 28;
            this.animate(stone, [
                { opacity: 1, transform: 'translate(108px, 205px) scale(1.3)', easing: 'ease-out' },
                { opacity: 1, transform: `translate(${108 + sideways * 0.6}px, ${205 - height}px) rotate(${sideways * 2}deg)`, offset: 0.45, easing: 'ease-in' },
                { opacity: 1, transform: `translate(${108 + sideways}px, 230px) rotate(${sideways * 4}deg) scale(.9)`, offset: 0.85 },
                { opacity: 0, transform: `translate(${108 + sideways}px, 230px) rotate(${sideways * 4}deg) scale(.9)` }], 800 / this.speed, { easing: 'linear' });
        });
    }

    /** While stunned the hero droops and sways, with stars circling overhead. */
    setStunned(stunned) {
        this.stunned = stunned;
        if (stunned) this.stopMeal();
        this.svg?.classList.toggle('stunned', stunned);
    }

    /** Redraws an enemy that has more than one form, squashing it down and springing it back up as the new one. */
    changeForm(enemy) {
        this.form = enemy.currentForm;
        this.say(this.form === 'thorns' ? `${enemy.name} grows thorns!` : `${enemy.name} starts healing!`);
        const body = this.rigs.enemy.querySelector('.breathe');
        body.innerHTML = this.enemyArt.draw(this.form);
        this.animate(body, [
            { transform: 'scale(1.18, .55)', filter: 'brightness(2.2)' },
            { transform: 'scale(.9, 1.15)', filter: 'brightness(1.4)', offset: 0.5 },
            { transform: 'none', filter: 'none' }], 600 / this.speed);
    }

    /** The coat bursts when it breaks, and swells back over the enemy when it returns. */
    changeCoat(enemy) {
        this.coated = enemy.coat > 0;
        this.say(this.coated ? 'The slime coat grows back!' : 'The slime coat breaks!');
        const coat = this.rigs.enemy.querySelector('.coat');
        coat.style.opacity = this.coated ? 1 : 0;
        this.animate(coat, this.coated ? [
            { opacity: 1, transform: 'scale(1.05, 0)' },
            { opacity: 1, transform: 'scale(.96, 1.1)', offset: 0.7 },
            { opacity: 1, transform: 'none' }] : [
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: 'scale(1.35, 1.25)' }], (this.coated ? 600 : 350) / this.speed);
    }

    /** The dragon rears back with its jaws opening, and the flames burst out as its breath timer runs out. */
    breatheFire(msUntilHit) {
        this.breathing = true;
        const total = msUntilHit + 950 / this.speed;
        const at = (ms) => Math.min(1, (msUntilHit + ms / this.speed) / total);
        const inhaled = msUntilHit * 0.75 / total;
        const pose = (selector, back, forward) => this.animate(selector ? this.rigs.enemy.querySelector(selector) : this.rigs.enemy, [
            { transform: 'none' },
            { transform: back, offset: inhaled },
            { transform: forward, offset: at(60) },
            { transform: forward, offset: at(650) },
            { transform: 'none' }], total, { easing: 'linear' });
        pose(null, 'translateX(16px) rotate(4deg)', 'translateX(-10px) rotate(-2deg)');
        pose('.head', 'translate(10px, -6px) rotate(24deg)', 'translate(-8px, 6px) rotate(-7deg)');
        pose('.jaw', 'rotate(-12deg)', 'rotate(-30deg)');
        this.animate(this.rigs.enemy.querySelector('.maw'), [
            { opacity: 0 }, { opacity: 1, offset: inhaled * 0.5 }, { opacity: 1, offset: at(700) }, { opacity: 0 }], total, { easing: 'linear' });

        this.animate(this.svg.querySelector('.fire'), [
            { opacity: 1, transform: 'scale(.08, .15)' },
            { opacity: 1, transform: 'scale(1)', offset: 0.18 },
            { opacity: 1, transform: 'scale(1.05, .92)', offset: 0.32 },
            { opacity: 1, transform: 'scale(.98, 1.07)', offset: 0.46 },
            { opacity: 1, transform: 'scale(1.06, .94)', offset: 0.6 },
            { opacity: 1, transform: 'scale(1, 1.05)', offset: 0.74 },
            { opacity: 0, transform: 'scale(1.1, .7)' }], 800 / this.speed, { delay: Math.max(0, msUntilHit - 60), easing: 'linear' });
        this.svg.querySelectorAll('.cinder').forEach((cinder, index) => this.animate(cinder, [
            { opacity: 1, transform: 'translate(168px, 116px) scale(.5)' },
            { opacity: 1, transform: `translate(${96 - index * 9}px, ${96 + index * 17}px) scale(1.2)`, offset: 0.6 },
            { opacity: 0, transform: `translate(${50 - index * 7}px, ${66 + index * 24}px) scale(.4)` }], 520 / this.speed, { delay: Math.max(0, msUntilHit - 60) + index * 60 / this.speed }));
    }

    /** The flames have reached the hero. */
    breath() {
        this.breathing = false;
        this.shake(0.6);
    }

    /** The dragon's last moment, ending in the pose where the ending takes over. */
    stagger() {
        this.stopMeal();
        this.shake(1);
        this.animate(this.rigs?.enemy, [
            { transform: 'none' },
            { transform: 'translateX(9px) rotate(5deg)', offset: 0.3 },
            { transform: 'translateX(-3px) rotate(-2deg)', offset: 0.7 },
            { transform: 'none' }], 650, { easing: 'ease-in-out' });
    }

    die(who) {
        const direction = who === 'enemy' ? 1 : -1;
        const rig = this.rigs?.[who];
        if (!rig) return;
        this.stopMeal();
        if (who === 'player') this.svg.classList.remove('stunned', 'poison', 'burning');
        if (this.calm.matches) { rig.style.opacity = 0.2; return; }
        this.animate(rig, [
            { transform: 'none', opacity: 1 },
            { transform: `translateX(${direction * 10}px) rotate(${direction * -8}deg)`, opacity: 1, offset: 0.25 },
            { transform: `translate(${direction * 30}px, 18px) rotate(${direction * 24}deg) scale(1, .6)`, opacity: 0 }],
            650, { fill: 'forwards', easing: 'ease-in' });
    }
}
