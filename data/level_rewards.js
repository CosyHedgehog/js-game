/** The three kinds of reward. Each level offers one of each, and the hero can switch between them. */
const LEVEL_PATHS = [
    { name: 'Attacker', picture: () => Icons.stat('attack') },
    { name: 'Defender', picture: () => Icons.stat('defense') },
    { name: 'Crafter', picture: () => Icons.event('forge') }
];

/**
 * What each path gives at each level, in the order of LEVEL_PATHS. Later levels are worth more.
 * A reward has any of: speed (seconds faster), attack, defense, maxHealth, gold, upgrades (free gear upgrades).
 */
const LEVEL_REWARDS = {
    2: [{ speed: 0.1 }, { maxHealth: 2 }, { gold: 15 }],
    3: [{ speed: 0.2 }, { maxHealth: 4 }, { gold: 30 }],
    4: [{ attack: 1 }, { defense: 1 }, { upgrades: 1 }],
    5: [{ attack: 1, maxHealth: 5 }, { defense: 1, maxHealth: 5 }, { upgrades: 2 }]
};

const LevelRewards = {
    describe({ speed, attack, defense, maxHealth, gold, upgrades }) {
        return [
            speed && `Attack ${speed}s faster`,
            attack && `+${attack} attack`,
            defense && `+${defense} defense`,
            maxHealth && `+${maxHealth} max health`,
            gold && `+${gold} gold`,
            upgrades && (upgrades === 1 ? '1 free upgrade' : `${upgrades} free upgrades`)
        ].filter(Boolean).join(' and ');
    },

    /** Gives everything except upgrades, which need a screen of their own. */
    give({ speed = 0, attack = 0, defense = 0, maxHealth = 0, gold = 0 }, player) {
        player.levelBonus.speed += speed;
        player.levelBonus.attack += attack;
        player.levelBonus.defense += defense;
        player.maxHealth += maxHealth;
        if (maxHealth) player.heal(maxHealth);
        if (gold) player.addGold(gold);
    },

    /** Every level side by side, with the current one lit up and earlier picks marked. */
    table(currentLevel, picks) {
        const rows = Object.entries(LEVEL_REWARDS).map(([level, rewards]) => `
            <tr class="${Number(level) === currentLevel ? 'is-now' : Number(level) < currentLevel ? 'is-past' : ''}"><th scope="row">${level}</th>${rewards.map((reward, index) =>
                `<td class="${picks[level] === index ? 'is-picked' : ''}">${LevelRewards.describe(reward)}</td>`).join('')}</tr>`);
        return `<table class="level-table">
            <thead><tr><th scope="col">Level</th>${LEVEL_PATHS.map(({ name }) => `<th scope="col">${name}</th>`).join('')}</tr></thead>
            <tbody>${rows.join('')}</tbody></table>`;
    }
};
