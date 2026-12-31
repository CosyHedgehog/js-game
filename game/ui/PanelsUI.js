/**
 * Bag, Character, Modifiers (talents and relics) and Log.
 * On phones each one slides up from the tab bar. On wide screens they are always visible columns.
 */
class PanelsUI {
    constructor(ui) {
        this.ui = ui;
        document.querySelectorAll('#tabbar [data-panel]').forEach(button => {
            button.onclick = () => this.toggle(button.dataset.panel);
        });
        document.querySelectorAll('.panel-close').forEach(button => {
            button.onclick = () => this.close();
        });
        this.close();
        PanelsUI.placeBars();
        PanelsUI.listenOnce();
    }

    /** True when an item should open its card, rather than being used straight away. */
    static usesTapControls() {
        return PanelsUI.lastPointer !== 'mouse' || PanelsUI.isNarrow();
    }

    static isNarrow() { return window.matchMedia('(max-width: 999px)').matches; }

    /** Health and level sit in the Character panel on wide screens, and in the top bar on phones, where that panel is closed. */
    static placeBars() {
        const home = document.getElementById(PanelsUI.isNarrow() ? 'hud' : 'character-bars');
        home.append(...document.querySelectorAll('.hud-health, .hud-xp'));
    }

    // The page outlives each Game, so these go through window.game instead of a stored reference.
    static listenOnce() {
        if (PanelsUI.listening) return;
        PanelsUI.listening = true;

        window.matchMedia('(max-width: 999px)').addEventListener('change', () => PanelsUI.placeBars());

        document.addEventListener('pointerdown', (event) => {
            PanelsUI.lastPointer = event.pointerType || 'mouse';
            if (PanelsUI.lastPointer !== 'mouse') {
                document.querySelectorAll('.tooltip').forEach(tooltip => tooltip.classList.add('hidden'));
            }
        }, true);

        document.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !window.game) return;
            const { itemSheet, panels } = window.game.ui;
            if (itemSheet.isOpen) itemSheet.close();
            else panels.close();
        });
    }

    get current() { return document.body.dataset.panel || null; }

    toggle(name) { this.current === name ? this.close() : this.open(name); }

    open(name) {
        this.ui.itemSheet.close();
        document.body.dataset.panel = name;
        this.markTabs();
        if (name === 'log') this.scrollLog();
    }

    close() {
        delete document.body.dataset.panel;
        this.ui.itemSheet?.close();
        this.markTabs();
    }

    markTabs() {
        document.querySelectorAll('#tabbar [data-panel]').forEach(button => {
            button.setAttribute('aria-expanded', String(button.dataset.panel === this.current));
        });
    }

    scrollLog() {
        const log = document.getElementById('output-log');
        if (log) log.scrollTop = log.scrollHeight;
    }

    renderBagCount(inventory) {
        const count = document.getElementById('bag-count');
        if (count) count.textContent = `${inventory.filter(Boolean).length}/${inventory.length}`;
    }

    toast(message) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(PanelsUI.toastTimer);
        PanelsUI.toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }
}
PanelsUI.lastPointer = 'mouse';
