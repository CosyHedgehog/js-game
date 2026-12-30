/** `helpsAt` lists the events (data/events_data.js) a tool is useful at. The map marks them and shows `mapNote`. */
const TOOLS = {
    'fishing_rod': {
        id: 'fishing_rod', name: 'Fishing Rod', type: 'tool', rarity: 'common', value: 2,
        description: 'A simple fishing rod.\nCatch more fish, with a chance of a ring.',
        helpsAt: ['fishing'], mapNote: 'Your rod will catch more fish here.'
    },
    'blacksmith_hammer': {
        id: 'blacksmith_hammer', name: 'Blacksmith Hammer', type: 'tool', rarity: 'common', value: 6,
        description: 'A sturdy hammer.\nImprove twice at one weapon or armour station, then it breaks.',
        helpsAt: ['weapon_station', 'armour_station'], mapNote: 'Your hammer lets you improve twice here.'
    },
    'thief_tools': {
        id: 'thief_tools', name: "Thief's Tools", type: 'tool', rarity: 'common', value: 6,
        description: 'A set of tools for delicate work.\nOpens one locked chest, then breaks.',
        helpsAt: ['treasure_room'], mapNote: 'Your tools can open the locked chest here.'
    }
};
