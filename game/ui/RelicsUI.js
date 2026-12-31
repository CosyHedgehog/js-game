/** The Modifiers panel: everything that changes how the hero fights, which is the talents they learned and the relics they found. */
class RelicsUI {
    constructor(ui) {
        this.ui = ui;
        this.container = document.getElementById('relics-panel');
    }

    render() {
        if (!this.container) return;
        
        const player = this.ui.game.player;
        this.container.innerHTML = '';
        
        const talents = Talents.all.filter(({ id }) => player.hasTalent(id))
            .map(({ id, name, description, branch }) => ({ name, description, picture: Icons.talent(id), kind: `${branch.name} talent`, colour: branch.colour }));
        const relics = player.relics.map(relic => ({ name: relic.name, description: relic.description, picture: Icons.relic(relic), kind: 'Relic' }));

        if (!talents.length && !relics.length) {
            this.container.classList.add('hidden');
            return;
        }
        
        this.container.classList.remove('hidden');
        
        [...talents, ...relics].forEach(({ name, description, picture, kind, colour }) => {
            const relicElement = document.createElement('div');
            relicElement.className = `relic-icon ${colour ? 'is-talent' : ''}`;
            if (colour) relicElement.style.setProperty('--shade', colour);
            relicElement.innerHTML = `
                <span class="relic-emoji">${picture}</span>
                <span class="relic-text"><b>${name}</b>${description}<small>${kind}</small></span>`;
            
            const tooltipText = `<b>${name}</b> (${kind})<br>${description}`;
            
            relicElement.addEventListener('mouseenter', (e) => {
                if (PanelsUI.isNarrow()) return; // The name and description are already on show there.
                this.ui.showTooltip(tooltipText, document.getElementById('stat-tooltip'), e);
            });
            
            relicElement.addEventListener('mouseleave', () => {
                this.ui.hideTooltip(document.getElementById('stat-tooltip'));
            });
            
            this.container.appendChild(relicElement);
        });
    }
}
