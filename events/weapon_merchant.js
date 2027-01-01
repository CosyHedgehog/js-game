/** An arms dealer. At least half of the stock is sharpened, honed or both. Old weapons can be sold here too. */
class WeaponMerchant {
    static STOCK = [4, 5];
    /** What makes a weapon special, and how often. These are the same improvements as at the weapon station. */
    static SPECIALS = [
        { weight: 2, improvements: ['sharpen'] },
        { weight: 2, improvements: ['hone'] },
        { weight: 1, improvements: ['hone', 'sharpen'] }
    ];
    /** How much each improvement adds to the price. */
    static SPECIAL_PRICE = 1.2;

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.game.state = 'weapon_merchant';
        this.game.addLog("You meet a weapon merchant.");
        this.ui.renderStore({
            title: 'Weapon Merchant',
            text: 'Sharpened weapons hit harder, and honed ones are quicker.',
            place: 'merchant',
            lines: { hello: 'Need a weapon?', sold: 'Good choice!', free: 'It’s yours!', bought: 'I’ll take it!' },
            stock: this.generateStock(),
            buys: { wants: (item) => item.type === 'weapon', text: 'Sell weapons you don’t need.', empty: 'You have no weapons to sell.' }
        });
    }

    /** The special weapons come first. */
    generateStock() {
        const { game } = this;
        const count = game.stockCount(...WeaponMerchant.STOCK);
        const weights = this.getTierWeights(game.currentRound);
        const tiers = Object.entries({ early: COMMON_WEAPONS, mid: UNCOMMON_WEAPONS, late: RARE_WEAPONS })
            .map(([tier, weapons]) => ({ weight: weights[tier], weapons }));
        const unused = new Set(); // Every weapon is offered once before any comes back.

        return Array.from({ length: count }, (_, index) => {
            const left = () => tiers.map(({ weight, weapons }) => ({ weight, weapons: weapons.filter(id => unused.has(id)) })).filter(({ weight, weapons }) => weight > 0 && weapons.length);
            if (!left().length) tiers.forEach(({ weapons }) => weapons.forEach(id => unused.add(id)));
            const { weapons } = this.pick(left());
            const id = weapons[game.getRandomInt(0, weapons.length - 1)];
            unused.delete(id);

            const { improvements } = index < count / 2 ? this.pick(WeaponMerchant.SPECIALS) : { improvements: [] };
            const station = new Sharpen(game, this.ui);
            const item = improvements.reduce((weapon, improvement) => station[improvement](weapon).make(), game.createItem(id));
            const value = ITEMS[id].value * WeaponMerchant.SPECIAL_PRICE ** improvements.length;
            return { item, price: Math.ceil(value * 1.3 + game.getRandomInt(0, Math.floor(value * 0.1))) };
        });
    }

    /** Picks one of a list at random. A higher weight comes up more often. */
    pick(list) {
        let roll = Math.random() * list.reduce((sum, { weight }) => sum + weight, 0);
        return list.find(({ weight }) => (roll -= weight) < 0) || list[0];
    }

    // Use the same weighting logic as the Shop/Alchemist
    getTierWeights(round) {
        if (round <= 5) {
            return { early: 90, mid: 10, late: 0 };
        } else if (round <= 10) {
            return { early: 70, mid: 25, late: 5 };
        } else if (round <= 15) {
            return { early: 45, mid: 45, late: 10 };
        } else if (round <= 20) {
            return { early: 20, mid: 55, late: 25 };
        } else if (round <= 25) {
            return { early: 5, mid: 45, late: 50 };
        } else {
            return { early: 0, mid: 30, late: 70 };
        }
    }
}
