class Combat {
    /** Extra gold from every monster with the Bounty talent. */
    static BOUNTY = 3;
    /** Seconds between the knives of the Hired Blade talent. */
    static KNIFE_SECONDS = 6;

    constructor(player, enemy, game, ui) {
        this.player = player;
        this.enemy = {
            ...enemy,
            health: enemy.health,
            maxHealth: enemy.health,
            attackTimer: 0,
            currentSpeed: enemy.speed,
            currentAttack: enemy.attack,
            currentDefense: enemy.defense,
            scalesHardened: false,
            breathAttackTimer: enemy.hasBreathAttack ? enemy.breathAttackInterval : null,
            timedStunTimer: enemy.hasTimedStun ? enemy.timedStunInterval : null,
            ferocityActive: false,
            ferocityTimer: 0,
            coat: enemy.slimeCoat || 0,
            coatTimer: 0,
            currentForm: enemy.initialForm || null,
            formSwitchTimer: enemy.hasFormSwitching ? enemy.formSwitchInterval : null,
            regenerationTickCooldown: enemy.hasRegeneration ? enemy.regenerationInterval ? 1 : null : null,
            regenerationTickInterval: enemy.hasRegeneration ? enemy.regenerationInterval : null,
            isBoss: [10, 20, 30].includes(game.currentRound) || enemy.isBoss
        };
        this.game = game;
        this.ui = ui;

        // What the hero's talents are up to in this fight.
        this.openingReady = player.hasTalent('opening_strike');
        this.shieldReady = player.hasTalent('shield_up');
        this.secondHitIn = 0; // Seconds until the second hit of Double Strike.
        this.toughSeconds = 0; // How long Tough Cookie still doubles the hero's defense.
        this.knifeIn = player.hasTalent('hired_blade') ? Combat.KNIFE_SECONDS : Infinity;

        this.isOver = false; // True once either side has fallen.
        this.intervalId = null;
        this.tickRate = 100;
        this.timeScale = this.tickRate / 1000;
        this.isPlayerTurn = false;
        this.isEnemyTurn = false;
        this.lastTickTime = Date.now();

        this.player.attackTimer = 0;
        this.enemy.attackTimer = 0;
        this.player.pendingActionDelay = 0;
        this.player.attackTimerPaused = false;

        this.player.activeEffects = {};
        
        this.speedMultiplier = 1.0;
        this.isPaused = false;
        this.isStarted = false;

        this.setupControls();
    }

    setupControls() {
        const startBtn = document.getElementById('combat-start-button');
        const pauseBtn = document.getElementById('combat-pause-button');
        const speed05Btn = document.getElementById('combat-speed-05');
        const speed1Btn = document.getElementById('combat-speed-1');
        const speed2Btn = document.getElementById('combat-speed-2');
        const speedControls = document.querySelector('.combat-speed-controls');

        if (speedControls) {
            speedControls.classList.add('hidden');
        }
        document.querySelector('.combat-controls')?.classList.remove('is-empty');

        if (startBtn) {
            startBtn.classList.remove('hidden');
            startBtn.onclick = () => this.startCombat();
        }

        if (pauseBtn) {
            pauseBtn.textContent = "Pause";
            pauseBtn.classList.remove('active');
            pauseBtn.onclick = () => {
                this.isPaused = !this.isPaused;
                pauseBtn.textContent = this.isPaused ? "Resume" : "Pause";
                pauseBtn.classList.toggle('active', this.isPaused);
                this.ui.stage.setPaused(this.isPaused);
            };
        }

        const setSpeed = (speed, btn) => {
            this.speedMultiplier = speed;
            [speed05Btn, speed1Btn, speed2Btn].forEach(b => b?.classList.remove('active'));
            btn?.classList.add('active');
        };

        setSpeed(1.0, speed1Btn);
        if (speed05Btn) speed05Btn.onclick = () => setSpeed(0.5, speed05Btn);
        if (speed1Btn) speed1Btn.onclick = () => setSpeed(1.0, speed1Btn);
        if (speed2Btn) speed2Btn.onclick = () => setSpeed(2.0, speed2Btn);
    }

    startCombat() {
        this.isStarted = true;
        document.getElementById('combat-start-button')?.classList.add('hidden');
        // Pause and speed are only for fights started from the Debug menu.
        const isTest = Boolean(window.debugMenu?.stash);
        document.querySelector('.combat-speed-controls')?.classList.toggle('hidden', !isTest);
        document.querySelector('.combat-controls')?.classList.toggle('is-empty', !isTest);
        this.game.addLog("The fight begins!");
        this.ui.stage.say('');
    }

    start() {

        this.player.attackTimer = 0;
        this.enemy.attackTimer = 0;
        this.player.pendingActionDelay = 0;
        this.player.attackTimerPaused = false;

        const playerSide = document.querySelector('.player-side');
        if (playerSide) {
            playerSide.classList.remove('player-escape-animation');
            void playerSide.offsetWidth;
            playerSide.style.transform = 'none';
            playerSide.style.opacity = '1';
        }

        this.ui.renderCombat(this.player, this.enemy);
        this.player.attackTimer = this.player.getAttackSpeed();
        this.enemy.attackTimer = this.enemy.speed;
        
        // Relic: Enemies attack 10% slower
        if (this.player.hasRelic('relic_slow_enemies')) {
            this.enemy.speed *= 1.1;
            this.enemy.currentSpeed *= 1.1;
            this.enemy.attackTimer *= 1.1;
        }

        this.intervalId = setInterval(() => this.tick(), this.tickRate);

        this.lastTickTime = Date.now();

        if (this.game.ui.roundAreaElement) {
            this.game.ui.roundAreaElement.classList.remove('round-miniboss', 'round-finalboss');
        }
    }

    tick() {
        const now = Date.now();
        const delta = now - this.lastTickTime;
        this.lastTickTime = now;
        
        if (!this.isStarted || this.isPaused) return;

        const tickSeconds = (delta / 1000) * this.speedMultiplier;
        const scaledTimeScale = this.timeScale * this.speedMultiplier;
        // Repeated subtraction leaves a speck behind at some speeds (1.2s, 1s), which would delay the hit by a tick.
        const countDown = (timer) => timer - scaledTimeScale > 0.0001 ? timer - scaledTimeScale : 0;
        
        let playerActed = false;
        let enemyActed = false;
        let poisonDamageThisTick = 0;

        if (!this.player.attackTimerPaused) {
            this.player.attackTimer = countDown(this.player.attackTimer);
        }
        if (this.player.pendingActionDelay > 0) {
            this.player.pendingActionDelay = Math.max(0, this.player.pendingActionDelay - scaledTimeScale);
            
            // Update ALL active stun timer text elements
            const stunTimerElements = this.ui.inventoryGrid?.querySelectorAll('.stun-timer-text');
            if (stunTimerElements) {
                const newTimeText = this.player.pendingActionDelay.toFixed(1) + 's';
                stunTimerElements.forEach(el => {
                    el.textContent = newTimeText;
                });
            }

            if (this.player.pendingActionDelay === 0) {
                this.player.attackTimerPaused = false;
                this.player.isStunned = false;
                this.ui.renderInventory();
            }
        }
        this.enemy.attackTimer = countDown(this.enemy.attackTimer);
        this.tickPoison(scaledTimeScale);
        if (this.isOver) return;
        const wornOff = this.player.tickBoosts(scaledTimeScale);
        if (wornOff.length) {
            wornOff.forEach(({ item }) => this.game.addLog(`Your ${item.name} wears off.`));
            this.ui.updatePlayerStats();
            this.ui.renderInventory(); // The next one can be drunk now.
        }
        if (this.enemy.breathAttackTimer !== null) {
            this.enemy.breathAttackTimer = Math.max(0, this.enemy.breathAttackTimer - scaledTimeScale);
        }
        if (this.enemy.timedStunTimer !== null) {
            this.enemy.timedStunTimer = Math.max(0, this.enemy.timedStunTimer - scaledTimeScale);
        }
        if (this.enemy.ferocityActive) {
            this.enemy.ferocityTimer = Math.max(0, this.enemy.ferocityTimer - scaledTimeScale);
            if (this.enemy.ferocityTimer <= 0) {
                this.enemy.ferocityActive = false;
                this.enemy.currentDefense -= this.enemy.ferocityDefBonus; this.game.addLog(`${this.enemy.name}'s ferocity fades.`);
            }
        }

        if (this.player.activeEffects.poison) {
            const poison = this.player.activeEffects.poison;
            poison.timer = Math.max(0, poison.timer - tickSeconds); poison.tickCooldown = Math.max(0, poison.tickCooldown - tickSeconds);
            if (poison.tickCooldown <= 0 && poison.timer > 0) {
                const damageDealt = this.player.takeRawDamage(this.game.getRandomInt(poison.damageRange[0], poison.damageRange[1]));
                poisonDamageThisTick = damageDealt;
                this.game.addLog(`<span style="color: #e3b0ee;">You take ${damageDealt} poison damage.</span>`);
                this.ui.createDamageSplat('.player-side', damageDealt, 'poison');
                poison.tickCooldown = 1.5;
            }

            if (poison.timer <= 0) {
                this.game.addLog("The poison wears off.");
                delete this.player.activeEffects.poison;
            }
        }

        if (this.player.activeEffects.burning) {
            const burn = this.player.activeEffects.burning;
            burn.timeRemaining = Math.max(0, burn.timeRemaining - tickSeconds);
            burn.timeUntilNextTick = Math.max(0, burn.timeUntilNextTick - tickSeconds);

            if (burn.timeUntilNextTick <= 0) {
                const burnDmg = this.player.takeRawDamage(burn.damage);
                this.game.addLog(`<span style="color: #ff8c00;">You take ${burnDmg} burn damage!</span>`);
                this.ui.createDamageSplat('.player-side', burnDmg, 'burn');
                burn.timeUntilNextTick = burn.tickInterval;
            }

            if (burn.timeRemaining <= 0) {
                this.game.addLog("The fire subsides.");
                delete this.player.activeEffects.burning;
            }
        }

        // --- Ent Regeneration (only if in regenerate form) ---
        if (this.enemy.hasRegeneration && this.enemy.currentForm === 'regenerate' && this.enemy.regenerationTickCooldown !== null) {
            this.enemy.regenerationTickCooldown = Math.max(0, this.enemy.regenerationTickCooldown - scaledTimeScale);
            
            if (this.enemy.regenerationTickCooldown <= 0) {
                const healAmount = this.enemy.regenerationAmount; // Heal the full amount

                console.log(`${this.enemy.name} regenerationAmount: ${this.enemy.regenerationAmount}`);
                const actualHeal = (this.enemy.health < this.enemy.maxHealth) ? healAmount : 0;
                console.log(`${this.enemy.name} regenerates ${actualHeal} health.`);
                console.log(`${this.enemy.name} maxHealth: ${this.enemy.maxHealth}`);
                console.log(`${this.enemy.name} health: ${this.enemy.health}`);
                this.enemy.health = Math.min(this.enemy.maxHealth, this.enemy.health + actualHeal);
                this.game.addLog(`<span style="color: #66bb6a;">${this.enemy.name} regenerates ${actualHeal} health.</span>`);
                // Update health bar only when heal happens
                this.ui.updateCombatantHealth('enemy', this.enemy.health, this.enemy.maxHealth, actualHeal, 0, true);
                
                this.enemy.regenerationTickCooldown = this.enemy.regenerationTickInterval;
            }
        }
        // --- End Ent Regeneration ---

        const healthPercent = this.enemy.health / this.enemy.maxHealth;

        if (this.enemy.slimeCoat && this.enemy.coat === 0) {
            this.enemy.coatTimer = Math.max(0, this.enemy.coatTimer - scaledTimeScale);
            if (this.enemy.coatTimer === 0 && this.enemy.health > 0) {
                this.enemy.coat = this.enemy.slimeCoat;
                this.game.addLog(`<span style="color: #8BC34A;">${this.enemy.name}'s slime coat grows back!</span>`);
            }
        }

        if (this.enemy.speedIncreaseThreshold && this.enemy.speedIncreasePercent) {
            const baseSpeed = this.enemy.speed; // Original speed from definition
            const fasterSpeed = baseSpeed * (1 - this.enemy.speedIncreasePercent); 
            const wasSpeedIncreased = this.enemy.currentSpeed === fasterSpeed;
            const shouldIncreaseSpeed = healthPercent < this.enemy.speedIncreaseThreshold;
            if (shouldIncreaseSpeed && !wasSpeedIncreased) {
                this.enemy.currentSpeed = fasterSpeed;
                this.game.addLog(`<span style="color: #64b5f6;">${this.enemy.name} quickens its movements!</span>`);
                
                const enemySide = document.querySelector('.enemy-side');
                const enemySpdStat = document.getElementById('combat-enemy-spd');

                if (enemySide) {
                    enemySide.classList.add('enemy-speed-enraged-pulse'); 
                    setTimeout(() => {
                        enemySide.classList.remove('enemy-speed-enraged-pulse');
                    }, 600);
                    enemySide.classList.add('enemy-speed-boost-active'); 
                }
                if (enemySpdStat) {
                    enemySpdStat.classList.add('stat-highlight-speed');
                }
            } else if (!shouldIncreaseSpeed && !wasSpeedIncreased) {
                this.enemy.currentSpeed = baseSpeed;
                const enemySide = document.querySelector('.enemy-side');
                const enemySpdStat = document.getElementById('combat-enemy-spd');
                if (enemySide) {
                    enemySide.classList.remove('enemy-speed-boost-active');
                }
                if (enemySpdStat) {
                    enemySpdStat.classList.remove('stat-highlight-speed');
                }
            }
        }

        if (this.enemy.enrageThreshold && this.enemy.enrageAttackMultiplier) {
            const wasEnraged = this.enemy.currentAttack > this.enemy.attack; let isNowEnraged = false;

            if (healthPercent < this.enemy.enrageThreshold) {
                this.enemy.currentAttack = Math.round(this.enemy.attack * this.enemy.enrageAttackMultiplier);
                isNowEnraged = true;
            } else {
                this.enemy.currentAttack = this.enemy.attack;
                isNowEnraged = false;
            }

            if (isNowEnraged && !wasEnraged) {
                const enemySide = document.querySelector('.enemy-side');
                if (enemySide) {
                    enemySide.classList.add('enemy-enraged-pulse');
                    setTimeout(() => {
                        enemySide.classList.remove('enemy-enraged-pulse');
                    }, 500);
                }
            }
        }

        if (this.enemy.hardenThreshold && this.enemy.hardenDefenseBonus) {
            let shouldHarden = healthPercent < this.enemy.hardenThreshold;
            if (shouldHarden && !this.enemy.scalesHardened) {
                this.enemy.currentDefense += this.enemy.hardenDefenseBonus;
                this.enemy.scalesHardened = true;
                const enemySide = document.querySelector('.enemy-side');
                enemySide.classList.add('enemy-scales-harden');
                setTimeout(() => {
                    enemySide.classList.remove('enemy-scales-harden');
                }, 1200);
            } else if (!shouldHarden && this.enemy.scalesHardened) {
                this.enemy.currentDefense = this.enemy.defense;
            }
        }

        if (this.enemy.hasFormSwitching && this.enemy.formSwitchTimer !== null) {
            this.enemy.formSwitchTimer = Math.max(0, this.enemy.formSwitchTimer - scaledTimeScale);
            if (this.enemy.formSwitchTimer <= 0) {
                const oldForm = this.enemy.currentForm;
                this.enemy.currentForm = (this.enemy.currentForm === 'thorns') ? 'regenerate' : 'thorns';
                this.enemy.formSwitchTimer = this.enemy.formSwitchInterval;
                this.game.addLog(`${this.enemy.name} shifts its form to ${this.enemy.currentForm === 'thorns' ? 'thorny defense' : 'resilient regeneration'}!`);
                
                this.ui.triggerEnemyFormSwitchAnimation(this.enemy.currentForm);
            }
        }

        this.ui.updateCombatTimers(
            this.player.attackTimer,
            this.enemy.attackTimer,
            this.player.pendingActionDelay,
            this.enemy.breathAttackTimer,
            this.enemy.breathAttackInterval,
            this.enemy.timedStunTimer,
            this.enemy.timedStunInterval,
            this.enemy.formSwitchTimer,
            this.enemy.formSwitchInterval,
            this.enemy.currentForm
        );
        this.ui.updateCombatStats(this.player, this.enemy);
        this.ui.stage.tick(this.player, this.enemy);
        this.tickTalents(scaledTimeScale);
        if (this.isOver) return;
        if (!this.player.attackTimerPaused && this.player.attackTimer <= 0) {
            this.playerAttack();
            playerActed = true;
            this.ui.stage.landed('player');
            this.player.attackTimer = this.player.getAttackSpeed();
            if (this.isOver) return; // A slain enemy doesn't get one last hit.
        }

        if (this.enemy.breathAttackTimer !== null && this.enemy.breathAttackTimer <= 0) {
            this.enemyBreathAttack();
            this.enemy.breathAttackTimer = this.enemy.breathAttackInterval;
            if (this.isOver) return;
        }

        if (this.enemy.timedStunTimer !== null && this.enemy.timedStunTimer <= 0) {
            this.enemyTimedStunAttack();
            this.enemy.timedStunTimer = this.enemy.timedStunInterval;
        }

        if (this.enemy.attackTimer <= 0) {
            this.enemyAttack();
            enemyActed = true;
            this.ui.stage.landed('enemy');
            this.enemy.attackTimer = this.enemySpeed;
        }
    }

    /** Names a talent over the fighter it helped or hurt, and in the log, so it is clear when one works. */
    showTalent(id, side, effect) {
        const { name } = Talents.find(id);
        this.ui.createDamageSplat(side, name, 'talent');
        this.game.addLog(`<span style="color: #ecc26a; font-weight: bold;">${name}!</span> ${effect}`);
    }

    /** Called by the hero when they eat, but not when they drink a potion. */
    ate() {
        if (!this.player.hasTalent('tough_cookie')) return;
        this.toughSeconds = 4;
        this.showTalent('tough_cookie', '.player-side', 'Your defense is doubled for 4 seconds.');
    }

    /** Seconds between the enemy's attacks, with any frost on it. */
    get enemySpeed() { return this.enemy.currentSpeed + this.player.boostOf('frost'); }

    /** A Poison Flask hurts the enemy again and again, whatever its defense. */
    tickPoison(seconds) {
        const poison = this.player.boosts.find(({ stat }) => stat === 'poison');
        if (!poison) return;
        poison.nextHitIn -= seconds;
        if (poison.nextHitIn > 0.0001) return;
        poison.nextHitIn += POISON_SECONDS;
        this.hurtWithFlask(poison.amount, 'poison');
    }

    /** A Fire Flask does its damage when it lands. */
    burstFlask(damage) {
        setTimeout(() => {
            if (this.isOver || this.player.fight !== this) return;
            this.ui.stage.hit('enemy');
            this.hurtWithFlask(damage, 'burn');
        }, StageUI.THROW_MS / this.speedMultiplier);
    }

    /** `kind` is poison or burn. Neither cares about defense, but a slime coat still soaks them up. */
    hurtWithFlask(amount, kind) {
        const soaked = this.soakIntoCoat(amount), damage = amount - soaked;
        this.enemy.health = Math.max(0, this.enemy.health - damage);
        if (soaked > 0) this.ui.showCoatHit(soaked);
        if (damage > 0) this.ui.createDamageSplat('.enemy-side', damage, kind);
        this.game.addLog(`<span style="color: ${kind === 'poison' ? '#e3b0ee' : '#ff8c00'};">${this.enemy.name} takes ${amount} ${kind === 'poison' ? 'poison' : 'fire'} damage.</span>`);
        this.ui.updateCombatStats(this.player, this.enemy);
        this.checkCombatEnd();
    }

    /** The talents that run on a clock of their own. */
    tickTalents(seconds) {
        const isDone = (timeLeft) => timeLeft < 0.01;
        if (this.toughSeconds > 0) {
            this.toughSeconds -= seconds;
            if (isDone(this.toughSeconds)) {
                this.toughSeconds = 0;
                this.ui.updatePlayerStats();
            }
        }
        if (this.secondHitIn > 0) {
            this.secondHitIn -= seconds;
            if (isDone(this.secondHitIn)) {
                this.secondHitIn = 0;
                this.showTalent('double_strike', '.enemy-side', 'You hit again.');
                this.strike(true);
                if (this.isOver) return;
            }
        }
        this.knifeIn -= seconds;
        if (isDone(this.knifeIn)) {
            this.knifeIn = Combat.KNIFE_SECONDS;
            this.game.addLog(`<span style="color: #ecc26a; font-weight: bold;">Hired Blade!</span> A knife hits ${this.enemy.name} for 1 damage.`);
            this.ui.stage.knifeLanded();
            this.damageEnemy(1);
            this.checkCombatEnd();
        }
    }

    playerAttack() {
        this.player.attacksCount++;
        this.strike();
        if (!this.isOver && this.player.hasTalent('double_strike') && this.player.attacksCount % 4 === 0) {
            this.secondHitIn = 0.3;
            this.ui.stage.swing('player', 300 / this.speedMultiplier);
        }
    }

    /** One hit of the hero's weapon. An attack can have a second one, which doesn't count as another attack. */
    strike(isSecondHit = false) {
        const playerAttackRoll = this.game.rollDamage(this.player.getAttack());
        
        // Relic: Attacks no longer rolls for 0
        let finalPlayerAttackRoll = playerAttackRoll;
        if (this.player.hasRelic('relic_no_zero_atk') && finalPlayerAttackRoll === 0 && this.player.getAttack() > 0) {
            finalPlayerAttackRoll = 1;
        }

        const enemyDefenseRoll = this.game.rollDamage(this.enemy.currentDefense || 0);
        const actualBlocked = Math.min(finalPlayerAttackRoll, enemyDefenseRoll);
        let damageDealt = Math.max(0, finalPlayerAttackRoll - enemyDefenseRoll);

        if (this.openingReady) {
            this.openingReady = false;
            damageDealt += 2;
            this.showTalent('opening_strike', '.enemy-side', '2 more damage.');
        }

        // Relic: Every 5 hits deal double damage
        if (damageDealt > 0) {
            this.player.hitsCount++;
            if (this.player.hasRelic('relic_double_damage_every_5') && this.player.hitsCount % 5 === 0) {
                damageDealt *= 2;
                this.game.addLog(`<span style="color: #ffeb3b; font-weight: bold;">Relic! Double Damage!</span>`);
            }
        }

        // Relic: Execute monsters at 10% or less health
        let executed = false;
        if (this.player.hasRelic('relic_execute') && !this.enemy.isBoss && (this.enemy.health / this.enemy.maxHealth) <= 0.1) {
            damageDealt = this.enemy.health;
            executed = true;
            this.game.addLog(`<span style="color: #f44336; font-weight: bold;">EXECUTE!</span>`);
        }

        const soaked = executed ? 0 : this.soakIntoCoat(damageDealt);
        damageDealt -= soaked;
        this.enemy.health = Math.max(0, this.enemy.health - damageDealt);

        if (soaked > 0) {
            this.game.addLog(`You attack ${this.enemy.name}. The slime coat soaks up ${soaked} damage${damageDealt > 0 ? ` and ${damageDealt} gets through` : ''}.`);
        } else if (damageDealt === 0 && actualBlocked > 0) {
            this.game.addLog(`You attack ${this.enemy.name} but they block all ${actualBlocked} damage!`);
        } else {
            this.game.addLog(`You attack ${this.enemy.name} for ${damageDealt} damage. (${finalPlayerAttackRoll} - ${actualBlocked} blocked)`);
        }

        // Relic: Every 3 attacks heal 1
        if (!isSecondHit && this.player.hasRelic('relic_heal_every_3_attacks') && this.player.attacksCount % 3 === 0) {
            const healed = this.player.heal(1);
            if (healed > 0) {
                this.game.addLog(`<span style="color: #4CAF50;">Relic heals you for 1 HP.</span>`);
                this.ui.updateCombatantHealth('player', this.player.health, this.player.maxHealth, 1, 0, true);
            }
        }

        if (soaked > 0) this.ui.showCoatHit(soaked);
        if (soaked === 0 || damageDealt > 0) {
            this.ui.updateCombatantHealth(
                'enemy',
                this.enemy.health,
                this.enemy.maxHealth,
                damageDealt,
                actualBlocked,
                false,
                damageDealt === 0 && actualBlocked > 0
            );
        }
        this.ui.updatePlayerStats();

        if (this.enemy.hasFerocity && damageDealt > 0 && !this.enemy.ferocityActive) {
            this.enemy.ferocityActive = true;
            this.enemy.ferocityTimer = this.enemy.ferocityDuration;
            this.enemy.currentDefense += this.enemy.ferocityDefBonus; this.game.addLog(`<span style="color: #ffc107;">${this.enemy.name} becomes ferocious! (+${this.enemy.ferocityDefBonus} Defense)</span>`);

            const enemySide = document.querySelector('.enemy-side');
            if (enemySide) {
                enemySide.classList.add('enemy-pack-tactics'); setTimeout(() => {
                    enemySide.classList.remove('enemy-pack-tactics');
                }, 800);
            }
        }

        if (this.enemy.hasThorns && this.enemy.currentForm === 'thorns' && finalPlayerAttackRoll > 0) {
            const thornsDmg = this.player.takeRawDamage(this.enemy.thornsDamage);
            this.game.addLog(`<span style="color: #e57373;">Thorns prick you for ${thornsDmg} damage!</span>`);
            this.ui.updateCombatantHealth('player', this.player.health, this.player.maxHealth, thornsDmg, 0, false);
            this.ui.updatePlayerStats();
        }

        this.checkCombatEnd();
    }

    /** Lets a slime coat take what it can of some damage. Returns how much it took. */
    soakIntoCoat(damage) {
        const soaked = Math.min(this.enemy.coat, damage);
        if (soaked <= 0) return 0;
        this.enemy.coat -= soaked;
        if (this.enemy.coat === 0) {
            this.enemy.coatTimer = this.enemy.coatRegrowSeconds;
            this.game.addLog(`<span style="color: #8BC34A;">${this.enemy.name}'s slime coat breaks!</span>`);
        }
        return soaked;
    }

    /** Hurts the enemy with something other than the hero's own attack. */
    damageEnemy(damage) {
        const soaked = this.soakIntoCoat(damage);
        this.enemy.health = Math.max(0, this.enemy.health - (damage - soaked));
        if (soaked > 0) this.ui.showCoatHit(soaked);
        if (damage > soaked) this.ui.updateCombatantHealth('enemy', this.enemy.health, this.enemy.maxHealth, damage - soaked, 0, false);
    }

    /** What the hero's talents and potions leave of a hit that would hurt. Returns the damage that is left. */
    softenHit(damage) {
        this.hitStone = false; // Stone also keeps out the poison or fire that comes with a hit.
        if (damage > 0 && this.shieldReady) {
            this.shieldReady = false;
            this.showTalent('shield_up', '.player-side', `You block all ${damage} damage.`);
            return 0;
        }
        const stone = damage > 0 && this.player.boosts.find(({ stat }) => stat === 'stone');
        if (stone) {
            this.hitStone = true;
            stone.hitsLeft--;
            this.ui.createDamageSplat('.player-side', 'Stoneskin', 'talent');
            this.game.addLog(`Your stone skin blocks all ${damage} damage.${stone.hitsLeft ? '' : ' It crumbles away.'}`);
            if (!stone.hitsLeft) {
                this.player.boosts = this.player.boosts.filter(boost => boost !== stone);
                this.ui.renderInventory(); // The next one can be drunk now.
            }
            return 0;
        }
        if (damage > 4 && this.player.hasTalent('thick_skin')) {
            this.showTalent('thick_skin', '.player-side', 'The hit does 1 less damage.');
            return damage - 1;
        }
        return damage;
    }

    enemyAttack() {
        const enemyAttackRoll = this.game.rollDamage(this.enemy.currentAttack);
        const playerDefenseRoll = this.game.rollDamage(this.player.getDefense());
        
        // Relic: Defense no longer rolls for 0
        let finalPlayerDefenseRoll = playerDefenseRoll;
        if (this.player.hasRelic('relic_no_zero_def') && finalPlayerDefenseRoll === 0 && this.player.getDefense() > 0) {
            finalPlayerDefenseRoll = 1;
        }

        let actualBlocked = Math.min(enemyAttackRoll, finalPlayerDefenseRoll);
        let damageDealt = this.softenHit(Math.max(0, enemyAttackRoll - finalPlayerDefenseRoll));

        damageDealt = this.player.loseHealth(damageDealt);
        if (damageDealt === 0) actualBlocked = enemyAttackRoll;
        if (actualBlocked >= 3 && this.player.hasTalent('counter')) {
            this.player.attackTimer = Math.max(0, this.player.attackTimer - 0.3);
            this.showTalent('counter', '.player-side', 'Your next attack comes 0.3s sooner.');
        }
        
        // Relic: Reflect 1 damage per attack
        if (this.player.hasRelic('relic_reflect_damage')) {
            this.game.addLog(`<span style="color: #e57373;">Relic reflects 1 damage to ${this.enemy.name}!</span>`);
            this.damageEnemy(1);
        }

        let logMessage = `${this.enemy.name} attacks`;
        if (this.enemy.currentAttack > this.enemy.attack) {
            logMessage += ` <span style="color: #ff6b6b;">[ENRAGED]</span>`;
        }

        if (damageDealt === 0 && actualBlocked > 0) {
            logMessage += ` but you block all ${actualBlocked} damage!`;
        } else {
            logMessage += ` you for ${damageDealt} damage. (${enemyAttackRoll} - ${actualBlocked} blocked)`;
        }
        this.game.addLog(logMessage);

        if (this.enemy.appliesPoison && !this.hitStone) {
            const poisonProcChance = this.enemy.poisonChance || 1; 
            if (Math.random() < poisonProcChance) {
                if (!this.player.activeEffects.poison) {
                    this.player.activeEffects.poison = {
                        damageRange: this.enemy.poisonDamage,
                        duration: this.enemy.poisonDuration,
                        timer: this.enemy.poisonDuration,
                        tickCooldown: 1.5
                    };
                    this.game.addLog(`<span style="color: #e3b0ee;">You have been poisoned!</span>`);
                }
            }
        }

        this.ui.updateCombatantHealth(
            'player',
            this.player.health,
            this.player.getMaxHealth(),
            damageDealt,
            actualBlocked,
            false,
            damageDealt === 0 && actualBlocked > 0
        );
        this.ui.updatePlayerStats();

        this.checkCombatEnd();
    }

    enemyBreathAttack() {
        const damage = this.player.takeRawDamage(this.softenHit(this.game.getRandomInt(this.enemy.breathAttackDamage[0], this.enemy.breathAttackDamage[1])));

        const logMessage = `<span style="color: #ff8c00;">The ${this.enemy.name} breathes fire, engulfing you for ${damage} damage!</span>`;
        this.game.addLog(logMessage);

        if (!this.hitStone) this.ui.createDamageSplat('.player-side', damage, 'burn');
        this.ui.playPlayerAnimation('player-breath-hit', 1000);
        this.ui.stage.breath();

        if (this.enemy.breathDotDamage && this.enemy.breathDotDuration && this.enemy.breathDotTickInterval) {
            if (!this.player.activeEffects.burning && !this.hitStone) {
                this.player.activeEffects.burning = {
                    damage: this.enemy.breathDotDamage,
                    duration: this.enemy.breathDotDuration,
                    tickInterval: this.enemy.breathDotTickInterval,
                    timeRemaining: this.enemy.breathDotDuration,
                    timeUntilNextTick: this.enemy.breathDotTickInterval
                };
                this.game.addLog("You are set ablaze!");
            }
        } else {
            console.warn(`[Combat] ${this.enemy.name} hasBreathAttack but no DoT properties defined.`);
        }

        this.checkCombatEnd();
    }

    handlePlayerItemUse(useResult) {
        if (useResult.success) {
            this.game.addLog(useResult.message);
            this.ui.stage.consume(useResult.item, useResult.actionDelay);
            if (useResult.buffType) this.ui.createDamageSplat('.player-side', useResult.buffAmount, `buff-${useResult.buffType}`);
            if (useResult.actionDelay > 0) {
                this.player.attackTimerPaused = true;
                this.player.pendingActionDelay = useResult.actionDelay;
                this.game.addLog(`Your next attack is delayed by ${useResult.actionDelay}s!`);
                this.ui.updateCombatTimers(
                    this.player.attackTimer,
                    this.enemy.attackTimer,
                    this.player.pendingActionDelay,
                    this.enemy.breathAttackTimer,
                    this.enemy.breathAttackInterval,
                    this.enemy.timedStunTimer,
                    this.enemy.timedStunInterval,
                    this.enemy.formSwitchTimer,
                    this.enemy.formSwitchInterval,
                    this.enemy.currentForm
                );
            }
            if (useResult.item?.healAmount) {
                this.ui.updateCombatantHealth('player', this.player.health, this.player.maxHealth, useResult.healedAmount, 0, true);
                this.ui.updatePlayerStats();
            }
            this.ui.renderInventory();
            this.ui.updateCombatStats(this.player, this.enemy);
            this.ui.updatePlayerStats();
        } else {
            this.game.addLog(useResult.message);
        }
    }

    checkCombatEnd() {
        if (this.isOver) return true; // The rewards are given once.
        let combatEnded = false;
        let playerWon = false;

        if (this.enemy.health <= 0 && this.player.health > 0) {
            if (this.ui.combatArea) {
                this.ui.combatArea.classList.add('combat-ending');
            }

            this.game.addLog(`You defeated the ${this.enemy.name}!`);
            this.ui.stage.say(`${this.enemy.name} is slain`);
            if (this.isSeamlessEnd) this.ui.stage.stagger();
            else this.ui.stage.die('enemy');
            clearInterval(this.intervalId); this.intervalId = null;
            this.isOver = true;

            setTimeout(() => {
                this.endCombat(true);
            }, 700);

            combatEnded = true;
            playerWon = true;
            return combatEnded;
        } else if (this.player.health <= 0) {
            this.ui.updateCombatantHealth('player', this.player.health, this.player.maxHealth, 0, 0, true);
            this.game.addLog(`You were defeated by the ${this.enemy.name}...`);
            this.ui.stage.say('You have fallen');
            this.ui.stage.die('player');
            clearInterval(this.intervalId); this.intervalId = null;
            this.isOver = true;

            setTimeout(() => {
                this.endCombat(false);
            }, 700); 
            combatEnded = true;
            playerWon = false;
        }

        return combatEnded;
    }

    /** True when the ending carries straight on from this fight. */
    get isSeamlessEnd() { return this.enemy.name === MONSTERS[FINAL_BOSS].name && Boolean(EndUI.VICTORIES[EndUI.victory].seamless); }

    endCombat(playerWon, ranAway = false) {
        this.player.resetCombatBuffs();

        const enemySide = document.querySelector('.enemy-side');
        const enemySpdStat = document.getElementById('combat-enemy-spd');
        if (enemySide) {
            enemySide.classList.remove('enemy-speed-boost-active');
        }
        if (enemySpdStat) {
            enemySpdStat.classList.remove('stat-highlight-speed');
        }
        this.player.activeEffects = {};
        
        if (playerWon) {
            this.player.monsterKills++;
            
            // Add XP based on difficulty + 1 for completing the node
            let xpGain = 1; // Base Kill XP
            if (this.enemy.isBoss) {
                xpGain = 2;
                // Relic: +5 XP from bosses
                if (this.player.hasRelic('relic_boss_xp_bonus')) {
                    xpGain += 5;
                }
            } else {
                // Regular monster XP based on difficulty
                if (this.enemy.difficulty === 'easy') xpGain = 1;
                else if (this.enemy.difficulty === 'medium') xpGain = 2;
                else if (this.enemy.difficulty === 'hard') xpGain = 3;
            }
            
            // TOTAL XP = xpGain + 1 (for node completion)
            const totalXp = xpGain + 1;
            
            this.player.gainXp(totalXp);

            // Relic: Heal 5 health after a kill
            if (this.player.hasRelic('relic_heal_on_kill')) {
                const healed = this.player.heal(5);
                if (healed > 0) {
                    this.game.addLog(`<span style="color: #4CAF50;">Relic heals you for ${healed} HP after kill.</span>`);
                }
            }

            // Relic: Heal to full after killing a boss
            if (this.enemy.isBoss && this.player.hasRelic('relic_boss_heal_full')) {
                this.player.health = this.player.getMaxHealth();
                this.game.addLog(`<span style="color: #4CAF50; font-weight: bold;">Relic! Restored to full health!</span>`);
            }

            this.game.addLog(`You defeated the ${this.enemy.name}!`);

            if (this.isSeamlessEnd) {
                this.game.endGame(true);
                return;
            }

            let goldDropped = this.game.getRandomInt(this.enemy.goldDrop[0], this.enemy.goldDrop[1]);
            
            // Relic: +5 gold per monster kill
            if (this.player.hasRelic('relic_gold_per_kill') && !this.enemy.isBoss) {
                goldDropped += 5;
            }
            
            if (this.player.hasTalent('bounty')) goldDropped += Combat.BOUNTY;

            // Relic: Bosses drop 25 more gold
            if (this.player.hasRelic('relic_boss_gold_bonus') && this.enemy.isBoss) {
                goldDropped += 25;
            }

            const droppedItems = [];
            
            // Boss always drops a random relic
            if (this.enemy.isBoss) {
                const relics = Object.values(RELICS).filter(relic => !this.player.hasRelic(relic.id));
                if (relics.length > 0) droppedItems.push({ ...relics[this.game.getRandomInt(0, relics.length - 1)], type: 'relic' });
            }

            if (this.enemy.lootTable && this.enemy.lootTable.length > 0) {
                this.enemy.lootTable.forEach(entry => {
                    // Most entries are rolled on their own. A `oneOf` entry gives one of its things at most.
                    let roll = Math.random();
                    const loot = (entry.oneOf || [entry]).find(({ chance }) => (roll -= chance) < 0);
                    if (loot) {
                        let chosenItemId = null;

                        if (loot.itemTier) {
                            let tierList;
                            switch (loot.itemTier) {
                                case 'commonItem': tierList = COMMON_ITEMS; break;
                                case 'uncommonItem': tierList = UNCOMMON_ITEMS; break;
                                case 'rareItem': tierList = RARE_ITEMS; break;
                                case 'commonFood': tierList = COMMON_FOOD; break;
                                case 'uncommonFood': tierList = UNCOMMON_FOOD; break;
                                case 'rareFood': tierList = RARE_FOOD; break;
                                default: tierList = []; console.warn("Unknown itemTier:", loot.itemTier);
                            }
                            const validItems = tierList.filter(id => id);
                            if (validItems.length > 0) {
                                chosenItemId = validItems[this.game.getRandomInt(0, validItems.length - 1)];
                            } else {
                                console.warn(`Item tier list '${loot.itemTier}' is empty or contains invalid entries.`);
                            }
                        } else if (loot.itemId) {
                            chosenItemId = loot.itemId;
                        }

                        if (chosenItemId) {
                            const item = this.game.createItem(chosenItemId);
                            if (item) {
                                item.selected = true;
                                droppedItems.push(item);
                            } else {
                                console.error(`Failed to create item with ID: ${chosenItemId}`);
                            }
                        }
                    }
                });
            }
            if (this.player.hasTalent('forager')) {
                droppedItems.push({ ...this.game.createItem(COMMON_FOOD[this.game.getRandomInt(0, COMMON_FOOD.length - 1)]), selected: true });
            }

            const defeatedName = this.enemy.name;
            this.game.lastDefeatedEnemyName = defeatedName;

            if (goldDropped > 0 || droppedItems.length > 0) {
                this.game.enterLootState(goldDropped, droppedItems);
            } else {
                this.game.addLog("The enemy dropped nothing.");
                this.checkBossWinAndProceed();
            }

        } else if (ranAway) {
            this.game.proceedToNextRound();
        } else {
            this.game.addLog(`You were defeated by the ${this.enemy.name}...`);
            this.game.endGame(false);
        }
    }

    checkBossWinAndProceed() {
        const defeatedName = this.game.lastDefeatedEnemyName;
        this.game.lastDefeatedEnemyName = null;

        const isBossDefeated = defeatedName && MONSTERS[FINAL_BOSS] && defeatedName === MONSTERS[FINAL_BOSS].name;

        if (isBossDefeated) {
            this.game.endGame(true);
        } else {
            this.game.proceedToNextRound();
        }
    }

    enemyTimedStunAttack() {
        if (!this.enemy.hasTimedStun) return;
        this.player.attackTimerPaused = true;
        this.player.pendingActionDelay = this.enemy.timedStunDuration;
        this.player.isStunned = true; this.player.activeEffects.stun = {
            duration: this.enemy.timedStunDuration,
        }
        this.game.addLog(`<span style="color: #ffff99;">${this.enemy.name} hurls a massive boulder, stunning you! (Attack delayed ${this.enemy.timedStunDuration}s)</span>`);

        const playerSide = document.querySelector('.player-side');
        if (playerSide) {
            playerSide.classList.add('player-stunned-visual');
            setTimeout(() => {
                playerSide.classList.remove('player-stunned-visual');
            }, 800);
        }
        this.ui.createDamageSplat('.player-side', 'Stunned!', 'stun');
        this.ui.stage.boulderLanded(this.enemy);

        this.ui.renderInventory();
    }
}