/** Max health gained at every level, whatever talent is picked. */
const LEVEL_UP_HEALTH = 2;

/**
 * The talent tree. The hero starts with one point, gets another at each level, and keeps every talent they learn.
 * In each branch the first talent opens the middle two, and either of those opens the last.
 * What a talent does is in game/combat.js and game/player.js: search for its id. Its picture is in game/ui/IconArt.js.
 */
const TALENT_BRANCHES = [
    {
        name: 'Fighter', colour: '#b5532c', talents: [
            { id: 'opening_strike', name: 'Opening Strike', description: 'Your first hit in each fight deals 2 extra damage.' },
            { id: 'find_the_gap', name: 'Find the Gap', description: 'Every 5th attack ignores the enemy’s defense.' },
            { id: 'press_on', name: 'Press On', description: 'When an enemy blocks all of your hit, your next attack comes 0.3s sooner.' },
            { id: 'finish_them', name: 'Finish Them', description: 'Attack 15% faster once an enemy is below half health.' }
        ]
    },
    {
        name: 'Guardian', colour: '#4c8fa0', talents: [
            { id: 'brace', name: 'Brace', description: 'The first attack that would hurt you in each fight does 2 less damage.' },
            { id: 'counter', name: 'Counter', description: 'After you block all of an attack of 2 or more, your next hit deals 1 extra damage.' },
            { id: 'thick_skin', name: 'Thick Skin', description: 'Hits of 4 or more hurt you for 1 less.' },
            { id: 'last_stand', name: 'Last Stand', description: 'Once per fight, damage that would kill you leaves you on 1 health, and nothing can hurt you for 1.5 seconds.' }
        ]
    },
    {
        name: 'Survivor', colour: '#6f8f3a', talents: [
            { id: 'forager', name: 'Forager', description: 'Every monster drops food.' },
            { id: 'feast', name: 'Feast', description: 'The first food you eat in each fight heals 2 extra and doesn’t delay your attack.' },
            { id: 'careful_hands', name: 'Careful Hands', description: 'Thief’s Tools and the Blacksmith Hammer last for one extra use.' },
            { id: 'strong_brew', name: 'Strong Brew', description: 'Attack and defense potions give 1 extra, and speed potions 0.1s extra.' }
        ]
    }
];

const Talents = {
    all: TALENT_BRANCHES.flatMap(branch => branch.talents.map((talent, place) => ({ ...talent, branch, place }))),

    find: (id) => Talents.all.find(talent => talent.id === id),

    /** The talents that lead to this one. Any one of them is enough. */
    leadingTo({ branch, place }) {
        const [first, left, right] = branch.talents;
        return place === 0 ? [] : place === 3 ? [left, right] : [first];
    },

    /** True when the hero could spend a point on it now. */
    isOpen(id, player) {
        const before = Talents.leadingTo(Talents.find(id));
        return !player.hasTalent(id) && (!before.length || before.some(talent => player.hasTalent(talent.id)));
    }
};
