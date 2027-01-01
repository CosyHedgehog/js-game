/**
 * The screen of the weapon station, armour station and blacksmith: pick an item, then tap an improvement.
 * The item stays where it is, so gear the hero is wearing stays on.
 *
 * A station is { title, place, modes, usesHammer, upgrades, onBack, onDone }. `upgrades` is how many improvements it gives.
 * With `usesHammer`, carrying a Blacksmith Hammer allows a second one, which breaks the hammer.
 * `place` is the room in the drawing at the top (see WorkshopArt.js), and a mode's `work` is what the hero does there.
 * `onBack` replaces leaving empty-handed, and `onDone` replaces going on to the next round. Each mode is { name, work, hint, empty, choices, options }:
 *   choices() lists { item, indexes }, where `indexes` are the bag slots that are used up.
 *   options(choice) lists { name, kind, done, picture, blocked, changes: [[label, before, after]], make }.
 */
class UpgradeUI {
    constructor(ui) { this.ui = ui; }

    get isOpen() { return Boolean(this.area?.isConnected) && !this.isFinished; }
    get player() { return this.ui.game.player; }

    /** `count` is how many improvements were made already, and `improved` the item from the last one. */
    render(station, count = 0, improved = null) {
        const { title, modes, usesHammer = false } = station;
        this.station = station;
        this.count = count;
        this.ui.clearMainArea();
        this.ui.game.state = 'upgrade';
        this.title = title;
        this.modes = modes;
        // A second improvement starts on the same tab as the first, or else on one where the same item can be improved again.
        const likely = count ? [...modes.filter(mode => mode === this.mode), ...modes.filter(mode => this.choiceFor(mode, improved))] : [];
        this.mode = [...likely, ...modes].find(mode => this.canUse(mode)) || modes[0];
        this.usesHammer = usesHammer;
        const canImproveAgain = improved && this.mode.choices().some(choice => choice.item === improved && !this.isDone(this.mode, choice));
        this.item = canImproveAgain ? improved : null;
        this.isFinished = false;
        this.area = document.createElement('div');
        this.area.id = 'upgrade-area';
        this.area.addEventListener('click', (event) => this.handleClick(event));
        this.area.innerHTML = '<div class="upgrade-scene"></div><div class="upgrade-panel"></div>';
        this.ui.mainContent.appendChild(this.area);
        this.draw();
    }

    /** Called whenever the bag is redrawn. Only acts when something in it, or worn, has changed. */
    refresh() {
        if (this.isOpen && this.bagKey() !== this.drawnKey) this.draw();
    }

    bagKey() {
        const { inventory, equipment } = this.player;
        return JSON.stringify([inventory.map(item => item && [item.id, item.name]), equipment]);
    }

    canUse(mode) { return this.choicesOf(mode).some(choice => !this.isDone(mode, choice)); }
    isDone(mode, choice) { return mode.options(choice).every(option => option.blocked); }
    isWorn(choice) { return choice.indexes.some(index => Object.values(this.player.equipment).includes(index)); }

    /** What can still be improved comes first, and worn gear before the rest. */
    choicesOf(mode) {
        const rank = (choice) => (this.isDone(mode, choice) ? 2 : 0) + (this.isWorn(choice) ? 0 : 1);
        return mode.choices().sort((a, b) => rank(a) - rank(b));
    }

    /** Whether this item can be chosen here. Used by the item card in the bag. */
    offers(item) { return this.isOpen && this.modes.some(mode => this.choiceFor(mode, item)); }
    choiceFor(mode, item) { return mode.choices().find(choice => (choice.pair || [choice.item]).includes(item)); }

    choose(item) {
        this.mode = [this.mode, ...this.modes].find(mode => this.choiceFor(mode, item)) || this.mode;
        this.item = this.choiceFor(this.mode, item)?.item;
        this.draw();
    }

    get hasHammer() { return this.usesHammer && this.player.hasItem('blacksmith_hammer'); }
    get allowed() { return this.hasHammer ? 2 : this.station.upgrades || 1; }

    get note() {
        if (this.count) return this.hasHammer ? 'One more! Your hammer will break after this.' : 'One more!';
        return this.hasHammer ? 'Your hammer lets you improve twice here.' : this.allowed > 1 ? 'You can improve twice.' : '';
    }

    get leaveLabel() {
        if (!this.count) return this.station.onBack ? 'Back' : 'Leave';
        return this.hasHammer ? 'Leave and keep the hammer' : 'Skip this one';
    }

    draw() {
        const { mode } = this;
        this.choices = this.choicesOf(mode);
        this.choice = this.choices.find(choice => choice.item === this.item) || this.choices[0];
        this.options = this.choice ? mode.options(this.choice) : [];
        this.drawnKey = this.bagKey();

        const tabs = this.modes.length < 2 ? '' : `<div class="upgrade-tabs">${this.modes.map((other, index) =>
            `<button type="button" data-mode="${index}" aria-pressed="${other === mode}">${other.name}</button>`).join('')}</div>`;
        this.drawScene();
        this.area.querySelector('.upgrade-panel').innerHTML = `
            <h3>${this.title}</h3>
            ${tabs}
            ${this.choice ? `
                ${this.note ? `<p class="tool-note">${this.ui.getItemSprite(ITEMS.blacksmith_hammer)}${this.note}</p>` : `<p class="ui-description">${mode.hint}</p>`}
                <div class="upgrade-items">${this.choices.map((choice, index) => this.itemTile(choice, index)).join('')}</div>
                <p class="upgrade-name">${this.choice.item.name}</p>
                <div class="upgrade-options">${this.options.map((option, index) => this.optionCard(option, index)).join('')}</div>`
            : `<p class="upgrade-note">${mode.empty}</p>`}
            <button type="button" class="leave-button" data-leave>${this.leaveLabel}</button>`;
    }

    /** The room is only drawn again for a different kind of work, so its fire and lights carry on. */
    drawScene() {
        const holder = this.area.querySelector('.upgrade-scene');
        if (holder.dataset.work !== this.mode.work) {
            holder.dataset.work = this.mode.work;
            holder.innerHTML = WorkshopArt.draw(this.ui, this.station.place, this.mode.work);
        }
        WorkshopArt.show(holder.firstElementChild, this.ui, this.choice);
    }

    itemTile(choice, index) {
        const tag = choice.pair ? '×2' : this.isWorn(choice) ? 'Equipped' : '';
        return `<button type="button" class="upgrade-item ${this.isDone(this.mode, choice) ? 'is-done' : ''}" data-item="${index}"
            aria-pressed="${choice === this.choice}" aria-label="${choice.item.name}">${this.ui.getItemSprite(choice.item)}${tag ? `<span class="upgrade-tag">${tag}</span>` : ''}</button>`;
    }

    optionCard(option, index) {
        return `<button type="button" class="upgrade-option" data-option="${index}" ${option.blocked ? 'disabled' : ''}>
            <span class="upgrade-picture">${option.picture}</span>
            <span class="upgrade-title">${option.name}</span>
            ${option.blocked ? `<span class="upgrade-note">${option.blocked}</span>` : ResultUI.changeLines(option.changes)}
        </button>`;
    }

    handleClick(event) {
        const { dataset } = event.target.closest('button') || {};
        if (!dataset) return;
        if (dataset.mode) { this.mode = this.modes[dataset.mode]; this.item = null; this.draw(); }
        else if (dataset.item) { this.item = this.choices[dataset.item].item; this.draw(); }
        else if (dataset.option) this.apply(this.options[dataset.option]);
        else if ('leave' in dataset) {
            this.isFinished = true;
            const { onBack, onDone } = this.station;
            if (!this.count && onBack) { onBack(); return; }
            if (!this.count) this.ui.game.addLog('You leave without improving anything.');
            else if (this.hasHammer) this.ui.game.addLog('You keep your hammer for later.');
            if (onDone) onDone();
            else this.ui.game.proceedToNextRound();
        }
    }

    /** Puts the improved item in the old one's place, so worn gear stays on. */
    apply(option) {
        const { indexes, item } = this.choice;
        const improved = option.make();
        const worn = indexes.find(index => Object.values(this.player.equipment).includes(index));
        const place = worn ?? indexes[0];
        this.isFinished = true;
        indexes.filter(index => index !== place).forEach(index => this.player.removeItem(index));
        this.player.inventory[place] = improved;

        const summary = option.changes.map(([label, before, after]) => `${label} ${before} → ${after}`).join(', ');
        this.ui.game.addLog(`${option.done} ${item.name}! ${summary}.`);
        this.ui.renderInventory();
        this.ui.renderEquipment();
        this.ui.updatePlayerStats();
        const { station, hasHammer, allowed } = this;
        const count = this.count + 1;
        const canGoAgain = count < allowed && this.modes.some(mode => this.canUse(mode));
        const usedHammer = hasHammer && count === 2;
        if (usedHammer) this.ui.game.breakTool('blacksmith_hammer');

        WorkshopArt.act(this.area.querySelector('.work-scene'), this.ui, option.kind, improved);
        this.ui.resultUI.showOnUpgrade({
            showMs: WorkshopArt.SHOW_MS,
            title: `${option.done}!`,
            text: improved.name,
            changes: option.changes,
            note: usedHammer ? 'Your hammer broke.' : '',
            onDone: canGoAgain ? () => this.render(station, count, improved) : station.onDone
        });
    }
}
