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
    'globulus': {
        name: 'Globulus',
        icon: '🦠',
        health: 12, // Low, because the coat is the real fight
        attack: 4,
        defense: 2,
        speed: 2.2,
        goldDrop: [5, 15],
        isMiniBoss: true,
        slimeCoat: 12, // Damage the coat soaks up before it breaks
        coatRegrowSeconds: 12, // Counted from when it breaks, so any hero can get through in the end
        description: "A large, quivering mass of corrosive ooze.",
        mechanics: "A thick slime coat soaks up 12 damage, but he is weak underneath. It grows back 12 seconds after you break it.",
        mechanicTooltips: {
            coated: "The slime coat soaks up damage. Break it to reach the weak slime inside.",
            bare: "COAT BROKEN! Hurt him before it grows back."
        },
        lootTable: [
            { itemTier: 'commonFood', chance: 0.50 },
            { itemTier: 'uncommonFood', chance: 0.50 },
            { itemTier: 'uncommonItem', chance: 0.60 },
            { itemTier: 'commonItem', chance: 0.30 },
            { itemTier: 'rareItem', chance: 0.10 },
            { itemId: 'defense_potion', chance: 0.25 },
            { itemId: 'ring_of_fortitude', chance: 0.05 }
        ]
    }
}; 