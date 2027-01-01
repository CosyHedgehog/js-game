const FOOD = {
    'bread': {
        id: 'bread', name: 'Bread', type: 'consumable', useAction: 'Eat', rarity: 'common',
        healAmount: 3, value: 2,
        description: 'A crusty loaf of bread.\nHeals 3 HP.'
    },
    'cooked_meat': {
        id: 'cooked_meat', name: 'Cooked Meat', type: 'consumable', useAction: 'Eat', rarity: 'uncommon',
        healAmount: 8, value: 3,
        description: 'A piece of cooked meat.\nHeals 8 HP.'
    },
    'small_fish': {
        id: 'small_fish', name: 'Sardine', type: 'consumable', useAction: 'Eat', rarity: 'common',
        healAmount: 3, value: 1,
        description: 'A tiny fish.\nHeals 3 HP.'
    },
    'medium_fish': {
        id: 'medium_fish', name: 'Trout', type: 'consumable', useAction: 'Eat', rarity: 'uncommon',
        healAmount: 5, value: 2,
        description: 'A decent-sized fish.\nHeals 5 HP.'
    },
    'large_fish': {
        id: 'large_fish', name: 'Salmon', type: 'consumable', useAction: 'Eat', rarity: 'rare',
        healAmount: 8, value: 3,
        description: 'An impressive fish.\nHeals 8 HP.'
    }
};

/** How much more a fish heals once it is cooked at the camp. */
const COOKING_BONUS = 3;

// Every fish has a cooked version. It only comes from the camp, so `isCooked` keeps it out of what monsters drop.
['small_fish', 'medium_fish', 'large_fish'].forEach(id => {
    const fish = FOOD[id];
    const healAmount = fish.healAmount + COOKING_BONUS;
    fish.cooksInto = `cooked_${id}`;
    FOOD[fish.cooksInto] = {
        id: fish.cooksInto, name: `Cooked ${fish.name}`, type: 'consumable', useAction: 'Eat', rarity: fish.rarity, isCooked: true,
        healAmount, value: fish.value,
        description: `Grilled over a campfire.\nHeals ${healAmount} HP.`
    };
});
