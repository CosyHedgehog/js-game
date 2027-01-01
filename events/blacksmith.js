/** The forge: two of the same item become one stronger item. */
class Blacksmith {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    get mode() {
        return {
            name: 'Combine',
            work: 'hammer',
            hint: 'Turn two of the same item into one stronger item.',
            empty: 'You need two of the same weapon or armour to combine.',
            choices: () => this.findPairs(),
            options: ({ pair }) => [this.combine(...pair)]
        };
    }

    /** The best two of everything the hero has at least two of. Forged items cannot be forged again. */
    findPairs() {
        const { player } = this.game;
        const groups = {};
        player.inventory.forEach((item, index) => {
            if (!['weapon', 'armor'].includes(item?.type) || item.isForged) return;
            (groups[item.baseId || item.id] ??= []).push({ item, index });
        });
        const strength = ({ item }) => ['attack', 'defense', 'maxHealth'].reduce((sum, stat) => sum + (item.stats?.[stat] || 0), item.isHoned ? 1 : 0);
        const worn = ({ index }) => Object.values(player.equipment).includes(index) ? 1 : 0;
        return Object.values(groups).filter(group => group.length > 1).map(group => {
            const best = group.sort((a, b) => strength(b) - strength(a) || worn(b) - worn(a)).slice(0, 2);
            return { item: best[0].item, pair: best.map(entry => entry.item), indexes: best.map(entry => entry.index) };
        });
    }

    combine(first, second) {
        const result = this.previewForgedItem(first, second);
        const seconds = (item) => item.speed === undefined ? '' : `${item.speed.toFixed(1)}s`;
        const changes = [
            ...[['Attack', 'attack'], ['Defense', 'defense'], ['Max health', 'maxHealth']].map(([label, stat]) => [label, first.stats?.[stat] || 0, result.stats[stat]]),
            ['Speed', seconds(first), seconds(result)]
        ];
        return {
            name: 'Combine',
            kind: 'combine',
            done: 'Combined',
            picture: Icons.event('forge'),
            changes: changes.filter(([, before, after]) => before !== after),
            make: () => result
        };
    }

      previewForgedItem(item1, item2) {
        item1.baseId = item1.baseId || item1.id.replace(/_forged.*|_upgraded_\d+/, '');
        item2.baseId = item2.baseId || item2.id.replace(/_forged.*|_upgraded_\d+/, '');

         if (!item1 || !item2 || item1.baseId !== item2.baseId) {
             return null;
         }
          const baseId = item1.baseId;
          const baseTemplate = ITEMS[baseId];
          if (!baseTemplate) {
              console.error("Base template not found for ID:", baseId);
              return null;
          }

            const newStats = {
                attack: (item1.stats?.attack || 0) + (item2.stats?.attack || 0),
                defense: (item1.stats?.defense || 0) + (item2.stats?.defense || 0),
                maxHealth: (item1.stats?.maxHealth || 0) + (item2.stats?.maxHealth || 0)
            };

            const outputIsReinforced = item1.isReinforced || item2.isReinforced;
            const outputIsFortified = item1.isFortified || item2.isFortified;
            const outputIsSharpened = item1.isSharpened || item2.isSharpened;
            const outputIsHoned = item1.isHoned || item2.isHoned;

         let namePrefix = "Forged";
         if (outputIsSharpened) namePrefix += " Sharpened";
         if (outputIsHoned) namePrefix += " Honed";
         if (outputIsReinforced) namePrefix += " Reinforced";
         if (outputIsFortified) namePrefix += " Fortified";
         const newName = `${namePrefix} ${baseTemplate.name}`;

         let finalSpeed = baseTemplate.speed; 
         if(outputIsHoned) {
            finalSpeed = Sharpen.honed(baseTemplate.speed ?? this.game.player.defaultAttackSpeed);
         }

         let description = `Two ${baseTemplate.name} forged together.\n`;
         if (baseTemplate.levelRequirement) description += `Level Required: ${baseTemplate.levelRequirement}\n`;
         if (newStats.attack > (baseTemplate.stats?.attack || 0)) description += `Attack: +${newStats.attack}\n`;
         else if (baseTemplate.stats?.attack) description += `Attack: +${baseTemplate.stats.attack}\n`; 

         if (newStats.defense > (baseTemplate.stats?.defense || 0)) description += `Defense: +${newStats.defense}\n`;
         else if (baseTemplate.stats?.defense) description += `Defense: +${baseTemplate.stats.defense}\n`;

         if (newStats.maxHealth > (baseTemplate.stats?.maxHealth || 0)) description += `Max HP: +${newStats.maxHealth}\n`;
         else if (baseTemplate.stats?.maxHealth) description += `Max HP: +${baseTemplate.stats.maxHealth}\n`;

          if (finalSpeed !== undefined) description += `Speed: ${finalSpeed.toFixed(1)}s\n`;
          if (baseTemplate.hands) description += `${baseTemplate.hands}-Handed\n`;

         if (outputIsSharpened) description += "Sharpened (+Atk)\n";
         if (outputIsHoned) description += "Honed (-Speed)\n";
         if (outputIsReinforced) description += "Reinforced (+Def)\n";
         if (outputIsFortified) description += "Fortified (+HP)\n";

          const forgedItem = {
              id: `${baseId}_forged_${Date.now()}`, 
              baseId: baseId,
              name: newName,
              type: item1.type,
              slot: item1.slot,
              stats: newStats,
              speed: finalSpeed,
              hands: baseTemplate.hands,
              levelRequirement: baseTemplate.levelRequirement,
              isForged: true,
              isSharpened: outputIsSharpened,
              isHoned: outputIsHoned,
              isReinforced: outputIsReinforced,
              isFortified: outputIsFortified,
              description: description.trim(),
               value: Math.floor((item1.value + item2.value) * 1.1) 
          };
           return forgedItem;
      }

}
