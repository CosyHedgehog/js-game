/** Two chests, and you can open one: a plain one with gold, or a locked one that uses up Thief's Tools. */
class TreasureRoom {
    static PLAIN_GOLD = [4, 8];
    static LOCKED_GOLD = [5, 8];
    static TALENT_GOLD = 5; // Extra in each chest with the Careful Hands talent.

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const tools = player.inventory.find(item => item?.id === 'thief_tools');
        const canUnlock = Boolean(tools);
        const extra = player.hasTalent('careful_hands') ? TreasureRoom.TALENT_GOLD : 0;
        const [plainGold, lockedGold] = [TreasureRoom.PLAIN_GOLD, TreasureRoom.LOCKED_GOLD].map(range => range.map(gold => gold + extra));
        this.game.state = 'treasure_room';
        this.game.addLog('You find two treasure chests.');
        this.ui.renderPick({
            scene: TreasureRoom.drawScene(this.ui),
            title: 'Treasure Room',
            text: 'You can open one chest.',
            options: [
                {
                    name: 'Plain chest',
                    description: `${plainGold.join('–')} gold`,
                    picture: Icons.event('treasure_room'),
                    run: () => this.open('plain', plainGold, [], 'The lid creaks open…')
                },
                {
                    name: 'Locked chest',
                    description: `${lockedGold.join('–')} gold and a good weapon or piece of armour${canUnlock ? player.willSurviveUse(tools) ? ' (wears your tools)' : ' (breaks your tools)' : ''}`,
                    picture: Icons.event('locked_chest'),
                    blocked: !canUnlock && 'Needs Thief’s Tools',
                    run: () => {
                        const isBroken = this.game.breakTool('thief_tools');
                        const text = isBroken ? 'The lock clicks open, and your tools break.' : 'Careful Hands: the lock clicks open, and your tools hold.';
                        this.open('locked', lockedGold, [this.game.createItem(this.pickGear())], text);
                    }
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    /** Goes straight to the loot screen, where the hero opens the chest first. `kind` is "plain" or "locked". */
    open(kind, goldRange, items, doing) {
        const gold = this.game.getRandomInt(...goldRange);
        this.game.addLog(`You open the ${kind} chest and find ${[`${gold} gold`, ...items.map(item => item.name)].join(' and ')}!`);
        this.game.enterLootState(gold, items, 'Treasure!', { from: 'chest', kind, doing });
    }

    /** The cave without its chests, with its floor at `floor`. */
    static drawCave(floor) {
        const { shape, flat } = IconPen;
        const rocks = flat('M0 0H450V22L424 58L406 20L384 40L366 14L332 34L318 12L262 24L240 60L222 20L190 30L168 10L128 46L112 16L70 30L48 62L30 24L0 48Z', '#1b161d')
            + flat('M0 48Q26 90 14 166H0ZM450 60Q420 100 436 166H450Z', '#1b161d') + flat('M60 166Q80 120 120 128Q150 108 178 132Q210 118 240 142Q280 112 318 130Q360 104 392 134Q420 128 430 166Z', '#352b33');
        const pebbles = [[130, 176], [276, 180], [300, 176], [420, 178]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#5b4a44"/>`).join('');
        return `<g stroke="none"><path d="M0 0H450V190H0Z" fill="#453840"/>${rocks}</g>
            ${SceneArt.torch(108)}${SceneArt.torch(259)}
            ${shape(`M-10 ${floor}Q120 ${floor - 5} 230 ${floor}T460 ${floor}V200H-10Z`, '#6d5947')}
            <g stroke="none">${pebbles}</g>`;
    }

    /** `opens` is the kind of chest being opened, and `loot` a drawing of what comes out of it. */
    static drawScene(ui, { opens = '', loot = '' } = {}) {
        const { shape, flat, line } = IconPen;
        const FLOOR = 166;

        const glints = [[96, 150], [182, 152], [286, 146], [400, 150], [262, 158]].map(([x, y], i) =>
            `<path class="chest-glint" style="animation-delay:-${i * 0.6}s;transform-origin:${x}px ${y}px" d="M${x} ${y - 6}Q${x + 1} ${y - 1} ${x + 6} ${y}Q${x + 1} ${y + 1} ${x} ${y + 6}Q${x - 1} ${y + 1} ${x - 6} ${y}Q${x - 1} ${y - 1} ${x} ${y - 6}Z" fill="#ffe9a8"/>`).join('');

        const chest = (x, kind, wood, shade, metal, lock) => `
            <g class="chest is-${kind} ${kind === opens ? 'is-opening' : ''}" transform="translate(${x} ${FLOOR + 6})">
                <ellipse rx="46" ry="5" fill="${SceneArt.INK}" opacity=".5" stroke="none"/>
                <path class="chest-shine" d="M-30-40L-64-150H64L30-40Z" fill="url(#chest-shine)" stroke="none"/>
                ${shape('M-37-34L-33-49H33L37-34Z', '#17110f')}
                ${shape('M-33-33Q-24-44-10-42Q2-50 14-43Q28-44 33-33Z', '#e8b24a')}
                <g class="chest-lid">${shape('M-38-34Q-38-60-20-60H20Q38-60 38-34Z', wood)}${shape('M-27-34V-59H-17V-34ZM17-34V-59H27V-34Z', metal)}</g>
                ${shape('M-38-34H38V0H-38Z', wood)}${flat('M-36.700-12H36.700V-1.300H-36.700Z', shade)}
                ${shape('M-27-34H-17V0H-27ZM17-34H27V0H17Z', metal)}${lock}
            </g>`;
        const clasp = shape('M-7-38H7V-22H-7Z', '#e8b24a') + line('M0-32V-28', SceneArt.INK, 3);
        const padlock = `<g class="chest-lock">${line('M-6-28V-35Q-6-42 0-42Q6-42 6-35V-28', SceneArt.INK, 7)}${line('M-6-28V-35Q-6-42 0-42Q6-42 6-35V-28', '#cfe3ee', 3)}${shape('M-11-29H11V-10H-11Z', '#e8b24a')}${line('M0-22V-17', SceneArt.INK, 4)}</g>`;

        return SceneArt.frame(`treasure-scene ${opens && `loot-scene opens-${opens}`}`,
            '<linearGradient id="chest-shine" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe07a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></linearGradient>', `
            ${TreasureRoom.drawCave(FLOOR)}
            ${chest(218, 'plain', '#a5623a', '#7a4526', '#e8b24a', clasp)}
            ${chest(368, 'locked', '#626b7b', '#4a5162', '#aab4c2', padlock)}
            <g stroke="none">${glints}</g>
            <g transform="translate(64 ${FLOOR + 10})"><g class="chest-hero">${opens ? '<g class="loot-hero"></g>' : SceneArt.hero(ui.game.player)}</g></g>
            <g transform="translate(350 ${FLOOR - 18})"><g class="chest-tools"><svg x="-16" y="-14" width="30" height="30" viewBox="0 0 48 48" overflow="visible">${ui.getItemSprite(ITEMS.thief_tools)}</svg></g></g>
            ${loot}`);
    }

    /** Iron gear for the first 10 rounds, steel for the last 10, and either in between. */
    pickGear() {
        const { currentRound } = this.game;
        const steelChance = currentRound <= 10 ? 0 : currentRound <= 20 ? 0.5 : 1;
        const [id] = PickUI.sample(Math.random() < steelChance ? RARE_ITEMS : UNCOMMON_ITEMS, 1);
        return id;
    }
}
