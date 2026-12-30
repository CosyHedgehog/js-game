const EVENTS_DATA = {
    'monster': {
        weight: 40,
        handler: 'MonsterHandler',
        buttonText: 'Fight'
    },
    'rest': {
        weight: 10,
        choiceText: "Rest Site",
        detailsTemplate: "Rest at the campsite to restore and increase your health.",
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
        detailsTemplate: "Visit the Alchemist to buy powerful temporary combat potions. You will be offered one free potion upon entering!",
        handler: 'AlchemistHandler',
        icon: '⚗️',
        buttonText: 'Enter Shop'
    },
    'treasure_room': {
        weight: 15,
        choiceText: "Treasure Chest",
        detailsTemplate: "A plain chest with a little gold, and a locked one that needs Thief's Tools.",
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
        detailsTemplate: "Fish in the stream for food. A Fishing Rod catches more, and sometimes a ring.",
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
        weight: 2,
        choiceText: "Ancient Shrine",
        detailsTemplate: "An ancient shrine pulses with power.",
        handler: 'ShrineHandler',
        icon: '🗿',
        buttonText: 'Approach Shrine'
    },
    'weapon_merchant': {
        weight: 5,
        choiceText: "Traveling Merchant",
        detailsTemplate: "You see a Traveling Arms Dealer offering a selection of weapons.",
        handler: 'WeaponMerchantHandler',
        needsDiscount: true,
        icon: '🗡️',
        buttonText: 'Visit Merchant'
    }
};