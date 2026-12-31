class Fishing {

    // --- Configuration ---
    FISH_CHANCE_SMALL = 0.40; // 40%
    FISH_CHANCE_MEDIUM = 0.40; // 40%
    FISH_CHANCE_LARGE = 0.20; // 20%
    BARE_HANDS_RANGE = [3, 4]; // Fish caught without a rod: small or medium, and never a ring
    // Note: Ensure these add up to 1.00 (or close enough due to floating point)
    // --- End Configuration ---

    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    FISHING_AREAS = {
        shoreline: {
            name: 'Shallow Shoreline',
            description: 'Scour the shallow waters and muddy banks.',
            fishRange: [1, 3],
            ringChance: 0.05,
            requiresRod: false
        },
        safe: {
            name: 'Waterlogged Cave',
            description: 'Explore the dripping cave and its hidden pool.',
            fishRange: [3, 5],
            ringChance: 0.20,
            requiresRod: true
        },
        moderate: {
            name: 'Rushing Stream',
            description: 'Battle the current in this fast-flowing stream.',
            fishRange: [4, 7],
            ringChance: 0.10,
            requiresRod: true
        },
        dangerous: {
            name: 'Murky Depths',
            description: 'Plunge your line into the dark, unknown depths.',
            fishRange: [2, 3],
            ringChance: 0.30,
            requiresRod: true
        }
    };

    handle() {
        this.game.state = 'fishing';
        // OLD WAY:
        /*
        this.game.addLog("You approach a body of water, looking for fish.");
        this.showFishingAreaSelection();
        */

        // NEW INSTANT WAY:
        this.game.addLog("You approach a rushing stream, looking for fish.");
        this.showFishingAnimation('moderate');
    }

    showFishingAreaSelection() {
        this.ui.clearMainArea();

        const fishingAreaContainer = this.ui.fishingArea;
        fishingAreaContainer.id = 'fishing-area';
        fishingAreaContainer.classList.remove('hidden');
        fishingAreaContainer.innerHTML = '';

        const hasFishingRod = this.game.player.inventory.some(item => item && item.id === 'fishing_rod');

        // --- Select Fishing Areas ---
        const shorelineArea = { key: 'shoreline', ...this.FISHING_AREAS['shoreline'] }; // Ensure key is included
        const otherAreaKeys = Object.keys(this.FISHING_AREAS).filter(key => key !== 'shoreline');
        const shuffledOtherKeys = otherAreaKeys.sort(() => 0.5 - Math.random());
        const selectedOtherKeys = shuffledOtherKeys.slice(0, 2);
        const selectedOtherAreas = selectedOtherKeys.map(key => ({ key: key, ...this.FISHING_AREAS[key] }));
        const areasToShow = [shorelineArea, ...selectedOtherAreas];
        // --- End Select Fishing Areas ---

        const mainContainerHTML = `
            <div class="fishing-main-container">
                <div class="fishing-icon">${Icons.event('fishing')}</div> 
                <h3>Choose Fishing Spot</h3>
                <p class="fishing-rating-explanation">Ratings: Fish Quantity / Treasure Chance (Low/Med/High). Rod required for Med/High.</p>
                <div class="fishing-choices">
                ${areasToShow.map(area => { // Iterate over areasToShow
            const key = area.key; // Get key from the area object
            const needsRod = area.requiresRod === true;
            const isDisabled = needsRod && !hasFishingRod ? 'disabled' : '';
            const disabledCardClass = isDisabled ? 'disabled' : ''; // Class for the card
            
                        // REMOVED requirementText logic
                        // const requirementText = needsRod && !hasFishingRod 
                        //     ? `<span class="requirement-missing-small">Requires Rod</span>` 
                        //     : `<span class="requirement-placeholder-small">&nbsp;</span>`;

                        // --- Button Text Logic ---
                        let buttonText = "Fish"; // Default
                        if (key === 'shoreline') {
                            buttonText = "Scrounge";
                        } else if (key === 'safe') {
                            buttonText = "Explore";
                        } else if (key === 'moderate') {
                            buttonText = "Wade";
                        } else if (key === 'dangerous') {
                            buttonText = "Plunge";
                        }
                        // ---

                        // --- Fish Level Logic ---
                        let fishLevel = "Med"; // Changed from Medium
                        let fishLevelClass = "fish-level-medium";
                        if (key === 'shoreline' || key === 'dangerous') {
                            fishLevel = "Low";
                            fishLevelClass = "fish-level-low";
                        } else if (key === 'moderate') {
                            fishLevel = "High";
                            fishLevelClass = "fish-level-high";
                        } // 'safe' (Waterlogged Cave) defaults to Med
                        // const fishDisplay = `<span class="info-icon ${fishLevelClass}">Fish: ${fishLevel}</span>`;
                        // --- REMOVED old fishDisplay

                        // Simplified Treasure Chance Display & Coloring
                        let treasureText = 'None';
                        let treasureLevelClass = 'treasure-level-none'; // Default class
                        if (area.ringChance > 0.25) {
                            treasureText = 'High';
                            treasureLevelClass = 'treasure-level-high';
                        } else if (area.ringChance > 0.10) {
                            treasureText = 'Med';
                            treasureLevelClass = 'treasure-level-medium';
                        } else if (area.ringChance > 0) {
                            treasureText = 'Low';
                            treasureLevelClass = 'treasure-level-low';
                        }
                        // const treasureDisplay = `<span class="info-icon treasure-chance ${treasureLevelClass}">💎: ${treasureText}</span>`; // Added colon and class
                        // --- REMOVED old treasureDisplay

            // Extract short description
            const shortDesc = area.description.split('<br>')[0];

            return `
                            <div class="fishing-choice-card ${disabledCardClass}" data-area="${key}">
                                <h4>${area.name}</h4>
                                <p class="fishing-card-desc">${shortDesc}</p>
                                <!-- REMOVED requirementText span -->
                                <div class="fishing-info-grid">
                                    <span class="info-header">Fish</span>
                                    <span class="info-header">Treasure</span>
                                    <span class="info-value ${fishLevelClass}">${fishLevel}</span>
                                    <span class="info-value ${treasureLevelClass}">${treasureText}</span>
                                </div>
                                <button class="choice-start-button" ${isDisabled}>${buttonText}</button> 
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        fishingAreaContainer.innerHTML = mainContainerHTML;

        const fishingButtons = fishingAreaContainer.querySelectorAll('.fishing-choice-card .choice-start-button');
        fishingButtons.forEach(button => {
            button.addEventListener('click', () => {
                const areaKey = button.closest('.fishing-choice-card').dataset.area;
                
                // Check if it's the shoreline (Scrounge) area
                if (areaKey === 'shoreline') {
                    // Skip animation, start fishing/scrounging directly
                    this.startFishing(areaKey);
                } else {
                    // For other areas, show the fishing animation
                    this.showFishingAnimation(areaKey);
                }
            });
        });
    }

    /** The hero reels in a fish, or wades in and grabs one if they have no rod. The timings are in css/theme.css. */
    showFishingAnimation(areaKey) {
        const { player } = this.game;
        const hasRod = player.hasItem('fishing_rod');
        const hero = HeroArt.draw({ ...HeroArt.gearOf(player), weapon: null, shield: null });
        const wave = (y, colour) => `<path class="fishing-wave" d="M-130 ${y}q15-9 30 0${'t30 0'.repeat(13)}V60H-130Z" fill="${colour}"/>`;
        // Both face left, with the nose at 0,0.
        const fish = '<path class="o" d="M0 0Q18-18 36-4L48-13 46 9 36 1Q18 13 0 0Z" fill="#7cc4f2"/><circle cx="10" cy="-3" r="2.200" fill="#1f1710"/>';
        const ring = '<ellipse rx="26" ry="6" fill="none" stroke="#7cc7d9" stroke-width="2.500"/>';
        const splash = (x, name) => `<g class="fishing-splash ${name}" transform="translate(${x} 16)">${ring}${
            [[-34, -30, 5], [-18, -50, 4], [-4, -36, 6], [12, -56, 4], [24, -38, 5], [38, -24, 4]].map(([dx, dy, r]) =>
                `<circle style="--dx:${dx}px;--dy:${dy}px" r="${r}" fill="#bfe6f2"/>`).join('')}</g>`;
        const bank = '<path class="o" d="M-90 0H34Q48 6 44 60H-90Z" fill="#4f8f6b"/>';

        const withRod = `
            ${wave(4, '#2f6f9e')}${bank}
            <g class="fishing-rod">
                <path d="M26-66L128-168" stroke="#140f1c" stroke-width="9" stroke-linecap="round"/>
                <path d="M26-66L128-168" stroke="#b97d47" stroke-width="4" stroke-linecap="round"/>
                <path d="M128-168Q168-120 172 2" fill="none" stroke="#dfe9f5" stroke-width="2"/>
                <g class="fishing-hooked" transform="translate(172 2) rotate(80)"><g class="fishing-wriggle">${fish}</g></g>
            </g>
            ${hero}
            <g class="fishing-bite"><g class="fishing-float"><g transform="translate(172 12)">${ring}</g><circle class="o" cx="172" cy="5" r="8" fill="#d8434b"/></g></g>
            ${wave(20, '#4c9ed0')}${splash(172, 'is-bite')}`;
        const byHand = `
            ${wave(4, '#2f6f9e')}${bank}
            <g transform="translate(74 58)"><g class="fishing-grab">
                <g class="fishing-held" transform="translate(40 -66) rotate(-35)"><g class="fishing-wriggle">${fish}</g></g>
                ${hero}
            </g></g>
            <g transform="translate(122 14)"><g class="fishing-prey">${fish}</g></g>
            ${wave(20, '#4c9ed0')}${splash(132, 'is-miss')}${splash(132, 'is-catch')}`;

        this.ui.clearMainArea();
        const area = document.createElement('div');
        area.id = 'fishing-scene';
        area.innerHTML = `
            <h3>Fishing</h3>
            <svg viewBox="${hasRod ? '-80 -200 340 250' : '-40 -140 258 190'}" aria-hidden="true">${hasRod ? withRod : byHand}</svg>
            <p class="ui-description">${hasRod ? 'You cast your line…' : 'You have no rod, so you wade in and use your hands…'}</p>`;
        this.ui.mainContent.appendChild(area);
        setTimeout(() => { if (area.isConnected) this.startFishing(areaKey); }, 2700);
    }

    // Helper function to get a random ring based on the area
    getRandomRingForArea(areaKey) {
        let pool = [];
        let weights = [];

        switch (areaKey) {
            case 'shoreline':
            case 'safe':
                pool = COMMON_RINGS;
                weights = pool.map(() => 1);
                break;
            case 'moderate':
            case 'dangerous':
                pool = [...COMMON_RINGS, ...UNCOMMON_RINGS];
                weights = pool.map(() => 1);
                break;
            default:
                console.warn("Unknown fishing area key for ring selection:", areaKey);
                return null;
        }

        if (pool.length === 0) return null;

        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let randomWeight = Math.random() * totalWeight;
        let chosenRingId = null;

        for (let i = 0; i < pool.length; i++) {
            randomWeight -= weights[i];
            if (randomWeight <= 0) {
                chosenRingId = pool[i];
                break;
            }
        }

         // Fallback if something goes wrong (e.g., rounding issues)
         if (!chosenRingId) {
             chosenRingId = pool[pool.length - 1];
         }

        return chosenRingId;
    }


    startFishing(areaKey) {
        const area = this.FISHING_AREAS[areaKey];
        if (!area) {
            console.error("Invalid fishing area key:", areaKey);
            this.game.proceedToNextRound();
            return;
        }

        // --- OLD ROD CHECK (Kept for reference) ---
        /*
        if (area.requiresRod) {
            const hasFishingRod = this.game.player.inventory.some(item => item && item.id === 'fishing_rod');
            if (!hasFishingRod) {
                this.game.addLog("You need a Fishing Rod to fish here!");
                // No need to proceed, just return and let the player choose again
                return;
            }
        }
        */

        // Without a rod you can still fish, but catch less.
        const isBareHanded = area.requiresRod && !this.game.player.hasItem('fishing_rod');
        this.game.addLog(isBareHanded
            ? 'Without a fishing rod, you search the stream with your bare hands...'
            : `You ${areaKey === 'shoreline' ? 'start searching' : 'cast your line'} in the ${area.name}...`);
        let fishCaughtCount = this.game.getRandomInt(...(isBareHanded ? this.BARE_HANDS_RANGE : area.fishRange));
        
        // Relic: +3 fish when fishing
        if (this.game.player.hasRelic('relic_fishing_bonus')) {
            fishCaughtCount += 3;
            this.game.addLog(`<span style="color: #4CAF50;">Relic! You catch an additional 3 fish!</span>`);
        }

        const caughtItems = [];

        // Check for bonus ring drop first (once per attempt)
        if (!isBareHanded && area.ringChance && Math.random() < area.ringChance) {
            const ringId = this.getRandomRingForArea(areaKey);
            if (ringId) {
                const ringItem = this.game.createItem(ringId);
                if (ringItem) {
                    caughtItems.push(ringItem);
                    this.game.addLog("Alongside the fish, you find something shimmering!");
                } else {
                    console.error(`Failed to create bonus ring item with ID: ${ringId}`);
                }
            }
        }

        for (let i = 0; i < fishCaughtCount; i++) {
            const roll = Math.random() * (isBareHanded ? this.FISH_CHANCE_SMALL + this.FISH_CHANCE_MEDIUM : 1);
            let itemId = null;

            if (roll < this.FISH_CHANCE_SMALL) {
                itemId = 'small_fish';
            } else if (roll < this.FISH_CHANCE_SMALL + this.FISH_CHANCE_MEDIUM) {
                itemId = 'medium_fish';
            } else {
                itemId = 'large_fish';
            }

            if (itemId) {
                const createdItem = this.game.createItem(itemId);
                if (createdItem) {
                    caughtItems.push(createdItem);
                } else {
                    console.error(`Failed to create item with ID: ${itemId}`);
                }
            }
        }

             if (caughtItems.length > 0) {
                this.game.enterLootState(0, caughtItems, 'Nice catch!');
             } else {
                 this.game.addLog("You didn't find anything useful this time.");
                 this.game.proceedToNextRound(); // Proceed if nothing caught
             }
    }
}
