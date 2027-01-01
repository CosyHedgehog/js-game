const RINGS = {
    // Silver rings need level 2, and the stronger gold ones level 4. Their colours are in sprites.js.
    'ring_of_strength': {
        id: 'ring_of_strength', name: 'Ring of Strength', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { attack: 1 }, value: 10, levelRequirement: 2, metal: 'silver',
        description: 'A simple ring imbued with minor strength.\nLevel Required: 2\nAttack: +1'
    },
    'ring_of_vitality': {
        id: 'ring_of_vitality', name: 'Ring of Vitality', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { maxHealth: 2 }, value: 12, levelRequirement: 2, metal: 'silver',
        description: 'This ring radiates a healthy aura.\nLevel Required: 2\nMax HP: +2'
    },
    'ring_of_protection': {
        id: 'ring_of_protection', name: 'Ring of Protection', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { defense: 1 }, value: 10, levelRequirement: 2, metal: 'silver',
        description: 'Offers slight magical protection.\nLevel Required: 2\nDefense: +1'
    },
    'ring_of_swiftness': {
        id: 'ring_of_swiftness', name: 'Ring of Swiftness', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { speedBonus: 0.2 }, value: 12, levelRequirement: 2, metal: 'silver',
        description: 'Feels lighter than air.\nLevel Required: 2\nAttack Speed: +0.2'
    },
    'ring_of_might': {
        id: 'ring_of_might', name: 'Ring of Might', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { attack: 2 }, value: 18, levelRequirement: 4, metal: 'gold',
        description: 'Focuses the wearer\'s power.\nLevel Required: 4\nAttack: +2'
    },
    'ring_of_fortitude': {
        id: 'ring_of_fortitude', name: 'Ring of Fortitude', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { defense: 2 }, value: 18, levelRequirement: 4, metal: 'gold',
        description: 'Hardened by ancient magic.\nLevel Required: 4\nDefense: +2'
    },
    'ring_of_warding': {
        id: 'ring_of_warding', name: 'Ring of Warding', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { maxHealth: 2, defense: 1 }, value: 16, levelRequirement: 4, metal: 'gold',
        description: 'A balanced ring offering resilience.\nLevel Required: 4\nMax HP: +2\nDefense: +1'
    },
    'ring_of_ferocity': {
        id: 'ring_of_ferocity', name: 'Ring of Ferocity', type: 'ring', slot: 'ring', rarity: 'common',
        stats: { maxHealth: 2, attack: 1 }, value: 16, levelRequirement: 4, metal: 'gold',
        description: 'Enhances both vitality and aggression.\nLevel Required: 4\nMax HP: +2\nAttack: +1'
    }
}