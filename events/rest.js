// Configuration for Rest event values
const REST_FIRE_MIN_HEAL_PERCENT = 0.70; // 30%
const REST_FIRE_MAX_HEAL_PERCENT = 0.90; // 70%

const REST_SLEEP_MAX_HP_INCREASE = 3;

const REST_MEDITATE_MAX_HP_INCREASE = 1;
const REST_MEDITATE_MIN_HEAL_PERCENT = 0.25; // 15%
const REST_MEDITATE_MAX_HEAL_PERCENT = 0.50; // 30%

class Rest {
    constructor(game, ui) {
        this.game = game;
        this.ui = ui;
    }

    handle() {
        const max = this.game.player.getMaxHealth();
        const range = (from, to) => `${Math.floor(max * from)}–${Math.ceil(max * to)}`;
        this.game.state = 'rest';
        this.game.addLog("The warmth of the fire is inviting. What will you do?");
        this.ui.renderPick({
            title: 'Camp',
            text: 'The fire is warm. What will you do?',
            picture: Icons.event('campfire'),
            options: [
                {
                    name: 'Rest',
                    description: `Heal ${range(REST_FIRE_MIN_HEAL_PERCENT, REST_FIRE_MAX_HEAL_PERCENT)} health`,
                    picture: Icons.stat('health'),
                    run: () => this.recover('Rested!', 0, REST_FIRE_MIN_HEAL_PERCENT, REST_FIRE_MAX_HEAL_PERCENT)
                },
                {
                    name: 'Meditate',
                    description: `Heal ${range(REST_MEDITATE_MIN_HEAL_PERCENT, REST_MEDITATE_MAX_HEAL_PERCENT)} health and gain +${REST_MEDITATE_MAX_HP_INCREASE} max health`,
                    picture: Icons.stat('special'),
                    run: () => this.recover('Calm and focused!', REST_MEDITATE_MAX_HP_INCREASE, REST_MEDITATE_MIN_HEAL_PERCENT, REST_MEDITATE_MAX_HEAL_PERCENT)
                },
                {
                    name: 'Sleep',
                    description: `Gain +${REST_SLEEP_MAX_HP_INCREASE} max health`,
                    picture: Icons.event('rest'),
                    run: () => this.recover('Well rested!', REST_SLEEP_MAX_HP_INCREASE, 0, 0)
                }
            ],
            onPick: ({ run }) => run()
        });
    }

    /** Raises max health first, then heals a random share of it. */
    recover(title, extraMaxHealth, minHeal, maxHeal) {
        const { player } = this.game;
        const before = { health: player.health, max: player.getMaxHealth() };
        player.maxHealth += extraMaxHealth;
        if (maxHeal > 0) player.heal(Math.floor(player.getMaxHealth() * (minHeal + Math.random() * (maxHeal - minHeal))));
        if (player.hasRelic('relic_rest_bonus')) player.heal(1);

        const changes = [['Health', before.health, player.health], ['Max health', before.max, player.getMaxHealth()]].filter(([, from, to]) => from !== to);
        this.game.addLog(`${title} ${changes.map(([label, from, to]) => `${label} ${from} → ${to}`).join(', ')}`);
        this.ui.renderResult({ picture: Icons.event('campfire'), title, text: changes.length ? '' : 'You were already at full health.', changes });
    }
}
