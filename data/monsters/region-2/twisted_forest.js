const TWISTED_FOREST_MONSTER_DATA = {
    'twigling': {
        name: 'Twigling',
        health: 13,
        attack: 3,
        defense: 0,
        speed: 1.4,
        goldDrop: [3, 6],
        difficulty: 'easy',
        description: "A spiteful bundle of sticks that scratches fast and snaps easily.",
        lootTable: [
            { itemTier: 'uncommonFood', chance: 0.70 },
            { itemTier: 'uncommonItem', chance: 0.40 },
        ]
    },
    'hollow_stag': {
        name: 'Hollow Stag',
        health: 24,
        attack: 4,
        defense: 1,
        speed: 2.2,
        goldDrop: [4, 10],
        difficulty: 'medium',
        description: "A long-dead stag. The forest grew back inside its bones.",
        lootTable: [
            { itemTier: 'uncommonFood', chance: 1.00 },
            { itemTier: 'uncommonItem', chance: 0.70 },
        ]
    },
    'thornroot': {
        name: 'Thornroot',
        icon: '🌳',
        health: 50, 
        attack: 4, 
        defense: 5, 
        speed: 3.0,
        goldDrop: [4, 8],
        isMiniBoss: true,
        description: "A massive tree-like creature, its form shifting between thorny defense and resilient regeneration.",
        mechanics: "Changes form every 15 seconds. Thorny: you take 1 damage each time you attack. Healing: he heals 1 health every 3 seconds.",
        hasFormSwitching: true,
        formSwitchInterval: 15,
        initialForm: 'thorns',
        hasThorns: true,
        thornsDamage: 1,
        hasRegeneration: true,
        regenerationAmount: 1,
        regenerationInterval: 3,
        mechanicTooltips: {
            thorns: "Thorns: Reflects 1 damage per attack.",
            regenerate: "Regenerating: Heals 1 health every 3 seconds."
        },
        lootTable: [
            { oneOf: [{ itemTier: 'commonItem', chance: 0.10 }, { itemTier: 'uncommonItem', chance: 0.30 }, { itemTier: 'rareItem', chance: 0.60 }] },
            { oneOf: [{ itemTier: 'commonFood', chance: 0.10 }, { itemTier: 'uncommonFood', chance: 0.40 }] },
        ]
    },
}; 