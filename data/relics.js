const RELICS = {
    'relic_starting': {
        id: 'relic_starting',
        name: 'Adventurer\'s Relic',
        description: '+1 Attack and +1 Defense',
        rarity: 'common',
        emoji: '🎒'
    },
    'relic_sword_atk': {
        id: 'relic_sword_atk',
        name: 'Sharpened Whetstone',
        description: '+1 attack with swords',
        rarity: 'uncommon',
        emoji: '⚔️'
    },
    'relic_hammer_atk': {
        id: 'relic_hammer_atk',
        name: 'Heavy Mallet',
        description: '+1 attack with hammers',
        rarity: 'uncommon',
        emoji: '⚒️'
    },
    'relic_dagger_atk': {
        id: 'relic_dagger_atk',
        name: 'Serrated Edge',
        description: '+1 attack with daggers',
        rarity: 'uncommon',
        emoji: '🗡️'
    },
    'relic_sword_speed': {
        id: 'relic_sword_speed',
        name: 'Lightweight Hilt',
        description: '10% quicker with swords',
        rarity: 'rare',
        emoji: '⚡'
    },
    'relic_hammer_speed': {
        id: 'relic_hammer_speed',
        name: 'Balanced Grip',
        description: '10% quicker with hammers',
        rarity: 'rare',
        emoji: '⚖️'
    },
    'relic_dagger_speed': {
        id: 'relic_dagger_speed',
        name: 'Quickdraw Sheath',
        description: '10% quicker with daggers',
        rarity: 'rare',
        emoji: '🌪️'
    },
    'relic_no_platebody_atk': {
        id: 'relic_no_platebody_atk',
        name: 'Brawler\'s Wraps',
        description: '+2 attack if no platebody equipped',
        rarity: 'rare',
        emoji: '🥋'
    },
    'relic_gold_per_kill': {
        id: 'relic_gold_per_kill',
        name: 'Greedy Coin',
        description: '+5 gold per monster kill',
        rarity: 'uncommon',
        emoji: '🪙'
    },
    'relic_heal_every_3_attacks': {
        id: 'relic_heal_every_3_attacks',
        name: 'Vampiric Charm',
        description: 'Every 3 attacks heal 1',
        rarity: 'rare',
        emoji: '🩸'
    },
    'relic_execute': {
        id: 'relic_execute',
        name: 'Executioner\'s Axe',
        description: 'Kill monsters at 10% or less health',
        rarity: 'rare',
        emoji: '🪓'
    },
    'relic_revive': {
        id: 'relic_revive',
        name: 'Phoenix Feather',
        description: 'Revive on death with 20% health (One-time use)',
        rarity: 'epic',
        emoji: '🧚'
    },
    'relic_double_damage_every_5': {
        id: 'relic_double_damage_every_5',
        name: 'Charged Core',
        description: 'Every 5 hits deal double damage',
        rarity: 'rare',
        emoji: '☄️'
    },
    'relic_reflect_damage': {
        id: 'relic_reflect_damage',
        name: 'Spiked Bracers',
        description: 'Reflect 1 damage per attack',
        rarity: 'uncommon',
        emoji: '🦔'
    },
    'relic_fish_heal_bonus': {
        id: 'relic_fish_heal_bonus',
        name: 'Fisherman\'s Luck',
        description: 'Fish heal additional +1 health',
        rarity: 'common',
        emoji: '🐟'
    },
    'relic_no_eat_delay': {
        id: 'relic_no_eat_delay',
        name: 'Quick Eater',
        description: 'Eating no longer has a delay',
        rarity: 'rare',
        emoji: '🍴'
    },
    'relic_shield_def': {
        id: 'relic_shield_def',
        name: 'Reinforced Buckler',
        description: '+1 defense with shields',
        rarity: 'uncommon',
        emoji: '🛡️'
    },
    'relic_matching_armor_def': {
        id: 'relic_matching_armor_def',
        name: 'Armor Set Bonus',
        description: '+3 defense if platebody and platelegs match',
        rarity: 'rare',
        emoji: '👘'
    },
    'relic_no_helm_speed': {
        id: 'relic_no_helm_speed',
        name: 'Clear Vision',
        description: '10% quicker if not wearing a helmet',
        rarity: 'rare',
        emoji: '👓'
    },
    'relic_fishing_bonus': {
        id: 'relic_fishing_bonus',
        name: 'Master Angler',
        description: '+3 fish when fishing',
        rarity: 'uncommon',
        emoji: '🎣'
    },
    'relic_shop_discount': {
        id: 'relic_shop_discount',
        name: 'Merchant\'s Token',
        description: 'Shops are 20% cheaper',
        rarity: 'rare',
        emoji: '💰'
    },
    'relic_heal_on_kill': {
        id: 'relic_heal_on_kill',
        name: 'Soul Siphon',
        description: 'Heal 5 health after a kill',
        rarity: 'rare',
        emoji: '🍷'
    },
    'relic_boss_atk': {
        id: 'relic_boss_atk',
        name: 'Slayer\'s Mark',
        description: '+1 attack on bosses',
        rarity: 'uncommon',
        emoji: '👺'
    },
    'relic_low_health_atk': {
        id: 'relic_low_health_atk',
        name: 'Desperate Strike',
        description: '+2 attack under 30% health',
        rarity: 'rare',
        emoji: '🆘'
    },
    'relic_slow_enemies': {
        id: 'relic_slow_enemies',
        name: 'Chilling Aura',
        description: 'Enemies attack 10% slower',
        rarity: 'rare',
        emoji: '🧊'
    },
    'relic_rest_bonus': {
        id: 'relic_rest_bonus',
        name: 'Comfy Pillow',
        description: '+1 health when resting',
        rarity: 'common',
        emoji: '💤'
    },
    'relic_kill_speed': {
        id: 'relic_kill_speed',
        name: 'Momentum Blade',
        description: 'Weapon gains 1% speed on kill',
        rarity: 'epic',
        emoji: '🚀'
    },
    'relic_no_zero_atk': {
        id: 'relic_no_zero_atk',
        name: 'Steady Hand',
        description: 'Attacks no longer rolls for 0',
        rarity: 'rare',
        emoji: '🎯'
    },
    'relic_no_zero_def': {
        id: 'relic_no_zero_def',
        name: 'Solid Stance',
        description: 'Defense no longer rolls for 0',
        rarity: 'rare',
        emoji: '💎'
    },
    'relic_boss_gold_bonus': {
        id: 'relic_boss_gold_bonus',
        name: 'Dragon\'s Hoard',
        description: 'Bosses drop 25 more gold',
        rarity: 'uncommon',
        emoji: '🪙'
    },
    'relic_boss_heal_full': {
        id: 'relic_boss_heal_full',
        name: 'Victory Elixir',
        description: 'Heal to full after killing a boss',
        rarity: 'rare',
        emoji: '💖'
    },
    'relic_boss_xp_bonus': {
        id: 'relic_boss_xp_bonus',
        name: 'Wisdom of Kings',
        description: '+5 XP from Bosses',
        rarity: 'epic',
        emoji: '📜'
    }
};
