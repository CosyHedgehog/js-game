/**
 * The screen of the shop, the alchemist and the weapon merchant.
 *
 * `stock` lists { item, price, oldPrice, sold }. `oldPrice` is only for bargains and shows crossed out.
 * With `canSell`, a second tab lists the bag. Selling itself is Game.handleSellItem, as when tapping the bag.
 */
class StoreUI {
    constructor(ui) { this.ui = ui; }

    get isOpen() { return Boolean(this.area?.isConnected); }

    render({ title, text, picture, stock, canSell = false }) {
        this.ui.clearMainArea();
        Object.assign(this, { title, text, picture, stock, canSell, tab: 'buy' });
        this.area = document.createElement('div');
        this.area.id = 'store-area';
        this.area.addEventListener('click', (event) => this.handleClick(event));
        this.ui.mainContent.appendChild(this.area);
        this.draw();
    }

    /** Called whenever the bag is redrawn. Only acts when something in it, or worn, has changed. */
    refresh() {
        if (this.isOpen && this.stateKey() !== this.drawnKey) this.draw();
    }

    stateKey() {
        const { inventory, equipment, gold } = this.ui.game.player;
        return JSON.stringify([inventory.map(item => item?.name), equipment, gold]);
    }

    draw() {
        const { player } = this.ui.game;
        const isFull = player.findFreeInventorySlot() === -1;
        const isSelling = this.tab === 'sell';
        const tab = (id, label) => `<button type="button" data-tab="${id}" aria-pressed="${this.tab === id}">${label}</button>`;
        this.drawnKey = this.stateKey();
        this.area.innerHTML = `
            <div class="screen-picture">${this.picture}</div>
            <h3>${this.title}</h3>
            ${this.canSell ? `<div class="upgrade-tabs">${tab('buy', 'Buy')}${tab('sell', 'Sell')}</div>` : ''}
            <p class="ui-description">${isFull && !isSelling ? 'Your bag is full, so you can’t carry any more items.' : isSelling ? 'Sell anything you don’t need.' : this.text}</p>
            <div class="item-rows">${isSelling ? this.sellRows(player) : this.buyRows(player, isFull)}</div>
            <button type="button" class="leave-button" data-leave>Leave</button>`;
    }

    buyRows(player, isFull) {
        return this.stock.map(({ item, price, oldPrice, sold }, index) => ItemRow.html(this.ui, item, {
            isDone: sold,
            oldPrice,
            button: {
                key: index,
                label: sold ? 'Bought' : price ? `${price} gold` : 'Free',
                disabled: sold || player.gold < price || (isFull && item.type !== 'relic')
            }
        })).join('') || '<p class="upgrade-note">Nothing for sale today.</p>';
    }

    sellRows(player) {
        const worn = Object.values(player.equipment);
        return player.inventory.map((item, index) => item && ItemRow.html(this.ui, item, {
            tag: worn.includes(index) ? 'Equipped' : '',
            button: { key: index, label: `Sell for ${item.value || 0}` }
        })).filter(Boolean).join('') || '<p class="upgrade-note">Your bag is empty.</p>';
    }

    handleClick(event) {
        const { dataset } = event.target.closest('button') || {};
        if (!dataset) return;
        if (dataset.tab) { this.tab = dataset.tab; this.draw(); }
        else if (dataset.row && this.tab === 'sell') this.ui.game.handleSellItem(Number(dataset.row));
        else if (dataset.row) this.buy(this.stock[dataset.row]);
        else if ('leave' in dataset) this.ui.game.proceedToNextRound();
    }

    buy(offer) {
        const { game } = this.ui;
        const { item, price } = offer;
        if (offer.sold || game.player.gold < price) return;
        const isAdded = item.type === 'relic' ? game.player.addRelic(item) : game.player.addItem(item);
        if (!isAdded) return;
        game.player.spendGold(price);
        offer.sold = true;
        game.addLog(price ? `You bought ${item.name} for ${price} gold.` : `You took the free ${item.name}.`);
        this.draw();
        this.ui.renderInventory();
        this.ui.updatePlayerStats();
    }
}
