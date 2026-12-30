// Configuration for Shrine event values
const SHRINE_ATTACK_INCREASE = 1;
const SHRINE_DEFENSE_INCREASE = 1;
const SHRINE_SPEED_REDUCTION = 0.2;

// Configuration for Shrine costs based on round
const SHRINE_COSTS_R1_5   = { hp: 5,  maxHp: 1, gold: 5  };
const SHRINE_COSTS_R6_10  = { hp: 8,  maxHp: 2, gold: 8  };
const SHRINE_COSTS_R11_15 = { hp: 11, maxHp: 3, gold: 11 };
const SHRINE_COSTS_R16_20 = { hp: 14, maxHp: 4, gold: 14 };
const SHRINE_COSTS_R21_25 = { hp: 17, maxHp: 5, gold: 17 };
const SHRINE_COSTS_R26_30 = { hp: 20, maxHp: 6, gold: 20 };

class Shrine {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const { player } = this.game;
        const costs = this.getShrineCosts(this.game.currentRound);
        const trade = (cost, gain) => `<span class="cost">−${cost}</span> for <b>${gain}</b>`;
        this.game.state = 'shrine';
        this.game.addLog("An ancient shrine pulses with power.");
        this.ui.renderPick({
            title: 'Ancient Shrine',
            text: 'The stone hums. What will you offer?',
            picture: Icons.event('ancient_shrine'),
            canLeave: true,
            options: [
                {
                    name: 'Offer health',
                    description: trade(`${costs.hp} health`, `+${SHRINE_ATTACK_INCREASE} attack`),
                    picture: Icons.stat('attack'),
                    blocked: player.health <= costs.hp && 'Not enough health',
                    run: () => {
                        player.takeRawDamage(costs.hp);
                        player.baseAttack += SHRINE_ATTACK_INCREASE;
                        player.shrineAttackIncrease += SHRINE_ATTACK_INCREASE;
                    }
                },
                {
                    name: 'Offer vitality',
                    description: trade(`${costs.maxHp} max health`, `+${SHRINE_DEFENSE_INCREASE} defense`),
                    picture: Icons.stat('defense'),
                    blocked: player.maxHealth <= costs.maxHp && 'Not enough max health',
                    run: () => {
                        player.maxHealth -= costs.maxHp;
                        player.health = Math.min(player.health, player.getMaxHealth());
                        player.baseDefense += SHRINE_DEFENSE_INCREASE;
                        player.shrineDefenseIncrease += SHRINE_DEFENSE_INCREASE;
                    }
                },
                {
                    name: 'Offer gold',
                    description: trade(`${costs.gold} gold`, `${SHRINE_SPEED_REDUCTION.toFixed(1)}s faster attacks`),
                    picture: Icons.stat('speed'),
                    blocked: player.gold < costs.gold && 'Not enough gold',
                    run: () => {
                        player.spendGold(costs.gold);
                        player.shrineSpeedReduction += SHRINE_SPEED_REDUCTION;
                    }
                }
            ],
            onPick: ({ run }) => this.accept(run)
        });
    }

    accept(run) {
        const { player } = this.game;
        const stats = () => [
            ['Attack', player.getAttack()],
            ['Defense', player.getDefense()],
            ['Speed', `${player.getAttackSpeed().toFixed(1)}s`],
            ['Max health', player.getMaxHealth(), true],
            ['Health', player.health, true],
            ['Gold', player.gold, true]
        ];
        const before = stats();
        run();
        const changes = stats().map(([label, value, isCost], index) => [label, before[index][1], value, isCost]).filter(([, from, to]) => from !== to);
        this.game.addLog(`The shrine accepts your offering. ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        this.ui.renderResult({ picture: Icons.event('ancient_shrine'), title: 'The shrine accepts', changes });
    }

    // Helper to get costs based on round
    getShrineCosts(round) {
        if (round <= 5) {
            return SHRINE_COSTS_R1_5;
        } else if (round <= 10) {
            return SHRINE_COSTS_R6_10;
        } else if (round <= 15) {
            return SHRINE_COSTS_R11_15;
        } else if (round <= 20) {
            return SHRINE_COSTS_R16_20;
        } else if (round <= 25) {
            return SHRINE_COSTS_R21_25;
        } else { // 26-30
            return SHRINE_COSTS_R26_30;
        }
    }
}
