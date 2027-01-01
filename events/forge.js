/** The blacksmith's workshop: all three ways to improve gear on one screen. One of them can be used, or two with a Blacksmith Hammer. */
class Forge {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { game, ui } = this;
        game.addLog("You enter a blacksmith's workshop. You can improve one thing.");
        ui.renderUpgrade({
            title: 'Blacksmith',
            place: 'forge',
            usesHammer: true,
            modes: [Sharpen, Armoury, Blacksmith].map(Station => new Station(game, ui).mode)
        });
    }
}
