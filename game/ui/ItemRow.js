/** One line in a list of things to buy, sell or take. What the item does is on the row, so nothing has to pop up. */
const ItemRow = {
    /** `button` is { label, key, disabled }. The key comes back as the button's data-row. `isFree` makes the row stand out. */
    html(ui, item, { button, tag = '', oldPrice = '', isFree = false, isDone = false }) {
        const picture = item.type === 'gold' ? Icons.stat('gold') : item.type === 'relic' ? Icons.relic(item) : ui.getItemSprite(item);
        const facts = ItemRow.facts(item, ui.game.player);
        return `<div class="item-row ${isDone ? 'is-done' : ''} ${isFree ? 'is-free' : ''}">
            <span class="item-row-picture">${picture}</span>
            <span class="item-row-text">
                <b>${item.name}</b>${tag ? ` <span class="item-row-tag">${tag}</span>` : ''}
                ${facts ? `<span class="item-row-facts">${facts}</span>` : ''}
            </span>
            <span class="item-row-buy">
                ${oldPrice ? `<s>${oldPrice} gold</s>` : ''}
                <button type="button" data-row="${button.key}" aria-label="${button.label}: ${item.name}" ${button.disabled ? 'disabled' : ''}>${button.label}</button>
            </span>
        </div>`;
    },

    /** What an item does, in a few words. */
    facts(item, player) {
        if (item.type === 'gold') return '';
        if (item.type === 'relic') return `Relic · ${item.description}`;
        if (!['weapon', 'armor', 'ring'].includes(item.type)) {
            // The first line of a description only sets the mood.
            if (item.xp && player.xpToLevel && !player.isMaxLevel) return `Gives ${item.xp} XP. You need ${player.xpToLevel(player.level + 1)} for level ${player.level + 1}.`;
            return item.description.split('\n').slice(1).filter(line => line !== 'No combat delay.').join(' ').replace('Removed after combat.', 'Lasts one fight.');
        }
        const { attack, defense, maxHealth, speedBonus } = item.stats || {};
        const facts = [
            attack && `+${attack} attack`,
            defense && `+${defense} defense`,
            maxHealth && `+${maxHealth} max health`,
            speedBonus && `${speedBonus}s faster`,
            item.speed && `${item.speed.toFixed(1)}s speed`,
            item.hands === 2 && 'two-handed',
            item.levelRequirement > player.level && `<span class="too-high">needs level ${item.levelRequirement} (${player.xpToLevel(item.levelRequirement)} XP to go)</span>`
        ];
        return facts.filter(Boolean).join(' · ');
    }
};
