/** Max health gained at every level, whatever talent is picked. */
const LEVEL_UP_HEALTH = 2;

/** The level at which the end talents open. */
const END_TALENT_LEVEL = 3;

/**
 * The talent wheel. The hero starts with one point, gets another at each level, and keeps every talent they learn.
 * Each branch has a first talent, and an end talent that also needs END_TALENT_LEVEL.
 * What a talent does is mostly in game/combat.js and game/player.js: search for its id. Its picture is in game/ui/IconArt.js.
 */
const TALENT_BRANCHES = [
    {
        name: 'Fighter', colour: '#b5532c', talents: [
            { id: 'opening_strike', name: 'Opening Strike', description: 'Your first attack in each fight deals 2 more damage.' },
            { id: 'double_strike', name: 'Double Strike', description: 'Every 4th attack hits twice.' }
        ]
    },
    {
        name: 'Guardian', colour: '#4c8fa0', talents: [
            { id: 'shield_up', name: 'Shield Up', description: 'Block all damage from the first hit you take in each fight.' },
            { id: 'thick_skin', name: 'Thick Skin', description: 'Hits of more than 4 damage hurt you for 1 less.' }
        ]
    },
    {
        name: 'Chef', colour: '#6f8f3a', talents: [
            { id: 'hearty_food', name: 'Hearty Food', description: 'Food heals 3 more.' },
            { id: 'fast_food', name: 'Fast Food', description: 'Eating doesn’t delay your attack.' }
        ]
    },
    {
        name: 'Merchant', colour: '#b5862b', talents: [
            { id: 'bounty', name: 'Bounty', description: 'Monsters drop 3 more gold.' },
            { id: 'big_spender', name: 'Big Spender', description: 'Shops, alchemists and merchants have twice as many items.' }
        ]
    }
];

/** Links sit between two branches, and open once the first talent of both is known. */
const TALENT_LINKS = [
    { id: 'counter', name: 'Counter', joins: [0, 1], description: 'Blocking 3 or more damage makes your next attack 0.3s faster.' },
    { id: 'tough_cookie', name: 'Tough Cookie', joins: [1, 2], description: 'Eating food doubles your defense for 4 seconds.' },
    { id: 'forager', name: 'Forager', joins: [2, 3], description: 'Monsters drop 1 extra food.' },
    { id: 'hired_blade', name: 'Hired Blade', joins: [3, 0], description: 'A hired helper throws a knife for 1 damage every 6 seconds.' }
];

const Talents = {
    all: [
        ...TALENT_BRANCHES.flatMap(branch => branch.talents.map((talent, place) => ({ ...talent, branch, isEnd: place > 0 }))),
        ...TALENT_LINKS.map(link => ({ ...link, isLink: true, branch: { name: link.joins.map(index => TALENT_BRANCHES[index].name).join(' + '), colour: '#8a6a32' } }))
    ],

    find: (id) => Talents.all.find(talent => talent.id === id),

    /** The talents that lead to this one. All of them are needed. */
    leadingTo({ branch, isEnd, joins }) {
        if (joins) return joins.map(index => TALENT_BRANCHES[index].talents[0]);
        return isEnd ? [branch.talents[0]] : [];
    },

    /** True when the hero could spend a point on it now. */
    isOpen(id, player) {
        const talent = Talents.find(id);
        return !player.hasTalent(id) && (!talent.isEnd || player.level >= END_TALENT_LEVEL)
            && Talents.leadingTo(talent).every(before => player.hasTalent(before.id));
    }
};
