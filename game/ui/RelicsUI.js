class RelicsUI {
    constructor(ui) {
        this.ui = ui;
        this.container = document.getElementById('relics-panel');
    }

    render() {
        if (!this.container) return;
        
        const player = this.ui.game.player;
        this.container.innerHTML = '';
        
        if (player.relics.length === 0) {
            this.container.classList.add('hidden');
            return;
        }
        
        this.container.classList.remove('hidden');
        
        player.relics.forEach(relic => {
            const relicElement = document.createElement('div');
            relicElement.className = 'relic-icon';
            relicElement.textContent = relic.emoji || '❓';
            
            const tooltipText = `<b>${relic.name}</b><br>${relic.description}`;
            
            relicElement.addEventListener('mouseenter', (e) => {
                this.ui.showTooltip(tooltipText, document.getElementById('stat-tooltip'), e);
            });
            
            relicElement.addEventListener('mouseleave', () => {
                this.ui.hideTooltip(document.getElementById('stat-tooltip'));
            });
            
            this.container.appendChild(relicElement);
        });
    }
}
