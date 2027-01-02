/** How long attack, defense and speed potions last in a fight. They also end with the fight. */
const BOOST_SECONDS = 30;

/** Seconds between the hits of a Poison Flask. */
const POISON_SECONDS = 3;

const POTIONS = {
    'health_potion': {
        id: 'health_potion', name: 'Health Potion', type: 'consumable', useAction: 'Drink', rarity: 'common',
        healAmount: 10, value: 6, isPotion: true,
        description: 'A bubbling green potion.\nHeals 10 HP.'
    },
    'greater_health_potion': {
        id: 'greater_health_potion', name: 'Greater Health Potion', type: 'consumable', useAction: 'Drink', rarity: 'uncommon',
        healAmount: 20, value: 8, isPotion: true,
        description: 'A large healing green potion.\nHeals 20 HP.'
    },
    'attack_potion': {
        id: 'attack_potion', name: 'Attack Potion', type: 'consumable', useAction: 'Drink', rarity: 'common',
        stats: { tempAttack: 1 }, value: 4, isPotion: true,
        description: `A bubbling red potion.\n+1 Attack for ${BOOST_SECONDS}s.`
    },
    'greater_attack_potion': {
        id: 'greater_attack_potion', name: 'Greater Attack Potion', type: 'consumable', useAction: 'Drink', rarity: 'rare',
        stats: { tempAttack: 2 }, value: 7, isPotion: true,
        description: `A swirling crimson potion.\n+2 Attack for ${BOOST_SECONDS}s.`
    },
    'defense_potion': {
        id: 'defense_potion', name: 'Defense Potion', type: 'consumable', useAction: 'Drink', rarity: 'common',
        stats: { tempDefense: 1 }, value: 4, isPotion: true,
        description: `A blue protective potion.\n+1 Defense for ${BOOST_SECONDS}s.`
    },
    'greater_defense_potion': {
        id: 'greater_defense_potion', name: 'Greater Defense Potion', type: 'consumable', useAction: 'Drink', rarity: 'rare',
        stats: { tempDefense: 2 }, value: 7, isPotion: true,
        description: `A deep azure potion.\n+2 Defense for ${BOOST_SECONDS}s.`
    },
    'speed_potion': {
        id: 'speed_potion', name: 'Speed Potion', type: 'consumable', useAction: 'Drink', rarity: 'uncommon',
        stats: { tempSpeed: 0.2 }, value: 4, isPotion: true,
        description: `A fizzing yellow potion.\nAttack 0.2s faster for ${BOOST_SECONDS}s.`
    },
    'greater_speed_potion': {
        id: 'greater_speed_potion', name: 'Greater Speed Potion', type: 'consumable', useAction: 'Drink', rarity: 'rare',
        stats: { tempSpeed: 0.4 }, value: 11, isPotion: true,
        description: `A fizzing yellow potion.\nAttack 0.4s faster for ${BOOST_SECONDS}s.`
    },
    'restoration_potion': {
        id: 'restoration_potion', name: 'Restoration Potion', type: 'consumable', useAction: 'Drink', rarity: 'uncommon',
        healOverTime: { duration: 30, heal: 1, interval: 2 }, value: 8, isPotion: true,
        description: 'A swirling green potion.\nHeals 1 HP every 2s for 30s.'
    },
    'greater_restoration_potion': {
        id: 'greater_restoration_potion', name: 'Greater Restoration Potion', type: 'consumable', useAction: 'Drink', rarity: 'rare',
        healOverTime: { duration: 30, heal: 2, interval: 2 }, value: 16, isPotion: true,
        description: 'A potent swirling green potion.\nHeals 2 HP every 2s for 30s.'
    },
    'stoneskin_potion': {
        id: 'stoneskin_potion', name: 'Stoneskin Potion', type: 'consumable', useAction: 'Drink', rarity: 'uncommon',
        stats: { tempStone: 3 }, value: 8, isPotion: true,
        description: 'A heavy grey potion.\nBlocks the next 3 hits.'
    },
    'fire_flask': {
        id: 'fire_flask', name: 'Fire Flask', type: 'consumable', useAction: 'Throw', rarity: 'uncommon',
        throwDamage: 5, value: 6, isPotion: true, isThrown: true,
        description: 'Thrown at the enemy.\nDeals 5 damage. Ignores defense.'
    },
    // Only the alchemist sells this one, always at `price`. Its rarity keeps it out of every random list.
    'elixir_of_insight': {
        id: 'elixir_of_insight', name: 'Elixir of Insight', type: 'consumable', useAction: 'Drink', rarity: 'special',
        xp: 3, price: 12, value: 10, isPotion: true,
        description: 'A glowing golden elixir.\nGives 3 XP.'
    },
    'poison_flask': {
        id: 'poison_flask', name: 'Poison Flask', type: 'consumable', useAction: 'Throw', rarity: 'uncommon',
        stats: { tempPoison: 1 }, value: 6, isPotion: true, isThrown: true,
        description: `Thrown at the enemy.\nDeals 1 damage every ${POISON_SECONDS}s for ${BOOST_SECONDS}s. Ignores defense.`
    },
    'frost_flask': {
        id: 'frost_flask', name: 'Frost Flask', type: 'consumable', useAction: 'Throw', rarity: 'uncommon',
        stats: { tempFrost: 0.4 }, value: 5, isPotion: true, isThrown: true,
        description: `Thrown at the enemy.\nEnemy attacks 0.4s slower for ${BOOST_SECONDS}s.`
    }
};
