class RelicRoom {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const unowned = Object.values(RELICS).filter(relic => relic.id !== 'relic_starting' && !player.hasRelic(relic.id));
        if (unowned.length === 0) {
            player.addGold(50);
            this.game.addLog('You already have every relic, so you take 50 gold instead.');
            this.game.proceedToNextRound();
            return;
        }

        this.game.state = 'relic_room';
        this.ui.renderPick({
            title: 'Relic Room',
            text: 'Three relics rest on ancient pedestals. You can only take one.',
            options: PickUI.sample(unowned, 3).map(relic => ({ ...relic, relic, picture: Icons.relic(relic) })),
            onPick: ({ relic }) => {
                player.addRelic(relic);
                this.game.proceedToNextRound();
            }
        });
    }
}
