const EVENTS_DATA = {
    'monster': {
        weight: 40,
        handler: 'MonsterHandler',
        buttonText: 'Fight'
    },
    'rest': {
        weight: 10,
        choiceText: "Rest Site",
        detailsTemplate: "Sleep to heal a lot, rest to raise your max health and heal a little, or cook up to 3 fish so that they heal more.",
        handler: 'RestHandler',
        icon: '🏕️',
        buttonText: 'Rest'
    },
    'shop': {
        weight: 10,
        choiceText: "Shop",
        detailsTemplate: "Visit a merchant to buy and sell items.",
        handler: 'ShopHandler',
        icon: '🏪',
        buttonText: 'Enter Shop'
    },
    'alchemist': {
        weight: 5,
        choiceText: "Visit Alchemist",
        detailsTemplate: "Visit the Alchemist to buy powerful temporary combat potions. You will be offered one free potion upon entering! You can sell potions here too.",
        handler: 'AlchemistHandler',
        icon: '⚗️',
        buttonText: 'Enter Shop'
    },
    'treasure_room': {
        weight: 15,
        choiceText: "Treasure Room",
        detailsTemplate: "A plain chest with some gold, and a locked one that needs Lockpicks.",
        handler: 'TreasureRoomHandler',
        icon: '🗝️',
        buttonText: 'Enter Room'
    },
    'forge': {
        weight: 5,
        choiceText: "Blacksmith",
        detailsTemplate: "Improve a weapon or a piece of armour, or combine two of the same item into a stronger one.",
        handler: 'ForgeHandler',
        icon: '⚒️',
        buttonText: 'Enter Workshop'
    },
    'weapon_station': {
        weight: 10,
        choiceText: "Weapon Station",
        detailsTemplate: "Find a sharpening stone to enhance your weapon's lethality",
        handler: 'SharpenHandler',
        icon: '🗡️',
        buttonText: 'Use Stone'
    },
    'armour_station': {
        weight: 10,
        choiceText: "Armour Station",
        detailsTemplate: "Find an armourer's station to reinforce your defenses.",
        handler: 'ArmouryHandler',
        icon: '🔨',
        buttonText: 'Use Station'
    },
    'fishing': {
        weight: 10,
        choiceText: "Go Fishing!",
        detailsTemplate: "Fish from the bank for food, or fight the River Troll for his Salmon. A Fishing Rod catches more, and sometimes a ring.",
        handler: 'FishingHandler',
        icon: '🎣',
        buttonText: 'Go Fishing'
    },
    'relic_room': {
        weight: 10,
        choiceText: "Relic Room",
        detailsTemplate: "An ancient room pulses with power. Choose one of three relics.",
        handler: 'RelicRoomHandler',
        icon: '💎',
        buttonText: 'Claim Relic'
    },
    'ancient_shrine': {
        weight: 5,
        choiceText: "Ancient Shrine",
        detailsTemplate: "Give up health or a good item for a permanent boost, or swap a relic for a random new one.",
        handler: 'ShrineHandler',
        icon: '🗿',
        buttonText: 'Approach Shrine'
    },
    'weapon_merchant': {
        weight: 5,
        choiceText: "Weapon Merchant",
        detailsTemplate: "An arms dealer. At least half of the weapons are sharpened, honed or both. You can sell your old weapons here too.",
        handler: 'WeaponMerchantHandler',
        icon: '🗡️',
        buttonText: 'Visit Merchant'
    }
};