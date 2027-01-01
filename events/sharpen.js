/** The weapon station: one weapon gets sharper or quicker. */
class Sharpen {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.addLog('You find a sharpening stone. You can improve one weapon.');
        this.ui.renderUpgrade({ title: 'Weapon Station', place: 'weapons', modes: [this.mode], usesHammer: true });
    }

    get mode() {
        const { player } = this.game;
        return {
            name: 'Weapons',
            work: 'grind',
            hint: 'Improve one weapon.',
            empty: 'You have no weapon to improve.',
            choices: () => player.inventory.flatMap((item, index) => item?.type === 'weapon' ? [{ item, indexes: [index] }] : []),
            options: ({ item }) => [this.sharpen(item), this.hone(item)]
        };
    }

    sharpen(item) {
        const attack = item.stats.attack || 0;
        return {
            name: 'Sharpen',
            kind: 'sharpen',
            done: 'Sharpened',
            picture: Icons.stat('attack'),
            blocked: item.isSharpened && 'Already sharpened',
            changes: [['Attack', attack, attack + 1]],
            make: () => ({
                ...item,
                name: `Sharpened ${item.name}`,
                isSharpened: true,
                stats: { ...item.stats, attack: attack + 1 },
                description: Sharpen.describe(item.description, 'Attack', `+${attack + 1}`),
                value: Math.floor(item.value * 1.2)
            })
        };
    }

    hone(item) {
        const speed = this.speedOf(item);
        const quicker = Sharpen.honed(speed);
        return {
            name: 'Hone',
            kind: 'hone',
            done: 'Honed',
            picture: Icons.stat('speed'),
            blocked: item.isHoned ? 'Already honed' : quicker === speed && 'As quick as it gets',
            changes: [['Speed', `${speed.toFixed(1)}s`, `${quicker.toFixed(1)}s`]],
            make: () => ({
                ...item,
                name: `Honed ${item.name}`,
                isHoned: true,
                speed: quicker,
                description: Sharpen.describe(item.description, 'Speed', `${quicker.toFixed(1)}s`),
                value: Math.floor(item.value * 1.2)
            })
        };
    }

    /** Honing makes a weapon a fifth quicker, to the nearest tenth of a second so the number shown is the real one. */
    static honed(speed) { return Math.round(speed * 0.8 * 10) / 10; }

    speedOf(item) { return item.speed ?? this.game.player.defaultAttackSpeed; }

    /** Puts a new number in an item's description, adding the line if it has none. */
    static describe(description, label, value) {
        const line = new RegExp(`${label}:? \\+?[\\d.]+s?`);
        return line.test(description) ? description.replace(line, `${label}: ${value}`) : `${description}\n${label}: ${value}`;
    }
}
