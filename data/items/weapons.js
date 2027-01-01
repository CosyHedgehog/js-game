const WEAPONS = {
    // daggers
    'wooden_dagger': {
        id: 'wooden_dagger', name: 'Wooden Dagger', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'common',
        stats: { attack: 1 }, speed: 1.0, value: 4, levelRequirement: 1,
        description: 'A lightweight wooden dagger.\nLevel Required: 1\n⚔️Attack +1\n⚡Speed: 1.0s\n1-Handed'
    },
    'iron_dagger': {
        id: 'iron_dagger', name: 'Iron Dagger', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'uncommon',
        stats: { attack: 2 }, speed: 1.0, value: 9, levelRequirement: 2,
        description: 'A standard iron dagger.\nLevel Required: 2\n⚔️Attack +2\n⚡Speed: 1.0s\n1-Handed'
    },
    'steel_dagger': {
        id: 'steel_dagger', name: 'Steel Dagger', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'rare',
        stats: { attack: 3 }, speed: 1.0, value: 14, levelRequirement: 3,
        description: 'A fine steel dagger.\nLevel Required: 3\n⚔️Attack +3\n⚡Speed: 1.0s\n1-Handed'
    },
    // swords
    'wooden_sword': {
        id: 'wooden_sword', name: 'Wooden Sword', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'common',
        stats: { attack: 2 }, speed: 1.8, value: 5, levelRequirement: 1,
        description: 'A simple sword made of wood.\nLevel Required: 1\n⚔️Attack +2\n⚡Speed: 1.8s\n1-Handed'
    },
    'iron_sword': {
        id: 'iron_sword', name: 'Iron Sword', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'uncommon',
        stats: { attack: 4 }, speed: 1.8, value: 10, levelRequirement: 3,
        description: 'A reliable iron sword.\nLevel Required: 3\n⚔️Attack +4\n⚡Speed: 1.8s\n1-Handed'
    },
    'steel_sword': {
        id: 'steel_sword', name: 'Steel Sword', type: 'weapon', slot: 'weapon', hands: 1, rarity: 'rare',
        stats: { attack: 5 }, speed: 1.8, value: 15, levelRequirement: 4,
        description: 'A well-crafted steel sword.\nLevel Required: 4\n⚔️Attack +5\n⚡Speed: 1.8s\n1-Handed'
    },
    // hammers
    'wooden_hammer': {
        id: 'wooden_hammer', name: 'Wooden Hammer', type: 'weapon', slot: 'weapon', hands: 2, rarity: 'common',
        stats: { attack: 5 }, speed: 3.0, value: 6, levelRequirement: 2,
        description: 'A heavy wooden hammer.\nLevel Required: 2\n⚔️Attack +5\n⚡Speed: 3.0s\n2-Handed'
    },
    'iron_hammer': {
        id: 'iron_hammer', name: 'Iron Hammer', type: 'weapon', slot: 'weapon', hands: 2, rarity: 'uncommon',
        stats: { attack: 7 }, speed: 3.0, value: 14, levelRequirement: 3,
        description: 'A weighty iron hammer.\nLevel Required: 3\n⚔️Attack +7\n⚡Speed: 3.0s\n2-Handed'
    },
    'steel_hammer': {
        id: 'steel_hammer', name: 'Steel Hammer', type: 'weapon', slot: 'weapon', hands: 2, rarity: 'rare',
        stats: { attack: 9 }, speed: 3.0, value: 20, levelRequirement: 5,
        description: 'A powerful steel hammer.\nLevel Required: 5\n⚔️Attack +9\n⚡Speed: 3.0s\n2-Handed'
    }
}; 