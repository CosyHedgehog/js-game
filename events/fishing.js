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

        this.game.addLog("You approach a rushing stream, looking for fish.");
        const [fewest, most] = this.catchRange('moderate');
        this.ui.renderPick({
            title: 'Fishing',
            text: 'The best fish are in the troll’s pool.',
            scene: this.drawScene(),
            options: [
                {
                    name: 'Fish from the bank', description: `Catch ${fewest}–${most} fish in peace`, picture: Icons.event('fishing'),
                    run: () => this.startFishing('moderate')
                },
                {
                    name: 'Raid the pool', description: 'Fight the River Troll for <b>3 Salmon</b>', picture: ActorArt.portrait('river_troll'),
                    run: () => this.raid()
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    /** The fewest and the most fish that can be caught with what the hero has. */
    catchRange(areaKey) {
        const { fishRange, requiresRod } = this.FISHING_AREAS[areaKey];
        const { player } = this.game;
        const range = requiresRod && !player.hasItem('fishing_rod') ? this.BARE_HANDS_RANGE : fishRange;
        return range.map(count => count + (player.hasRelic('relic_fishing_bonus') ? 3 : 0));
    }

    /** The troll gets to shout before the fight starts. */
    raid() {
        const scene = document.querySelector('.pool-scene');
        scene.classList.add('is-raid');
        this.game.addLog('You wade into the pool. “MY fish!”');
        setTimeout(() => {
            // Something else, such as the debug menu, may have taken over meanwhile.
            if (scene.isConnected && this.game.state === 'fishing') this.game.startEncounter({ type: 'monster', monsterId: 'river_troll' });
        }, 1300);
    }

    /** The troll in his pool under a waterfall, and the hero on the bank. The movements are in css/theme.css. */
    drawScene() {
        const { shape, flat, line } = IconPen;
        const INK = SceneArt.INK;
        const wave = (y, colour, slow) => `<path class="pool-wave ${slow ? 'is-slow' : ''}" d="M-20 ${y}q10-7 20 0${'t20 0'.repeat(25)}V200H-20Z" fill="${colour}" stroke="none"/>`;
        const salmon = '<path class="o" d="M0 0Q12-13 26-4L36-11 34 7 26 1Q12 10 0 0Z" fill="#f08a6a" stroke-width="2.5"/><path d="M4 2Q14 8 25 1Q14 4 4 2Z" fill="#ffd2b8" stroke="none"/><circle cx="7" cy="-2" r="1.700" fill="#1f1710" stroke="none"/>';
        const ring = (x, y, late) => `<ellipse class="pool-ring" style="animation-delay:-${late}s" cx="${x}" cy="${y}" rx="17" ry="4" fill="none" stroke="#bfe6f2" stroke-width="2"/>`;
        const reeds = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">${line('M0 0Q-2-24-8-38M5 0Q6-26 4-48M10 0Q14-20 20-32', INK, 5.5)}${line('M0 0Q-2-24-8-38M5 0Q6-26 4-48M10 0Q14-20 20-32', '#6f8f3a', 2.5)}${shape('M1-62Q4-66 7-62V-46H1ZM17-44Q21-47 23-43L20-29L15-31Z', '#8a5a35')}</g>`;
        const rock = (x, y, w, h, colour = '#7d8378') => shape(`M${x - w} ${y}Q${x - w * 0.95} ${y - h} ${x - w * 0.3} ${y - h}Q${x + w * 0.7} ${y - h * 1.1} ${x + w} ${y}Z`, colour) +
            flat(`M${x - w * 0.6} ${y - h * 0.5}Q${x - w * 0.4} ${y - h * 0.86} ${x + w * 0.1} ${y - h * 0.84}Q${x - w * 0.3} ${y - h * 0.6} ${x - w * 0.6} ${y - h * 0.5}Z`, '#a3a897');

        const backdrop = `
            <path d="M0 0H450V190H0Z" fill="url(#pool-sky)" stroke="none"/><circle cx="120" cy="42" r="20" fill="#fff3cf" stroke="none"/>
            ${flat('M0 104Q70 62 150 92Q230 54 310 88Q380 64 450 96V130H0Z', '#6d9a80')}
            ${flat('M0 112Q60 92 130 108T260 104V134H0Z', '#527d63')}`;

        // A cliff on the right, with the waterfall that feeds the pool.
        const cliff = `
            ${shape('M252 132L264 78L286 66L296 26L330 14L364 20L388 6L460-4V140Z', '#7d8378')}
            ${flat('M268 128L278 84L298 74L306 36L330 24L322 70L302 92L296 128Z', '#959b8c')}
            ${shape('M284 30Q300 12 332 12Q366 4 392 2Q420-10 460-8V10Q430 4 412 16Q396 8 384 22Q364 14 346 26Q326 18 312 32Q298 26 284 30Z', '#6f8f3a')}
            ${shape('M392 12H436V136H392Z', '#8cc3cf')}
            <g class="pool-fall" fill="none" stroke="#e3f6fb" stroke-width="4"><path d="M401 16V134"/><path d="M414 10V134" style="animation-duration:.65s"/><path d="M427 14V134" style="animation-duration:.95s"/></g>`;

        // A warning to other fishers: a fish with a line through it.
        const sign = `<g transform="translate(150 158) rotate(-4)">
            ${shape('M-4-34H4V4H-4Z', '#6b4430')}${shape('M-26-62L24-65L27-34L-24-31Z', '#b97d47')}
            <g transform="translate(-15 -47) scale(.82)">${shape('M0 0Q12-12 24-3L33-10 32 7 24 2Q12 10 0 0Z', '#7cc4f2')}</g>
            ${line('M-16-37L17-59', INK, 7)}${line('M-16-37L17-59', '#d8434b', 4)}</g>`;

        const troll = ActorArt.forEnemy('river_troll');
        return SceneArt.frame('pool-scene', SceneArt.fade('pool-sky', '#7fb4c4', '#f3dcaa'), `
            ${backdrop}${cliff}
            ${flat('M0 122H450V190H0Z', '#3f7f95')}
            ${wave(133, '#3a768c', true)}
            <g class="pool-foam">${flat('M384 138Q388 124 402 130Q410 120 420 130Q436 122 444 138Q414 148 384 138Z', '#e3f6fb')}</g>
            ${rock(268, 142, 21, 17)}
            <g transform="translate(250 136)"><g class="pool-jump">${salmon}</g></g>
            <g transform="translate(326 188)" stroke="none"><g class="pool-troll"><g transform="scale(${0.8 * troll.scale})">${troll.draw()}</g></g></g>
            ${wave(160, '#4f9ab0')}
            ${line('M306 166q8-5 16 0M350 164q9-5 18 0M262 176h30M378 178h34', '#bfe6f2', 2.5)}
            ${ring(330, 163, 0)}${ring(352, 166, 1.3)}
            <g transform="translate(262 160)"><g class="pool-jump is-late">${salmon}</g></g>
            ${rock(426, 182, 28, 24)}${rock(394, 190, 19, 14, '#6c7268')}
            ${shape('M-10 150Q60 143 130 150Q186 154 204 168Q216 180 222 200H-10Z', '#5b7f3c')}
            ${flat('M-10 158Q60 151 128 158Q178 162 196 176Q204 184 208 200H-10Z', '#6f9647')}
            ${line('M24 170l3-7M31 171l4-8M108 180l3-7M115 181l4-8', '#4b6c31', 2.5)}
            ${sign}
            <g transform="translate(72 172)"><g class="pool-hero">${SceneArt.hero(this.game.player, [])}</g></g>
            ${reeds(8, 192, 0.95)}${reeds(205, 192, 0.72)}
            <g class="pool-bubble">${shape('M180 40H252Q260 40 260 48V58L280 66L260 70V72Q260 80 252 80H180Q172 80 172 72V48Q172 40 180 40Z', '#f7efd9')}
                <text x="216" y="66" text-anchor="middle" fill="${INK}" stroke="none" style="font:800 17px 'Alegreya Sans',sans-serif">MY fish!</text></g>`);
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
                
                this.startFishing(areaKey);
            });
        });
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
                this.game.enterLootState(0, caughtItems, 'Nice catch!', {
                    from: 'catch', kind: isBareHanded ? 'hands' : 'rod',
                    doing: isBareHanded ? 'You have no rod, so you wade in and use your hands…' : 'You cast your line…'
                });
             } else {
                 this.game.addLog("You didn't find anything useful this time.");
                 this.game.proceedToNextRound(); // Proceed if nothing caught
             }
    }
}
