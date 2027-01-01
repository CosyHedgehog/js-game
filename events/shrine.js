/** How much of the hero's max health the shrine asks for. */
const SHRINE_HEALTH_SHARE = 0.8;

/** An old stone face in the woods. What the hero offers flies into its bowl, and its power answers. */
class Shrine {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    /** It takes rings, and any weapon or armour better than wood and leather. */
    static wants(item) { return item?.type === 'ring' || (['weapon', 'armor'].includes(item?.type) && item.rarity !== 'common'); }

    handle() {
        this.game.state = 'shrine';
        this.game.addLog('An ancient shrine pulses with power.');
        this.showOffers();
    }

    showOffers() {
        this.ui.renderPick({
            title: 'Ancient Shrine',
            text: 'The stone hums. What will you offer?',
            scene: this.drawScene(),
            canLeave: true,
            options: this.offers,
            onPick: ({ run }) => run(),
            onBagChange: () => this.ui.pickUI.drawOptions(this.offers)
        });
    }

    get offers() {
        const { player } = this.game;
        const cost = Math.floor(player.getMaxHealth() * SHRINE_HEALTH_SHARE);
        // What the hero gets stands out. The price is a quiet line below it, and gives way to the reason if they can't pay.
        const offer = (name, picture, gift, price, blocked, run) =>
            ({ name, picture, description: `<b>${gift}</b>${blocked ? '' : `<span class="pick-price">${price}</span>`}`, blocked, run });
        return [
            offer('Offer health', Icons.stat('attack'), '+1 attack', `Costs ${cost} health`,
                player.health <= cost && `Needs ${cost + 1} health`,
                () => this.accept('attack', () => {
                    player.takeRawDamage(cost);
                    player.baseAttack++;
                    player.shrineAttackIncrease++;
                })),
            offer('Offer item', Icons.stat('defense'), '+1 defense', 'Costs iron, steel or a ring',
                !player.inventory.some(Shrine.wants) && 'Needs iron, steel or a ring',
                () => this.chooseItem()),
            offer('Offer relic', Icons.event('relic_room'), 'A random new relic', 'Costs one of yours',
                !player.relics.length && 'Needs a relic to swap',
                () => this.chooseRelic())
        ];
    }

    /** Shows a list in place of the three offerings, and keeps the drawing as it is. `redraw` runs when the bag changes. */
    showList({ title, text, rows, onOffer, redraw = null }) {
        if (!rows) return this.showOffers();
        const { area } = this.ui.pickUI;
        area.querySelector('h3').textContent = title;
        area.querySelector('.ui-description').textContent = text;
        let list = area.querySelector('.shrine-list');
        if (!list) {
            list = document.createElement('div');
            list.className = 'item-rows shrine-list';
            area.querySelector('.pick-options').replaceWith(list);
            const back = document.createElement('button');
            back.type = 'button';
            back.className = 'leave-button';
            back.textContent = 'Back';
            back.onclick = () => this.showOffers();
            area.querySelector('.leave-button').replaceWith(back);
            this.scrollToTop();
        }
        list.innerHTML = rows;
        list.querySelectorAll('[data-row]').forEach(button => { button.onclick = () => onOffer(Number(button.dataset.row)); });
        this.ui.pickUI.onBagChange = redraw;
    }

    scrollToTop() {
        for (let box = this.ui.pickUI.area; box; box = box.parentElement) box.scrollTop = 0;
    }

    chooseItem() {
        const { player } = this.game;
        const worn = Object.values(player.equipment);
        // The cheapest comes first, because everything earns the same gift.
        const rows = player.inventory.map((item, index) => ({ item, index })).filter(({ item }) => Shrine.wants(item)).sort((a, b) => a.item.value - b.item.value)
            .map(({ item, index }) => ItemRow.html(this.ui, item, { tag: worn.includes(index) ? 'Equipped' : '', button: { key: index, label: 'Offer' } })).join('');
        this.showList({
            title: 'Offer an item', text: 'You get +1 defense. Wood and leather are too plain.', rows,
            onOffer: (index) => this.giveItem(index), redraw: () => this.chooseItem()
        });
    }

    giveItem(index) {
        const { player } = this.game;
        const item = player.inventory[index];
        this.throwIn('defense', this.ui.getItemSprite(item));
        this.game.addLog(`You offer your ${item.name}.`);
        this.accept('defense', () => {
            Object.keys(player.equipment).forEach(slot => { if (player.equipment[slot] === index) player.equipment[slot] = null; });
            player.inventory[index] = null;
            player.health = Math.min(player.health, player.getMaxHealth());
            player.baseDefense++;
            player.shrineDefenseIncrease++;
        });
    }

    chooseRelic() {
        const { relics } = this.game.player;
        this.showList({
            title: 'Offer a relic', text: 'You get a random new one back. This one is gone for good.',
            rows: relics.map((relic, index) => ItemRow.html(this.ui, { ...relic, type: 'relic' }, { button: { key: index, label: 'Offer' } })).join(''),
            onOffer: (index) => this.giveRelic(relics[index])
        });
    }

    giveRelic(given) {
        const { player } = this.game;
        const [fresh] = PickUI.sample(Object.values(RELICS).filter(({ id }) => id !== given.id && !player.hasRelic(id)), 1);
        // With every relic in hand there is nothing new to give.
        if (!fresh) return this.showOffers();
        this.throwIn('relic', Icons.relic(given));
        this.game.addLog(`You offer your ${given.name}.`);
        player.removeRelic(given.id);
        player.addRelic(fresh);
        this.ui.pickUI.onBagChange = null;

        // The new relic rises out of the bowl and then goes to the hero.
        const scene = document.querySelector('.shrine-scene');
        scene.lastElementChild.insertAdjacentHTML('beforeend', `<g transform="translate(236 52)" stroke="none"><g class="shrine-new">
            <circle r="25" fill="${RelicRoom.GLOWS[fresh.rarity] || RelicRoom.GLOWS.common}" opacity=".35"/>${this.sized(Icons.relic(fresh), 42)}</g></g>`);
        scene.classList.add('is-given', 'gives-relic');
        this.ui.resultUI.showOnPick({ title: 'The shrine accepts', text: fresh.name, showMs: 5200 });
        const result = this.ui.pickUI.area.querySelector('.pick-result');
        result.classList.add('shrine-reveal');
        result.insertAdjacentHTML('beforeend', `<p class="ui-description">${fresh.description}</p>`);
        this.scrollToTop();
        // The hero's relics only change on screen once the new one has been seen.
        setTimeout(() => this.ui.renderRelics(), 2000);
    }

    /** Sets the picture of what the hero throws into the bowl. */
    throwIn(gift, picture) {
        document.querySelector(`.shrine-offering.for-${gift}`).innerHTML = `<g class="shrine-gift">${this.sized(picture, 36)}</g>`;
    }

    /** An icon that fits in the drawing, with its middle at 0,0. */
    sized(picture, size) {
        return picture.replace('<svg ', `<svg x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" overflow="visible" `);
    }

    /** `gift` is the stat the shrine raises, which decides what the scene shows. */
    accept(gift, run) {
        const { player } = this.game;
        const stats = () => [['Attack', player.getAttack()], ['Defense', player.getDefense()], ['Speed', player.getAttackSpeed()], ['Max health', player.getMaxHealth()], ['Health', player.health]];
        const before = stats();
        this.ui.pickUI.onBagChange = null;
        run();
        const changes = stats().map(([label, to], i) => {
            const from = before[i][1], isSpeed = label === 'Speed';
            const show = (value) => isSpeed ? `${value.toFixed(1)}s` : value;
            return [label, show(from), show(to), isSpeed ? to > from : to < from];
        }).filter(([, from, to]) => from !== to);
        this.game.addLog(`The shrine accepts your offering. ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        document.querySelector('.shrine-scene').classList.add('is-given', `gives-${gift}`);
        this.ui.renderAll();
        this.ui.resultUI.showOnPick({ title: 'The shrine accepts', changes, showMs: 3300 });
        this.scrollToTop();
    }

    drawScene() {
        const { shape, flat, line, symbols } = IconPen;
        const STONE = '#8b8d80', STONE_DARK = '#6b6e63', STONE_LIGHT = '#a7a999', MOSS = '#6f8f3a';

        const trunk = (x, width, colour) => flat(`M${x} 0H${x + width}L${x + width + 5} 160H${x - 6}Z`, colour);
        const woods = [[20, 16], [96, 12], [184, 14], [236, 10], [372, 14], [428, 18]].map(([x, width]) => trunk(x, width, '#1f3029')).join('')
            + [[-6, 20], [60, 14], [140, 18], [398, 16]].map(([x, width]) => trunk(x, width, '#2a4035')).join('')
            + flat('M-10-10H460V16Q430 40 400 22Q366 46 330 24Q290 40 256 20Q214 44 176 22Q134 42 100 20Q60 46 28 24Q8 38-10 26Z', '#1f3029');
        const mist = [[60, 150, 90], [250, 156, 120], [400, 148, 80]].map(([x, y, width], i) =>
            `<ellipse class="shrine-mist" style="animation-delay:-${i * 2}s" cx="${x}" cy="${y}" rx="${width}" ry="9" fill="#cfe3d2" opacity=".14"/>`).join('');
        const fireflies = [[40, 90], [116, 60], [204, 84], [246, 50], [388, 78], [424, 116], [176, 128]].map(([x, y], i) =>
            `<circle class="shrine-firefly" style="animation-delay:-${i * 0.9}s" cx="${x}" cy="${y}" r="2" fill="#e8f7a0"/>`).join('');

        const idol = `
            ${shape('M-74 12H74V26H-74Z', STONE_DARK)}${shape('M-60 0H60V13H-60Z', STONE)}
            ${shape('M-44 0V-70Q-42-112 0-112Q42-112 44-70V0Z', STONE)}${flat('M12-110Q41-106 42.500-70V-1.500H22Z', STONE_DARK)}
            <g class="shrine-power" stroke="none"><path d="M-33-60H-13V-47H-33ZM13-60H33V-47H13Z"/><path d="M-17-19H17V-11H-17Z" opacity=".7"/></g>
            ${shape('M-38-80H38V-62H12L9-30H-9L-12-62H-38Z', STONE_LIGHT)}
            ${line('M-30-94L-22-86L-26-80M34-34L26-26L32-16', STONE_DARK, 2.5)}
            ${flat('M-42-76Q-40-106-10-110Q-20-100-24-92Q-30-94-32-84Q-38-84-42-76ZM-60 0H-30Q-36 8-42 3Q-50 10-60 6Z', MOSS)}`;
        const runestone = (x, height, rune) => `<g transform="translate(${x} 160)">${shape(`M-13 0L-11-${height}Q0-${height + 9} 11-${height - 4}L13 0Z`, STONE_DARK)}
            <path class="shrine-rune" d="${rune}" transform="translate(0 -${height / 2})" fill="none" stroke-width="3"/></g>`;
        const bowl = `
            ${shape('M-7-24H7L10 0H-10Z', STONE_DARK)}
            <g class="shrine-fire" stroke="none"><g class="scene-flame"><path class="shrine-power" d="M0-30Q-15-34-11-47Q-9-54-4-58Q-4-50 0-49Q0-60 6-66Q7-57 11-51Q16-38 0-30Z"/><path d="M0-31Q-7-34-4-42Q0-38 2-45Q8-36 0-31Z" fill="#fff" opacity=".75"/></g></g>
            ${shape('M-19-36H19Q16-22 0-22Q-16-22-19-36Z', STONE)}`;

        const offering = (gift, art) => `<g class="shrine-offering for-${gift}">${[0, 0.16, 0.32].map(delay => `<g class="shrine-gift" style="animation-delay:${delay}s">${art}</g>`).join('')}</g>`;
        const heart = (fill) => `<path d="${symbols.heart}" transform="scale(1.300)" fill="${fill}" stroke-width="1.700"/>`;
        const reward = (gift, symbol, turn = 0) => `<path class="for-${gift}" d="${symbols[symbol]}" transform="rotate(${turn}) scale(2.200)" fill="#fff" stroke-width="1.200"/>`;

        return SceneArt.frame('shrine-scene', SceneArt.fade('shrine-dusk', '#2f4a45', '#7d9a7c') +
            '<linearGradient id="shrine-beam" x1="0" y1="0" x2="0" y2="1"><stop class="shrine-beam-top" offset="0"/><stop class="shrine-beam-end" offset="1"/></linearGradient>', `
            <g stroke="none"><path d="M0 0H450V190H0Z" fill="url(#shrine-dusk)"/>${woods}
                <path d="M0 156Q110 150 230 155T450 154V190H0Z" fill="#3b5230"/></g>
            ${runestone(214, 40, 'M-4-8V8M-4-8L5-2L-4 3')}
            ${runestone(424, 48, 'M0-9V9M-6-3L0 3L6-3')}
            <g transform="translate(320 138)"><circle class="shrine-halo shrine-power" cy="-56" r="70" stroke="none"/><g class="shrine-idol">${idol}</g></g>
            <g transform="translate(236 172)">${bowl}</g>
            <g transform="translate(130 0)">
                <path class="shrine-beam" d="M-24 0H24L36 176H-36Z" fill="url(#shrine-beam)" stroke="none"/>
                <g transform="translate(0 174)">${SceneArt.hero(this.game.player)}</g>
                <g transform="translate(26 116)">
                    ${offering('attack', heart('#ee5a62'))}
                    <g class="shrine-offering for-defense"></g><g class="shrine-offering for-relic"></g>
                </g>
                <g transform="translate(0 52)"><g class="shrine-reward">${reward('attack', 'sword', 45)}${reward('defense', 'shield')}</g></g>
            </g>
            <g stroke="none">${mist}${fireflies}</g>`);
    }
}
