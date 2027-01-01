const BLIGHTED_SWAMP_MONSTER_DATA = {
    'giant_frog': { 
        name: 'Giant Frog', 
        health: 7, 
        attack: 2, 
        defense: 0, 
        speed: 1.5, 
        goldDrop: [3, 6],
        description: "A large, green frog with a large mouth.",
        difficulty: 'easy',
        lootTable: [
            { itemTier: 'commonFood', chance: 0.70 },
            { itemTier: 'commonItem', chance: 0.40 },
        ]
    },
    'mutated_mushroom': { 
        name: 'Mutated Mushroom', 
        health: 15, 
        attack: 3,
        defense: 1,
        speed: 2.2, 
        goldDrop: [4, 7],
        description: "A fungus-covered creature.",
        difficulty: 'medium',
        lootTable: [
            { itemTier: 'commonFood', chance: 1.00 },
            { itemTier: 'commonItem', chance: 0.70 },
        ]
    },
    'miremaw': {
        name: 'Miremaw',
        icon: '🦠',
        health: 10, // Low, because the coat is the real fight
        attack: 4,
        defense: 2,
        speed: 2.2,
        goldDrop: [2, 6],
        isMiniBoss: true,
        slimeCoat: 10, // Damage the coat soaks up before it breaks
        coatRegrowSeconds: 12, // Counted from when it breaks, so any hero can get through in the end
        description: "The swamp itself, grown hungry. It keeps what it swallows.",
        mechanics: "A thick slime coat soaks up 10 damage, but he is weak underneath. It grows back 12 seconds after you break it.",
        mechanicTooltips: {
            coated: "The slime coat soaks up damage. Break it to reach the weak slime inside.",
            bare: "COAT BROKEN! Hurt him before it grows back."
        },
        lootTable: [
            { oneOf: [{ itemTier: 'commonItem', chance: 0.30 }, { itemTier: 'uncommonItem', chance: 0.60 }, { itemTier: 'rareItem', chance: 0.10 }] },
            { oneOf: [{ itemTier: 'commonFood', chance: 0.20 }, { itemTier: 'uncommonFood', chance: 0.20 }, { itemId: 'defense_potion', chance: 0.10 }] },
            { itemId: 'ring_of_fortitude', chance: 0.05 },
        ]
    }
}; 