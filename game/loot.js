/** The list of things found after a fight, in a chest or while fishing. */
class Loot {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    /** Taken things stay in the list, so nothing moves under the player's finger. */
    handle(loot) {
        this.ui.clearMainArea();
        const { lootArea } = this.ui;
        const { player } = this.game;
        const isFull = player.findFreeInventorySlot() === -1;
        const needsRoom = (item) => item.type !== 'relic';
        const itemsLeft = loot.items.filter(item => !item.looted);
        const canTakeItem = itemsLeft.some(item => !isFull || !needsRoom(item));
        const rows = [];
        if (loot.goldFound > 0) {
            const isTaken = loot.gold <= 0;
            rows.push(ItemRow.html(this.ui, { type: 'gold', name: `${loot.goldFound} gold` }, {
                isDone: isTaken, button: { key: 'gold', label: isTaken ? 'Taken' : 'Take', disabled: isTaken }
            }));
        }
        loot.items.forEach((item, index) => rows.push(ItemRow.html(this.ui, item, {
            isDone: item.looted, button: { key: index, label: item.looted ? 'Taken' : 'Take', disabled: item.looted || (isFull && needsRoom(item)) }
        })));

        lootArea.innerHTML = `
            <h3>${loot.title}</h3>
            ${isFull && itemsLeft.some(needsRoom) ? '<p class="ui-description">Your bag is full. Use or destroy something to make room.</p>' : ''}
            <div class="item-rows">${rows.join('') || '<p class="upgrade-note">Nothing here this time.</p>'}</div>
            <div class="loot-buttons">
                ${rows.length ? `<button id="loot-take-all-button" ${loot.gold > 0 || canTakeItem ? '' : 'disabled'}>Take all</button>` : ''}
                <button id="loot-continue-button">Continue</button>
            </div>`;

        lootArea.querySelectorAll('[data-row]').forEach(button => {
            const { row } = button.dataset;
            button.onclick = () => row === 'gold' ? this.game.handleIndividualLoot('gold') : this.game.handleIndividualLoot('item', Number(row));
        });
        lootArea.querySelector('#loot-take-all-button')?.addEventListener('click', () => this.game.collectLoot());
        lootArea.querySelector('#loot-continue-button').onclick = () => this.game.continueLoot();
        lootArea.classList.remove('hidden');
    }
}
