/** Two chests, and you can open one: a plain one with gold, or a locked one that uses up Thief's Tools. */
class TreasureRoom {
    static PLAIN_GOLD = [3, 6];
    static LOCKED_GOLD = [4, 6];

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const tools = player.inventory.find(item => item?.id === 'thief_tools');
        const canUnlock = Boolean(tools);
        this.game.state = 'treasure_room';
        this.game.addLog('You find two treasure chests.');
        this.ui.renderPick({
            scene: this.drawScene(),
            title: 'Treasure',
            text: 'You can open one chest.',
            options: [
                {
                    name: 'Plain chest',
                    description: `${TreasureRoom.PLAIN_GOLD.join('–')} gold`,
                    picture: Icons.event('treasure_room'),
                    run: () => this.open('plain', TreasureRoom.PLAIN_GOLD, [], 'The lid creaks open…')
                },
                {
                    name: 'Locked chest',
                    description: `${TreasureRoom.LOCKED_GOLD.join('–')} gold and a good weapon or piece of armour${canUnlock ? player.willSurviveUse(tools) ? ' (wears your tools)' : ' (breaks your tools)' : ''}`,
                    picture: Icons.event('locked_chest'),
                    blocked: !canUnlock && 'Needs Thief’s Tools',
                    run: () => {
                        const isBroken = this.game.breakTool('thief_tools');
                        const text = isBroken ? 'The lock clicks open, and your tools break.' : 'Careful Hands: the lock clicks open, and your tools hold.';
                        this.open('locked', TreasureRoom.LOCKED_GOLD, [this.game.createItem(this.pickGear())], text);
                    }
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    /** The hero opens the chest in the scene, and then the loot is shown. `kind` is "plain" or "locked". */
    open(kind, goldRange, items, text) {
        const gold = this.game.getRandomInt(...goldRange);
        this.game.addLog(`You open the ${kind} chest and find ${[`${gold} gold`, ...items.map(item => item.name)].join(' and ')}!`);

        const scene = document.querySelector('.treasure-scene');
        scene.classList.add(`opens-${kind}`);
        scene.querySelector(`.chest.is-${kind}`).classList.add('is-opening');
        if (items.length) scene.querySelector('.chest-prize').innerHTML = `<svg x="-22" y="-22" width="44" height="44" viewBox="0 0 48 48" overflow="visible">${this.ui.getItemSprite(items[0])}</svg>`;
        this.ui.resultUI.showOnPick({
            title: 'Treasure!', text, showMs: kind === 'locked' ? 3700 : 2500,
            onDone: () => this.game.enterLootState(gold, items, 'Treasure!')
        });
    }

    drawScene() {
        const { shape, flat, line } = IconPen;
        const FLOOR = 166;

        const rocks = flat('M0 0H450V22L424 58L406 20L384 40L366 14L332 34L318 12L262 24L240 60L222 20L190 30L168 10L128 46L112 16L70 30L48 62L30 24L0 48Z', '#1b161d')
            + flat('M0 48Q26 90 14 166H0ZM450 60Q420 100 436 166H450Z', '#1b161d') + flat('M60 166Q80 120 120 128Q150 108 178 132Q210 118 240 142Q280 112 318 130Q360 104 392 134Q420 128 430 166Z', '#352b33');
        const glints = [[96, 150], [182, 152], [286, 146], [400, 150], [262, 158]].map(([x, y], i) =>
            `<path class="chest-glint" style="animation-delay:-${i * 0.6}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 6}Q${x + 1} ${y - 1} ${x + 6} ${y}Q${x + 1} ${y + 1} ${x} ${y + 6}Q${x - 1} ${y + 1} ${x - 6} ${y}Q${x - 1} ${y - 1} ${x} ${y - 6}Z" fill="#ffe9a8"/>`).join('');
        const pebbles = [[130, 176], [276, 180], [300, 176], [420, 178]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#5b4a44"/>`).join('');

        const coins = [[-62, -58], [-44, -84], [-30, -66], [-14, -96], [4, -78], [18, -100], [34, -70], [50, -88], [66, -60]].map(([dx, up], i) =>
            `<g class="chest-coin" style="--dx:${dx}px;--up:${up}px;--late:${(i % 4) * 0.07}s"><circle cy="-44" r="5.500" fill="#e8b24a"/><circle cy="-44" r="2.800" fill="#f7d27a" stroke="none"/></g>`).join('');
        const chest = (x, kind, wood, shade, metal, lock) => `
            <g class="chest is-${kind}" transform="translate(${x} ${FLOOR + 6})">
                <ellipse rx="46" ry="5" fill="${SceneArt.INK}" opacity=".5" stroke="none"/>
                <path class="chest-shine" d="M-30-40L-64-150H64L30-40Z" fill="url(#chest-shine)" stroke="none"/>
                ${shape('M-37-34L-33-49H33L37-34Z', '#17110f')}
                ${shape('M-33-33Q-24-44-10-42Q2-50 14-43Q28-44 33-33Z', '#e8b24a')}
                <g class="chest-lid">${shape('M-38-34Q-38-60-20-60H20Q38-60 38-34Z', wood)}${shape('M-27-34V-59H-17V-34ZM17-34V-59H27V-34Z', metal)}</g>
                ${coins}
                ${shape('M-38-34H38V0H-38Z', wood)}${flat('M-36.700-12H36.700V-1.300H-36.700Z', shade)}
                ${shape('M-27-34H-17V0H-27ZM17-34H27V0H17Z', metal)}${lock}
            </g>`;
        const clasp = shape('M-7-38H7V-22H-7Z', '#e8b24a') + line('M0-32V-28', SceneArt.INK, 3);
        const padlock = `<g class="chest-lock">${line('M-6-28V-35Q-6-42 0-42Q6-42 6-35V-28', SceneArt.INK, 7)}${line('M-6-28V-35Q-6-42 0-42Q6-42 6-35V-28', '#cfe3ee', 3)}${shape('M-11-29H11V-10H-11Z', '#e8b24a')}${line('M0-22V-17', SceneArt.INK, 4)}</g>`;

        return SceneArt.frame('treasure-scene',
            '<linearGradient id="chest-shine" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe07a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></linearGradient>', `
            <g stroke="none"><path d="M0 0H450V190H0Z" fill="#453840"/>${rocks}</g>
            ${SceneArt.torch(108)}${SceneArt.torch(259)}
            ${shape(`M-10 ${FLOOR}Q120 ${FLOOR - 5} 230 ${FLOOR}T460 ${FLOOR}V200H-10Z`, '#6d5947')}
            <g stroke="none">${pebbles}</g>
            ${chest(218, 'plain', '#a5623a', '#7a4526', '#e8b24a', clasp)}
            ${chest(368, 'locked', '#626b7b', '#4a5162', '#aab4c2', padlock)}
            <g stroke="none">${glints}</g>
            <g transform="translate(64 ${FLOOR + 10})"><g class="chest-hero">${SceneArt.hero(this.game.player)}</g></g>
            <g transform="translate(350 ${FLOOR - 18})"><g class="chest-tools"><svg x="-16" y="-14" width="30" height="30" viewBox="0 0 48 48" overflow="visible">${this.ui.getItemSprite(ITEMS.thief_tools)}</svg></g></g>
            <g transform="translate(368 ${FLOOR - 40})"><g class="chest-prize"></g></g>`);
    }

    /** Iron gear for the first 10 rounds, steel for the last 10, and either in between. */
    pickGear() {
        const { currentRound } = this.game;
        const steelChance = currentRound <= 10 ? 0 : currentRound <= 20 ? 0.5 : 1;
        const [id] = PickUI.sample(Math.random() < steelChance ? RARE_ITEMS : UNCOMMON_ITEMS, 1);
        return id;
    }
}
