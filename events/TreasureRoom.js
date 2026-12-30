/** Two chests, and you can open one: a plain one with gold, or a locked one that uses up Thief's Tools. */
class TreasureRoom {
    static PLAIN_GOLD = [3, 6];
    static LOCKED_GOLD = [4, 6];

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const canUnlock = this.game.player.hasItem('thief_tools');
        this.game.state = 'treasure_room';
        this.game.addLog('You find two treasure chests.');
        this.ui.renderPick({
            title: 'Treasure',
            text: 'You can open one chest.',
            options: [
                {
                    name: 'Plain chest',
                    description: `${TreasureRoom.PLAIN_GOLD.join('–')} gold`,
                    picture: Icons.event('treasure_room'),
                    run: () => this.open('plain chest', TreasureRoom.PLAIN_GOLD, [])
                },
                {
                    name: 'Locked chest',
                    description: `${TreasureRoom.LOCKED_GOLD.join('–')} gold and a good weapon or piece of armour${canUnlock ? ' (breaks your tools)' : ''}`,
                    picture: Icons.event('locked_chest'),
                    blocked: !canUnlock && 'Needs Thief’s Tools',
                    run: () => {
                        this.game.breakTool('thief_tools');
                        this.open('locked chest', TreasureRoom.LOCKED_GOLD, [this.game.createItem(this.pickGear())]);
                    }
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    open(name, goldRange, items) {
        const gold = this.game.getRandomInt(...goldRange);
        this.game.addLog(`You open the ${name} and find ${[`${gold} gold`, ...items.map(item => item.name)].join(' and ')}!`);
        this.game.enterLootState(gold, items, 'Treasure!');
    }

    /** Iron gear for the first 10 rounds, steel for the last 10, and either in between. */
    pickGear() {
        const { currentRound } = this.game;
        const steelChance = currentRound <= 10 ? 0 : currentRound <= 20 ? 0.5 : 1;
        const [id] = PickUI.sample(Math.random() < steelChance ? RARE_ITEMS : UNCOMMON_ITEMS, 1);
        return id;
    }
}
