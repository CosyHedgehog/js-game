/** `helpsAt` lists the events (data/events_data.js) a tool is useful at. The map marks them and shows `mapNote`. */
const TOOLS = {
    'fishing_rod': {
        id: 'fishing_rod', name: 'Fishing Rod', type: 'tool', rarity: 'common', value: 2,
        description: 'A simple fishing rod.\nCatch more fish, with a chance of a ring.',
        helpsAt: ['fishing'], mapNote: 'Your rod will catch more fish here.'
    },
    'blacksmith_hammer': {
        id: 'blacksmith_hammer', name: 'Blacksmith Hammer', type: 'tool', rarity: 'common', value: 7,
        description: 'A sturdy hammer.\nImprove twice at one station or blacksmith, then it breaks.',
        helpsAt: ['weapon_station', 'armour_station', 'forge'], mapNote: 'Your hammer lets you improve twice here.'
    },
    'thief_tools': {
        id: 'thief_tools', name: 'Lockpicks', type: 'tool', rarity: 'common', value: 7,
        description: 'Thin picks for stubborn locks.\nOpen one locked chest, then break.',
        helpsAt: ['treasure_room'], mapNote: 'Your lockpicks can open the locked chest here.'
    },
    'frying_pan': {
        id: 'frying_pan', name: 'Frying Pan', type: 'tool', rarity: 'common', value: 6,
        description: 'A big iron pan.\nCook all your fish at a camp, not just 3.',
        helpsAt: ['rest'], mapNote: 'Your pan can cook all your fish here.'
    }
};
