/**
 * The drawing at the top of the shop, the alchemist and the weapon merchant (see StoreUI.js).
 * The stock lies on the counter, and trades fly between the hero and the keeper. The movements are in css/theme.css.
 */
const StoreArt = (() => {
    const { shape, flat, line, dot } = IconPen;
    const INK = SceneArt.INK;
    const FLOOR = 170, HERO_X = 84, KEEPER_X = 322, COUNTER = 124;
    const WOOD = '#8a5a35', WOOD_DARK = '#5e3d26', SKIN = '#e7b58f', BONE = '#f4ecd8';

    const sprite = (ui, item, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 48 48" overflow="visible">${ui.getItemSprite(item)}</svg>`;
    const thick = (d, colour, width) => line(d, INK, width + 5) + line(d, colour, width);

    /* ---------- Keepers: from the counter up, with the counter top at 0,0 ---------- */

    const EYES = `<g class="keeper-eyes" stroke="none"><circle cx="-10" cy="-63" r="2.600" fill="${INK}"/><circle cx="4" cy="-63" r="2.600" fill="${INK}"/></g>`;
    /** The arm on the hero's side, which waves hello and reaches out to trade. */
    const arm = (sleeve, hand = SKIN) => `<g class="keeper-arm">${thick('M-26-32Q-42-22-44-5', sleeve, 11)}${dot(-44, -4, 7, hand)}</g>`;
    const farArm = (sleeve, hand = SKIN) => thick('M27-32Q42-22 40-5', sleeve, 11) + dot(40, -4, 7, hand);

    const keepers = {
        // A cheerful grocer with a big moustache.
        shop: () => `${farArm(BONE)}
            ${shape('M-34 12Q-38-46 0-47Q38-46 34 12Z', BONE)}${shape('M-22 12V-28Q0-20 22-28V12Z', '#4f8f6b')}${line('M-22-28L-18-44M22-28L18-44', '#4f8f6b', 5)}
            <g class="keeper-head">${dot(20, -60, 5, SKIN)}${shape('M-21-62Q-22-84 0-84Q21-84 20-60Q19-40-1-40Q-20-40-21-62Z', SKIN)}
                ${shape('M-22-68Q-26-90 0-91Q26-90 23-66Q16-76 2-75Q-12-75-22-68Z', '#8a4b2a')}${EYES}
                ${dot(-4, -56, 4.5, '#dc9b76')}${shape('M-3-52Q-10-57-20-47Q-10-43-3-48Q4-43 13-47Q4-57-3-52Z', '#8a4b2a')}</g>
            ${arm(BONE)}`,

        // An old potion maker with a pointed hat, goggles and a long beard.
        alchemist: () => `${farArm('#3f7d78')}
            ${shape('M-32 12Q-36-46 0-47Q36-46 32 12Z', '#3f7d78')}${flat('M8-45Q34-42 31 11H14Z', '#2f615f')}
            <g class="keeper-head">${shape('M-19-62Q-20-80 0-80Q19-80 19-60Q18-42-1-42Q-18-42-19-62Z', SKIN)}
                ${shape('M-20-56Q-10-50-2-52Q8-50 20-58Q22-34 10-20Q0-6-6-2Q-6-14-14-24Q-22-38-20-56Z', '#e8e4da')}${line('M-6-40Q-4-28-6-18M5-40Q5-30 1-22', '#c2bdb0', 2.5)}
                ${EYES}${dot(-4, -56, 4, '#dc9b76')}
                ${shape('M-34-72Q0-62 34-74Q30-82 17-84L14-104Q12-118 26-124Q-6-128-14-104L-20-83Q-32-80-34-72Z', '#2f615f')}${shape('M-20-84Q0-77 17-85L16-92Q0-85-18-91Z', '#e8b24a')}
                ${dot(-9, -79, 6.5, '#aeeaff')}${dot(7, -79, 6.5, '#aeeaff')}</g>
            ${arm('#3f7d78')}`,

        // A travelling arms dealer with a bandana, an eyepatch and a scar.
        merchant: () => `${farArm(SKIN)}
            ${shape('M-38 12Q-42-46 0-48Q42-46 38 12Z', '#7a4a2c')}${shape('M-12-46H14L20 12H-18Z', '#c9b28a')}${line('M-34-34L30 8', INK, 9)}${line('M-34-34L30 8', '#4a2e1c', 5)}${dot(-2, -13, 5, '#e8b24a')}
            <g class="keeper-head">${shape('M-21-64Q-22-86 0-86Q21-86 21-62Q21-40-1-39Q-20-40-21-64Z', SKIN)}
                ${shape('M-20-56Q-12-50-4-51Q8-50 21-58Q24-34 0-33Q-22-34-20-56Z', '#3b2a22')}${line('M-9-45Q-3-42 4-46', '#e8a08a', 3)}
                ${EYES}${flat('M-2-70H11Q13-58 5-56Q-3-58-2-70Z', INK)}${line('M-21-72L22-66', INK, 2.5)}${dot(-6, -57, 4, '#dc9b76')}
                ${shape('M-23-68Q-24-92 0-92Q24-92 23-68Q0-78-23-68Z', '#b5432f')}${shape('M22-72Q36-74 40-62Q32-64 30-58Q26-66 22-68Z', '#b5432f')}
                <g fill="${BONE}" stroke="none"><circle cx="-10" cy="-82" r="2.200"/><circle cx="2" cy="-85" r="2.200"/><circle cx="13" cy="-80" r="2.200"/></g></g>
            ${arm(SKIN)}`
    };

    /* ---------- Places ---------- */

    const ground = (colour) => shape(`M-10 ${FLOOR - 4}Q120 ${FLOOR - 8} 230 ${FLOOR - 4}T460 ${FLOOR - 4}V200H-10Z`, colour);
    const boards = (left, right) => shape(`M${left + 6} ${COUNTER + 6}H${right - 6}V${FLOOR + 8}H${left + 6}Z`, WOOD) +
        line(Array.from({ length: 6 }, (_, i) => `M${left + 6 + (right - left - 12) * (i + 1) / 7} ${COUNTER + 10}V${FLOOR + 6}`).join(''), WOOD_DARK, 2.5) + shape(`M${left} ${COUNTER}H${right}V${COUNTER + 9}H${left}Z`, '#a9713f');
    const bottle = (x, y, colour, tall = false) => tall ? shape(`M${x - 3} ${y - 24}H${x + 3}V${y - 16}L${x + 6} ${y - 12}V${y}H${x - 6}V${y - 12}L${x - 3} ${y - 16}Z`, colour)
        : shape(`M${x - 3} ${y - 20}H${x + 3}V${y - 13}Q${x + 10} ${y - 9} ${x + 7} ${y}H${x - 7}Q${x - 10} ${y - 9} ${x - 3} ${y - 13}Z`, colour);

    const places = {
        // `back` is behind the keeper, `front` before the counter.
        shop: {
            back: () => {
                const stripes = Array.from({ length: 8 }, (_, i) => shape(`M${206 + i * 29} 2H${235 + i * 29}L${234 + i * 31 - 4} 30Q${219 + i * 31 - 4} 42 ${203 + i * 31 - 4} 30Z`, i % 2 ? BONE : '#c4483a')).join('');
                return `<path d="M0 0H450V190H0Z" fill="url(#store-sky)" stroke="none"/>
                    <g class="store-cloud" fill="#fff" opacity=".7" stroke="none"><ellipse cx="60" cy="34" rx="26" ry="8"/><ellipse cx="74" cy="27" rx="15" ry="9"/><ellipse cx="164" cy="56" rx="20" ry="6"/></g>
                    ${flat('M-10 150Q50 96 130 128Q190 100 260 132V180H-10Z', '#8fb283')}
                    ${shape('M8 150V112H58V150Z', '#d9c39a')}${shape('M0 114L33 84L66 114Z', '#a9583a')}${shape('M26 150V128H40V150Z', WOOD_DARK)}
                    ${ground('#6f8a4e')}
                    ${shape(`M206 24H214V${FLOOR + 4}H206ZM430 24H438V${FLOOR + 4}H430Z`, WOOD_DARK)}${flat('M214 28H430V126H214Z', '#5b4030')}
                    ${shape('M216 74H290V80H216ZM354 74H428V80H354Z', WOOD)}
                    ${stripes}`;
            },
            front: () => `${boards(198, 446)}<g class="store-lantern">${line('M214 34V46', INK, 3)}${shape('M206 46H222L225 66H203Z', '#ffd98a')}${shape('M205 44H223V49H205ZM203 65H225V70H203Z', WOOD_DARK)}</g>`,
            defs: SceneArt.fade('store-sky', '#8cc4de', '#d9ead0')
        },
        alchemist: {
            back: () => `<path d="M0 0H450V190H0Z" fill="#34463f" stroke="none"/>
                <path d="M20 26h34M96 44h30M170 22h34M12 84h28M128 92h30M60 118h30M190 74h26M30 60h20M240 20h30M404 24h26" stroke="#293831" stroke-width="3" fill="none"/>
                ${ground('#6a553f')}
                <ellipse cx="172" cy="120" rx="78" ry="66" fill="url(#store-brew)" stroke="none"/>
                ${shape('M222 52H296V58H222ZM350 52H440V58H350ZM222 96H284V102H222ZM364 96H440V102H364Z', WOOD)}
                ${bottle(234, 52, '#d8575f')}${bottle(254, 52, '#6fb6ff', true)}${bottle(274, 52, '#ffd65a')}${bottle(364, 52, '#8fd06a', true)}${bottle(386, 52, '#c98be8')}${bottle(406, 52, '#ff9a4a', true)}${bottle(426, 52, '#7fe0d0')}
                ${bottle(236, 96, '#8fd06a', true)}${bottle(258, 96, '#ff9a4a')}${bottle(384, 96, '#6fb6ff')}${shape('M400 96V80H412V96ZM412 96V76H424V96Z', '#a9583a')}
                ${line('M30 20H112', INK, 8)}${line('M30 20H112', WOOD, 4)}${[42, 66, 90].map((x, i) => line(`M${x} 22V32`, '#c9b28a', 2.5) + shape(`M${x} 30Q${x - 11} 42 ${x} 60Q${x + 11} 42 ${x} 30Z`, i % 2 ? '#b98a4a' : '#7fa35a')).join('')}`,
            front: () => `${boards(212, 446)}
                <g transform="translate(172 ${FLOOR + 6})">
                    <g class="scene-flame" stroke="none">${flat('M-18 0Q-22-10-12-18Q-8-12-3-14Q-2-22 4-24Q6-14 14-16Q22-8 16 0Z', '#ff8c3a')}${flat('M-9 0Q-10-7-3-10Q8-10 7 0Z', '#ffe27a')}</g>
                    ${line('M-20 0L-15-14M20 0L15-14', INK, 6)}
                    ${shape('M-28-42Q-34-10 0-9Q34-10 28-42Z', '#3f4652')}${flat('M8-40H26Q30-14 6-11Z', '#2f343e')}
                    <g class="brew-bubbles">${[[-14, 0, 5], [2, 0.8, 6.5], [14, 1.5, 4.5], [-5, 2.1, 4]].map(([x, late, r]) => `<circle class="brew-bubble" style="animation-delay:-${late}s" cx="${x}" cy="-44" r="${r}" fill="#a5e86a" stroke-width="1.800"/>`).join('')}</g>
                    <ellipse cy="-43" rx="27" ry="6" fill="#8fd94f"/>${line('M-31-42H-28M28-42H31', INK, 5)}
                    <g class="brew-puff" fill="#c9f59a" stroke="none"><circle cx="-12" cy="-58" r="11"/><circle cx="4" cy="-66" r="15"/><circle cx="17" cy="-56" r="10"/></g>
                </g>`,
            defs: '<radialGradient id="store-brew"><stop offset="0" stop-color="#a5e86a" stop-opacity=".45"/><stop offset="1" stop-color="#a5e86a" stop-opacity="0"/></radialGradient>'
        },
        merchant: {
            back: () => `<path d="M0 0H450V190H0Z" fill="url(#store-dusk)" stroke="none"/><circle cx="150" cy="104" r="22" fill="#fff0b8" stroke="none"/>
                ${flat('M-10 150L40 92L78 126L118 84L176 138L226 104L280 150V180H-10Z', '#a8705a')}${flat('M-10 156Q80 118 170 146T460 140V180H-10Z', '#7d6a48')}
                ${ground('#9a7a52')}${flat(`M-10 178Q120 168 460 180V200H-10Z`, '#866843')}
                ${line('M446 128H420', INK, 8)}
                ${shape('M214 122Q196 12 262 6H392Q452 12 436 122Z', '#e3d3b0')}${flat('M392 7Q450 14 434 121H408Q426 40 392 7Z', '#c4b08a')}
                ${shape('M246 122Q236 34 282 28H362Q404 34 398 122Z', '#4a3527')}${line('M226 60Q230 30 250 16M418 50Q412 28 402 16', '#c4b08a', 3)}
                ${shape('M208 118H442V146H208Z', '#8f4a34')}`,
            front: () => `${[230, 424].map(x => `<g transform="translate(${x} 156)">${dot(0, 0, 21, WOOD)}${dot(0, 0, 15, '#5b4030')}${line('M0-15V15M-15 0H15M-10-10L10 10M10-10L-10 10', WOOD, 4)}${dot(0, 0, 5, '#e8b24a')}</g>`).join('')}
                ${shape(`M254 ${COUNTER + 6}H262L258 ${FLOOR + 8}H248ZM382 ${COUNTER + 6}H390L396 ${FLOOR + 8}H386Z`, WOOD_DARK)}
                ${shape(`M240 ${COUNTER}H404L400 ${COUNTER + 26}Q380 ${COUNTER + 34} 361 ${COUNTER + 26}Q342 ${COUNTER + 34} 322 ${COUNTER + 26}Q302 ${COUNTER + 34} 283 ${COUNTER + 26}Q264 ${COUNTER + 34} 244 ${COUNTER + 26}Z`, '#b5432f')}
                ${line(`M242 ${COUNTER + 9}H402`, '#e8b24a', 3)}`,
            defs: SceneArt.fade('store-dusk', '#e08a5a', '#ffd9a0')
        }
    };

    /** Where each thing for sale stands, as { x, y, size }: on the counter, or on a shelf beside the keeper. */
    const spots = (stock, place) => {
        const [left, right] = place === 'merchant' ? [258, 386] : place === 'alchemist' ? [228, 430] : [214, 430];
        const count = stock.filter(({ shelf }) => !shelf).length;
        const gap = Math.min(46, (right - left) / Math.max(1, count - 1));
        // A crowded counter has smaller things on it.
        const size = Math.min(place === 'merchant' ? 38 : 27, Math.max(17, gap * 1.25));
        let counter = 0;
        const next = { left: 239, right: 374 };
        return stock.map(({ shelf }) => shelf ? { x: (next[shelf] += 35) - 35, y: 75, size: 31 }
            : { x: (left + right) / 2 + (counter++ - (count - 1) / 2) * gap, y: COUNTER + 4, size });
    };

    const draw = (ui, place, stock) => {
        const { back, front, defs } = places[place];
        const goods = spots(stock, place).map(({ x, y, size }, i) => ({
            onShelf: Boolean(stock[i].shelf),
            art: `<g class="store-good" data-good="${i}">${sprite(ui, stock[i].item, x - size / 2, y - size, size)}</g>`
        }));
        const drawGoods = (onShelf) => `<g class="store-goods">${goods.filter(good => good.onShelf === onShelf).map(({ art }) => art).join('')}</g>`;
        return SceneArt.frame(`store-view at-${place}`, defs, `
            ${back()}
            ${drawGoods(true)}
            <g transform="translate(${KEEPER_X} ${COUNTER})"><g class="store-keeper">${keepers[place]()}</g></g>
            ${front()}
            ${drawGoods(false)}
            <g transform="translate(${HERO_X} ${FLOOR + 8})"><g class="store-hero"></g></g>
            <g class="store-speech" transform="translate(0 -13)"></g>
            <g class="store-trades"></g>`);
    };

    /** Keeps the hero's gear and the goods on the counter up to date. */
    const show = (scene, ui, stock) => {
        const hero = scene.querySelector('.store-hero');
        const key = HeroArt.keyOf(ui.game.player);
        if (hero.dataset.key !== key) {
            hero.dataset.key = key;
            hero.innerHTML = SceneArt.hero(ui.game.player, []);
        }
        stock.forEach(({ sold }, i) => scene.querySelector(`[data-good="${i}"]`).classList.toggle('is-gone', Boolean(sold)));
    };

    /** Lets the keeper say something short, up to about 14 letters. */
    const say = (scene, words) => {
        const width = words.length * 7.6 + 20, right = KEEPER_X - 40;
        scene.querySelector('.store-speech').innerHTML = `<g class="speech-bubble">
            ${shape(`M${right - width + 9} 48H${right - 9}Q${right} 48 ${right} 57V60L${right + 13} 66L${right} 69Q${right} 76 ${right - 9} 76H${right - width + 9}Q${right - width} 76 ${right - width} 67V57Q${right - width} 48 ${right - width + 9} 48Z`, BONE)}
            <text x="${right - width / 2}" y="67.500" text-anchor="middle" fill="${INK}" stroke="none">${words}</text></g>`;
    };

    const restart = (element, name) => {
        element.classList.remove(name);
        element.getBoundingClientRect();
        element.classList.add(name);
    };

    /**
     * Acts out a trade: `item` goes one way and gold the other. `good` is its place in the `stock` when the hero
     * buys, and is left out when the hero sells. Trades can overlap when the player is quick.
     */
    const trade = (scene, ui, { item, isPaid, good, place, stock, words }) => {
        const isBuying = good !== undefined;
        const hero = [HERO_X + 26, 116], keeper = [KEEPER_X - 44, 112];
        const fly = (art, from, to, late, name = '') => `<g transform="translate(${from[0]} ${from[1]})"><g class="store-flight ${name}" style="--dx:${to[0] - from[0]}px;--dy:${to[1] - from[1]}px;--late:${late}s">${art}</g></g>`;
        const coins = isPaid ? [0, 0.1, 0.2].map(late => fly('<circle r="6.500" fill="#e8b24a"/><circle r="3.500" fill="#f7d27a" stroke="#b97f22" stroke-width="1.200"/>', isBuying ? hero : keeper, isBuying ? keeper : hero, (isBuying ? 0 : 0.35) + late)).join('') : '';
        const from = isBuying && spots(stock, place)[good];
        const ware = fly(sprite(ui, item, -16, -16, 32), isBuying ? [from.x, from.y - 16] : hero, isBuying ? hero : keeper, isBuying && isPaid ? 0.35 : 0, 'is-ware');

        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.innerHTML = coins + ware;
        scene.querySelector('.store-trades').append(group);
        setTimeout(() => group.remove(), 1600);
        restart(scene, 'is-trading');
        say(scene, words);
    };

    return { draw, show, say, trade };
})();
