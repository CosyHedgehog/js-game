/** The armour station: one piece of armour or a shield gets sturdier or adds health. */
class Armoury {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.addLog("You find an armourer's tools. You can improve one piece of armour.");
        this.ui.renderUpgrade({ title: 'Armour Station', place: 'armour', modes: [this.mode], usesHammer: true });
    }

    get mode() {
        const { player } = this.game;
        return {
            name: 'Armour',
            work: 'hammer',
            hint: 'Improve one piece of armour.',
            empty: 'You have no armour to improve.',
            choices: () => player.inventory.flatMap((item, index) => item?.type === 'armor' ? [{ item, indexes: [index] }] : []),
            options: ({ item }) => [
                this.improve(item, { name: 'Reinforce', done: 'Reinforced', stat: 'defense', icon: 'defense', label: 'Defense', text: 'Defense', add: 1 }),
                this.improve(item, { name: 'Fortify', done: 'Fortified', stat: 'maxHealth', icon: 'health', label: 'Max health', text: 'Max HP', add: 3 })
            ]
        };
    }

    improve(item, { name, done, stat, icon, label, text, add }) {
        const before = item.stats?.[stat] || 0;
        const after = before + add;
        return {
            name,
            kind: name.toLowerCase(),
            done,
            picture: Icons.stat(icon),
            blocked: item[`is${done}`] && `Already ${done.toLowerCase()}`,
            changes: [[label, before, after]],
            make: () => ({
                ...item,
                name: `${done} ${item.name}`,
                [`is${done}`]: true,
                stats: { ...item.stats, [stat]: after },
                description: Sharpen.describe(item.description, text, `+${after}`),
                value: Math.floor(item.value * 1.2)
            })
        };
    }
}
