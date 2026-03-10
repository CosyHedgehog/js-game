class RelicRoom {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        this.ui.clearMainArea();
        const relicRoomDiv = document.createElement('div');
        relicRoomDiv.id = 'relic-room-event';
        relicRoomDiv.className = 'relic-room-event'; // Use the class for styling

        const title = document.createElement('h2');
        title.textContent = "Relic Room";
        // relicRoomDiv.appendChild(title);

        const description = document.createElement('p');
        description.textContent = "You find an ancient pedestal holding a mysterious relic. It pulses with power...";
        // relicRoomDiv.appendChild(description);

        const relicContainer = document.createElement('div');
        relicContainer.className = 'relic-offer-container';

        // Get random relic
        const relic = this.getRandomRelic();
        
        const relicCard = document.createElement('div');
        relicCard.className = 'relic-card';
        relicCard.innerHTML = `
            <div class="relic-emoji-large">${relic.emoji || '❓'}</div>
            <h3>${relic.name}</h3>
            <p>${relic.description}</p>
            <span class="rarity-tag rarity-${relic.rarity}">${relic.rarity.toUpperCase()}</span>
        `;

        const takeButton = document.createElement('button');
        takeButton.textContent = "Claim Relic";
        takeButton.className = 'confirm-button';
        takeButton.onclick = () => {
            this.game.player.addRelic(relic);
            this.game.proceedToNextRound();
        };

        relicContainer.appendChild(relicCard);
        relicRoomDiv.appendChild(relicContainer);
        relicRoomDiv.appendChild(takeButton);
        
        this.ui.mainContent.appendChild(relicRoomDiv);
    }

    getRandomRelic() {
        const relicIds = Object.keys(RELICS).filter(id => id !== 'relic_starting');
        const availableRelics = relicIds.filter(id => !this.game.player.hasRelic(id));
        
        if (availableRelics.length === 0) {
            // Fallback if player has all relics
            return RELICS['relic_starting'];
        }
        
        const randomIndex = Math.floor(Math.random() * availableRelics.length);
        return RELICS[availableRelics[randomIndex]];
    }
}
