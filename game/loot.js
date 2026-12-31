/** The list of things found after a fight, in a chest or while fishing. */
class Loot {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    /** Taken things stay in the list, so nothing moves under the player's finger. The drawing is kept, so that its movements carry on. */
    handle(loot) {
        const { lootArea } = this.ui;
        const isShown = Loot.shown === loot && !lootArea.classList.contains('hidden');
        const roomBefore = document.querySelector('#pick-area .treasure-scene')?.getBoundingClientRect();
        if (isShown) this.ui.renderAll();
        else {
            this.ui.clearMainArea();
            lootArea.innerHTML = `${LootArt.draw(this.ui, loot)}
                <div class="loot-below">
                    ${loot.scene.doing ? `<p class="loot-doing ui-description" role="status">${loot.scene.doing}</p>` : ''}
                    <div class="loot-panel"></div>
                </div>`;
            // A tap skips the wait while the hero is still opening the chest or fishing.
            lootArea.onclick = () => {
                if (getComputedStyle(lootArea.querySelector('.loot-panel')).visibility !== 'hidden') return;
                lootArea.getAnimations({ subtree: true }).filter(({ effect }) => effect.getComputedTiming().endTime !== Infinity).forEach(animation => animation.finish());
            };
            Loot.shown = loot;
        }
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

        LootArt.update(lootArea.querySelector('.loot-scene'), this.ui, loot);
        lootArea.querySelector('.loot-panel').innerHTML = `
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

        // The treasure room glides from where it was, so that it stays one scene.
        if (!roomBefore || this.ui.stage.calm.matches) return;
        const room = lootArea.querySelector('.loot-scene');
        const now = room.getBoundingClientRect();
        const middle = (box) => [box.left + box.width / 2, box.top + box.height / 2];
        const [dx, dy] = middle(roomBefore).map((value, i) => value - middle(now)[i]);
        room.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${roomBefore.width / now.width})` }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
    }
}
