class Monster {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle(monsterId) {
        const tier = AREA_CONFIG.findIndex(({ startRound, endRound }) => this.game.currentRound >= startRound && this.game.currentRound <= endRound);
        // Monsters that live in more than one part of the game get stronger with `later`.
        const monsterData = MONSTERS[monsterId] && { ...MONSTERS[monsterId], ...MONSTERS[monsterId].later?.[tier - 1] };
        if (!monsterData) {
            console.error("Monster data not found:", monsterId);
            this.game.addLog("Error: Encountered an unknown creature.");
            this.game.proceedToNextRound();
            return;
        }
        this.game.addLog(`You encounter a ${monsterData.name}!`);
        this.game.currentCombat = new Combat(this.game.player, monsterData, this.game, this.ui);
        this.game.state = 'combat';
        this.game.currentCombat.start();
    }
}