/**
 * The random map of one area: places joined by paths, from the first step to the boss.
 * It only knows the layout and where the hero has been. MapUI draws it.
 *
 * A place is { step, lane, type, monsterId, next, from }, where `type` is a key of EVENTS_DATA or 'boss'.
 */
class AreaMap {
    static STEPS = 9;   // Before the boss.
    static LANES = 4;
    static ROUTES = 8;  // More routes make more forks.
    static LAST_STOPS = ['rest', 'rest', 'shop', 'alchemist', 'weapon_station', 'armour_station'];

    /** `stepsTaken` starts the hero part of the way along, on a random route. */
    constructor(areaId, stepsTaken = 0) {
        const area = AREA_CONFIG.map(tier => tier.areas[areaId]).find(Boolean);
        this.areaId = areaId;
        this.route = [];
        do { this.build(area); } while (!this.isFair());

        const lastStep = this.places.filter(place => place.step === AreaMap.STEPS - 1);
        this.boss = { step: AreaMap.STEPS, lane: 0, type: 'boss', monsterId: area.finalBoss || area.miniBoss, next: [], from: lastStep };
        lastStep.forEach(place => place.next.push(this.boss));
        this.places.push(this.boss);

        while (this.route.length < stepsTaken) this.moveTo(AreaMap.random(this.choices));
    }

    static random(list) { return list[Math.floor(Math.random() * list.length)]; }

    /* ---------- The hero's journey ---------- */

    get here() { return this.route[this.route.length - 1] || null; }
    get choices() { return this.here ? this.here.next : this.places.filter(place => place.step === 0); }

    moveTo(place) {
        if (!this.choices.includes(place)) return false;
        this.route.push(place);
        return true;
    }

    /** Every place the hero can still get to. */
    get reachable() {
        const found = new Set(this.choices);
        this.choices.forEach(place => this.after(place, found));
        return found;
    }

    /** Adds every place that comes after this one. */
    after(place, found = new Set()) {
        place.next.forEach(next => {
            if (found.has(next)) return;
            found.add(next);
            this.after(next, found);
        });
        return found;
    }

    /* ---------- Making the map ---------- */

    build(area) {
        this.steps = this.drawRoutes();
        this.places = this.steps.flat();
        if (!this.placeRelics()) return;
        this.places.forEach(place => { place.type ??= this.pickType(place); });
        this.pickMonsters(area);
        this.fights = this.countFights();
    }

    /** Walks several routes along the lanes. Where they share a place, they join. Paths never cross. */
    drawRoutes() {
        const { STEPS, LANES, ROUTES } = AreaMap;
        const steps = Array.from({ length: STEPS }, () => ({}));
        const placeAt = (step, lane) => steps[step][lane] ??= {
            step, lane, next: [], from: [],
            wobble: { along: Math.random() * 2 - 1, across: Math.random() * 2 - 1 } // So the map looks hand drawn.
        };
        const starts = Array.from({ length: LANES }, (_, lane) => lane).sort(() => Math.random() - 0.5);

        for (let route = 0; route < ROUTES; route++) {
            let place = placeAt(0, starts[route % 3]);
            for (let step = 1; step < STEPS; step++) {
                const lanes = [-1, 0, 1].map(move => place.lane + move).filter(lane => {
                    const crosses = lane !== place.lane && steps[step - 1][lane]?.next.some(other => other.lane === place.lane);
                    return lane >= 0 && lane < LANES && !crosses;
                });
                const next = placeAt(step, AreaMap.random(lanes));
                if (!place.next.includes(next)) { place.next.push(next); next.from.push(place); }
                place = next;
            }
        }
        return steps.map(step => Object.values(step));
    }

    /** The other places you could have picked instead of this one. */
    rivalsOf(place) { return place.from.flatMap(before => before.next).filter(other => other !== place); }

    /** Two relic rooms that no single route can reach, each guarded by fights. */
    placeRelics() {
        const spots = this.places.filter(place => place.step >= 3 && place.step <= 6).sort(() => Math.random() - 0.5);
        const [first] = spots;
        const second = spots.find(spot => spot !== first && !this.after(first).has(spot) && !this.after(spot).has(first) && !this.rivalsOf(first).includes(spot));
        if (!second) return false;
        const rooms = [first, second];
        rooms.forEach(room => {
            room.type = 'relic_room';
            room.from.forEach(guard => { guard.type = 'monster'; guard.isGuard = true; });
        });
        return rooms.every(room => room.type === 'relic_room');
    }

    pickType(place) {
        if (place.step === 0) return 'monster';
        const taken = [...this.rivalsOf(place), ...place.from].map(other => other.type).filter(type => type !== 'monster');
        if (place.step === AreaMap.STEPS - 1) return AreaMap.random(AreaMap.LAST_STOPS.filter(type => !taken.includes(type)));

        const allowed = Object.keys(EVENTS_DATA).filter(type => EVENTS_DATA[type].weight && type !== 'relic_room' &&
            !taken.includes(type) && (type !== 'rest' || place.step > 1));
        let roll = Math.random() * allowed.reduce((sum, type) => sum + EVENTS_DATA[type].weight, 0);
        return allowed.find(type => (roll -= EVENTS_DATA[type].weight) < 0) || 'monster';
    }

    pickMonsters(area) {
        const known = area.monsters.filter(id => MONSTERS[id]);
        const easy = known.filter(id => MONSTERS[id].difficulty === 'easy');
        const harder = known.filter(id => MONSTERS[id].difficulty !== 'easy');
        this.places.filter(place => place.type === 'monster').forEach(place => {
            const rivals = this.rivalsOf(place).map(other => other.monsterId);
            const rivalIsEasy = rivals.some(id => easy.includes(id)), rivalIsHarder = rivals.some(id => harder.includes(id));
            const isEasy = place.step === 0 || (!place.isGuard && (rivalIsHarder || (!rivalIsEasy && Math.random() < 0.5)));
            place.monsterId = AreaMap.random(isEasy ? easy : harder);
        });
    }

    /** Fewest and most fights on any route to the boss, and the fewest on a route with a relic. */
    countFights() {
        const tally = (places, links, few, most) => places.forEach(place => {
            const fight = place.type === 'monster' ? 1 : 0;
            place[few] = fight + (place[links].length ? Math.min(...place[links].map(other => other[few])) : 0);
            place[most] = fight + (place[links].length ? Math.max(...place[links].map(other => other[most])) : 0);
        });
        tally(this.places, 'from', 'fewestSoFar', 'mostSoFar');
        tally([...this.places].reverse(), 'next', 'fewestLeft', 'mostLeft');
        const relicRooms = this.places.filter(place => place.type === 'relic_room');
        return {
            fewest: Math.min(...this.steps[0].map(place => place.fewestLeft)),
            most: Math.max(...this.steps[0].map(place => place.mostLeft)),
            withRelic: Math.min(...relicRooms.map(place => place.fewestSoFar + place.fewestLeft))
        };
    }

    /** Maps that break any of these rules are thrown away and made again. */
    isFair() {
        if (!this.fights) return false;
        const { fewest, most, withRelic } = this.fights;
        const count = (type) => this.places.filter(place => place.type === type).length;
        const early = this.places.filter(place => place.step < AreaMap.STEPS - 1);
        const isRealChoice = (place) => new Set(place.next.map(next => next.monsterId || next.type)).size === place.next.length;

        return this.steps.every(step => step.length >= 3) &&
            early.filter(place => place.next.length > 1).length >= early.length / 2 &&
            this.places.every(isRealChoice) &&
            count('shop') >= 1 && count('shop') <= 3 && count('rest') <= 5 && count('forge') <= 1 &&
            this.steps[AreaMap.STEPS - 1].some(place => place.type === 'rest') &&
            fewest >= 2 && most >= fewest + 3 && most <= 7 && withRelic > fewest;
    }
}
