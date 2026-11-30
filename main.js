/* NUFORM storefront — static prototype. Hash-routed, bag in localStorage. */

// ============ EDIT ME ============
// PLACEHOLDER prices. Replace with the real ones.
const PRICES = { box: 24, bottle: 48, pourer: 14 };
const CURRENCY = '$';
// Subscribe & save: this much off, delivered every so many weeks (the user chose 15%).
const SUB = { off: .15, every: [2, 4, 6, 8], def: 4 };
// How many teaspoons of sugar one 10 mL dose is as sweet as. Not known yet: while this is null, every "how sweet" line stays hidden.
const SWEET_TSP = null;
const FLAVORS = [
  { id: 'vanilla', no: '01', name: 'Vanilla',
    notes: 'Warm, rounded, aromatic bean richness without cloying sweetness.' },
  { id: 'coconut', no: '02', name: 'Coconut',
    notes: 'Crisp, creamy, subtly toasted. Tailored for iced espresso.',
    ingredients: 'Filtered water, organic monk fruit extract, natural coconut extract, citric acid.' },
  { id: 'pistachio', no: '03', name: 'Pistachio',
    notes: 'Delicate roasted nuttiness with a velvety finish.' },
  { id: 'caramel', no: '04', name: 'Caramel',
    notes: 'Deep, silky caramelised amber richness that cuts cleanly through dark roast.' },
];
// Which photographs each product shows, first one is the card image. Files live in assets/p/.
const SHOTS = {
  'vanilla':          ['pack', 'studio', 'pour', 'cafe', 'flat'],
  'coconut':          ['pack', 'studio', 'stone', 'pour', 'cafe', 'flat', 'snow'],
  'pistachio':        ['pack', 'studio', 'cafe', 'flat'],
  'caramel':          ['pack', 'lacquer', '/assets/caramel.webp', '/assets/caramel-34.webp'],
  'vanilla-bottle':   ['pack', 'studio', 'stone', 'pour', 'cafe', 'bar', 'row'],
  'coconut-bottle':   ['pack', 'studio', 'stone', 'pour', 'cafe', 'bar'],
  'pistachio-bottle': ['pack', 'studio', 'stone', 'pour', 'bar', 'cove'],
  'caramel-bottle':   ['pack', 'studio', 'stone', 'pour', 'cafe', 'bar'],
};
const FORMATS = {
  box:    { label: 'Sachets', sub: '20 Packets • 10 mL', size: '20 × 10 mL', suffix: '',
            desc: 'One 10 mL sachet sweetens a single coffee or matcha. Twenty sachets in every box.',
            use: ['Tear at the notch. No scissors.', 'Pour directly into hot or iced coffee or matcha.', 'Stir. One sachet, 10 mL, dissolved.'] },
  bottle: { label: 'Bottles', sub: '750 mL • 75 Doses', size: '750 mL', suffix: ' 750 mL',
            desc: 'The countertop bottle. 750 mL, seventy-five 10 mL doses. A reusable speed pourer comes free with every bottle.',
            use: ['Measure one 10 mL dose.', 'Add to hot or iced coffee, matcha or tea.', 'Stir.'] },
};
const PRODUCTS = Object.keys(FORMATS).flatMap(format => FLAVORS.map(f => {
  const id = format === 'box' ? f.id : `${f.id}-bottle`;
  const F = FORMATS[format];
  const gallery = SHOTS[id].map(s => [
    s[0] === '/' ? s.slice(1) : `assets/p/${f.id}-${format}-${s}.webp`,
    `NUFORM No. ${f.no} ${f.name} ${format === 'box' ? 'carton' : 'bottle'}`]);
  return { ...f, id, format, available: true, price: PRICES[format], sub: F.sub, size: F.size, use: F.use,
    notes: `${f.notes} ${F.desc}`, title: `No. ${f.no} ${f.name}${F.suffix}`,
    image: gallery[0][0], gallery, anim: id === 'coconut' };
}));
// The reusable speed pourer. An accessory for the 750 mL bottle, not a flavour.
// Its claims are the ones printed on its box; its sizes are from the pour spout spec sheet.
const POURER_SHOTS = [
  ['pack', 'The NUFORM reusable speed pourer beside its box'],
  ['bar', 'The speed pourer fitted to a NUFORM Vanilla bottle on a coffee bar'],
  ['neck', 'The speed pourer seated in the neck of a NUFORM Vanilla bottle'],
  ['still', 'The stainless steel speed pourer on travertine'],
  ['dims', 'The speed pourer and its box with their sizes'],
];
const POURER_FEATS = [
  ['Self-closing weighted flap', 'Keeps contents clean and hygienic.'],
  ['Syrup-grade flow', 'Wider bore for a smooth, consistent pour.'],
  ['Reusable and durable', 'Food-grade stainless steel and silicone. Wash and reuse.'],
];
PRODUCTS.push({
  id: 'pourer', format: 'pourer', no: '', name: 'Speed Pourer', title: 'The Reusable Speed Pourer',
  available: true, price: PRICES.pourer, sub: 'Stainless Steel • Fits 750 mL', size: '105 mm',
  notes: 'A stainless steel spout for the 750 mL bottle. The weighted flap closes itself between pours, and the wider bore is cut for syrup.',
  use: ['Unscrew the cap.', 'Press the pourer into the neck until the seal sits tight.', 'Tip to pour. The flap closes again when the bottle is upright.'],
  gallery: POURER_SHOTS.map(([k, alt]) => [`assets/p/pourer-${k}.webp`, alt]),
  image: 'assets/p/pourer-pack.webp', anim: false,
});
// =================================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => CURRENCY + n.toFixed(2);
const byId = id => PRODUCTS.find(p => p.id === id);
const doses = p => ({ box: 20, bottle: 75 })[p.format] || 0;
const subPrice = p => Math.round(p.price * (1 - SUB.off) * 100) / 100;
const perCup = (p, price = p.price) => `${money(price / doses(p))} a cup`;
const sweetLine = () => SWEET_TSP ? `One 10 mL dose is about as sweet as ${SWEET_TSP === 1 ? 'one teaspoon' : SWEET_TSP + ' teaspoons'} of sugar.` : '';
let plan = { mode: 'once', every: SUB.def };      // what the product page's Add to Bag will add
const title = p => p.title;
// src + srcset: a 760px copy for cards and phones, the full file for large slots
const pic = (src, sizes) => {
  const full = /wide|niche|ledge|trio/.test(src) ? 2200 : 1500;
  return `src="${src}" srcset="assets/s/${src.split('/').pop()} 760w, ${src} ${full}w" sizes="${sizes}"`;
};
const CARD_SIZES = '(max-width: 960px) 50vw, 25vw';
const WIDE_SIZES = '(max-width: 960px) 100vw, 50vw';

const wish = {
  ids: (() => { try { return JSON.parse(localStorage.getItem('nuform-wish')) || []; } catch { return []; } })(),
  has(id) { return this.ids.includes(id); },
  toggle(id) {
    this.ids = this.has(id) ? this.ids.filter(x => x !== id) : [...this.ids, id];
    localStorage.setItem('nuform-wish', JSON.stringify(this.ids));
    renderWish();
  },
};
const HEART = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.500 1.700c0 6.100-8.500 11.200-8.500 11.200z"/></svg>';
const heart = p => `<button class="heart" type="button" data-wish="${p.id}" aria-pressed="${wish.has(p.id)}" aria-label="Save ${title(p)} to wishlist">${HEART}</button>`;
function renderWish() {
  $$('[data-wish-count]').forEach(el => { el.textContent = wish.ids.length; el.toggleAttribute('data-zero', !wish.ids.length); });
  $$('[data-wish]').forEach(b => b.setAttribute('aria-pressed', wish.has(b.dataset.wish)));
  if (location.hash.startsWith('#/wishlist')) route(false);
}

const EXTRACT = {
  vanilla: 'Madagascar vanilla extract', coconut: 'organic coconut extract',
  pistachio: 'roasted pistachio extract', caramel: 'natural caramel flavour',
};
// each flavour's colour world, used behind its artwork
const TINT = { vanilla: '#EDE4D3', coconut: '#EEECE7', pistachio: '#E1E8CB', caramel: '#F2DCC1', pourer: '#E8E4DD' };
const RITUAL = [
  [0, 'Open', 'Slide the drawer up. Twenty sachets inside.'],
  [9, 'Take', 'One sachet. One coffee. 10 mL, measured for you.'],
  [17, 'Tear', 'Tear at the notch. No scissors, no pump, no sticky bottle.'],
  [21, 'Pour', 'Straight into hot or iced coffee or matcha. Stir.'],
];
// big type whose lines slide up one after another when they enter the screen
const rvLines = (...t) => t.map((l, i) => `<span class="rvl"><span style="--i:${i}">${l}</span></span>`).join('');
// Flavour finder. Coconut and Caramel pairings come from their tasting notes; Vanilla and Pistachio are suggestions.
const QUIZ = {
  cup: ["What's in", 'the cup?', [['Iced espresso', 'coconut'], ['Dark roast', 'caramel'], ['Latte or flat white', 'vanilla'], ['Matcha', 'pistachio']]],
  pace: ['How do you', 'take it?', [['One cup a day', 'box'], ['Several a day', 'bottle'], ['Out of the house', 'box'], ['For the whole household', 'bottle']]],
};
let quiz = {};
// full-width page banner: a photo or a silent looping video with the page title set over it
const banner = ({ title, sub = '', crumb = '', src, video, poster, pos = '50% 50%', mpos = '', side = 'left', alt = '' }) => `
  <section class="banner ${side}">
    ${video
      ? `<video class="banner-media" src="${video}" poster="${poster}" muted loop playsinline ${REVEAL ? 'autoplay' : ''} style="--pos:${pos};--mpos:${mpos || pos}"></video>`
      : `<img class="banner-media" ${pic(src, '100vw')} alt="${alt}" style="--pos:${pos};--mpos:${mpos || pos}" fetchpriority="high">`}
    <div class="banner-copy">
      ${crumb ? `<p class="banner-crumb">${crumb}</p>` : ''}
      <h1 class="display" data-rv>${rvLines(...title)}</h1>
      ${sub ? `<p class="banner-sub">${sub}</p>` : ''}
    </div>
  </section>`;
const FILM_V = { 'vanilla-glide': 8, 'coconut-glide': 8, 'pistachio-glide': 8, 'caramel-glide': 8 };   // a film whose file was replaced gets its own number here (the rest are on 4)
const FILM = (f, kind) => ({ video: `assets/video/${f}-${kind}.mp4?v=${FILM_V[`${f}-${kind}`] || 4}`, poster: `assets/video/${f}-${kind}.jpg${FILM_V[`${f}-${kind}`] ? '?v=' + FILM_V[`${f}-${kind}`] : ''}` });
const FILM_NAMES = {
  'vanilla-pour': 'No. 01, poured', 'vanilla-glide': 'No. 01, spiral',
  'coconut-pour': 'No. 02, poured', 'coconut-glide': 'No. 02, gutters',
  'pistachio-pour': 'No. 03, poured', 'pistachio-glide': 'No. 03, staircase',
  'caramel-pour': 'No. 04, poured', 'caramel-glide': 'No. 04, rail',
};
const HERO = FLAVORS.map(f => ({ id: f.id, ...FILM(f.id, 'pour') }));
// a phone or any upright screen: the wide films do not fit it, the tall ones do (the carton and the two things beside it,
// large, with the studio carried on above and below; see build_tall.py)
const heroTall = () => matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches;
const TALL = { w: 1080, h: 2340, y1: 1900 };   // the tall frame, and the row where the film proper ends inside it
const FLAVOUR_LINE = {
  vanilla: 'Madagascar vanilla extract. Warm, rounded, aromatic.',
  coconut: 'Organic coconut extract. Crisp, creamy, subtly toasted.',
  pistachio: 'Roasted pistachio extract. Delicate nuttiness, velvety finish.',
  caramel: 'Natural caramel flavour. Deep, silky, caramelised.',
};
// where the carton sits across each pour film, so the hero can put it dead centre under the wordmark
const CARTON_X = { vanilla: .479, coconut: .486, pistachio: .402, caramel: .505 };
// glide films: where the falling thread of syrup is at the first and last frame (the camera drifts),
// the syrup's colour, and the colour of the set's floor for the section the thread falls into.
// The films are now steadied (steady_glide.py): the camera's glide is taken out in the file, so the thread stays at one
// place (x0 = x1) and the page no longer has to chase it. mz is how far in the film is shown on a phone.
// arrive: this film is not a loop but an arrival, shot with a locked camera (gen_glide_locked.sh): the syrup runs along
// the bare rail and drops off its end. It plays once; `arrive` is the second its thread leaves the bottom of the picture,
// which is when the cup film below is started (that film opens with no thread and lets one fall into the glass).
// cut: the share of the film's height that is shown. Below it the stream lands on the set's floor in a puddle; the user
// asked for that to go so the stream "just falls into the cup" (measured per film: glide_ruler.py)
const POUR = {
  vanilla:   { x0: 0.8122, x1: 0.8122, arrive: 2.9, xi: 0.6957, hz: 0.6704, mz: 1.6945, mX: .72, mk: 1.67, join: '#F8F4FA', cut: 0.889, top: '#F0DFCB', left: ['#F1DDC5', '#F3E7D7'], right: ['#DDBFA3', '#E6D1BC'] },
  coconut:   { x0: 0.5379, x1: 0.5379, arrive: 3.5, xi: 0.6252, hz: 0.6391, mz: 1.5276, mX: .35, mk: 1.50, join: '#EAEBF5', cut: 0.803, top: '#B3D8EB', left: ['#BBDAEE', '#C5E0F1'], right: ['#90BCD5', '#A5C8DE'] },
  pistachio: { x0: 0.8903, x1: 0.8903, arrive: 4.5, xi: 0.7527, hz: 0.7191, mz: 1.5119, mX: .87, mk: 1.52, join: '#E4E4C4', cut: 1.0, top: '#D6DBB4', left: ['#D8DEBA', '#E0E5C5'], right: ['#B2B98A', '#C0C99D'] },
  caramel:   { x0: 0.8806, x1: 0.8806, arrive: 4.0, xi: 0.7835, hz: 0.7447, mz: 1.4335, mX: .88, mk: 1.43, join: '#EBE7BA', cut: 1.0, top: '#D0774F', left: ['#CA6E49', '#E48356'], right: ['#A4502E', '#B95D38'] },
};
// flavours whose "into the cup" photograph also has a looping film, assets/video/<flavour>-cup.mp4
const CUP = { vanilla: 0.6816, coconut: 0.6137, pistachio: 0.7411, caramel: 0.7741 };   // flavour: where the thread is across that film (the film is framed a touch differently from the photograph)
const CUP_AR = 1600 / 638;      // the cup films' shape
const pourPhone = () => matchMedia('(max-width: 760px)').matches;
const pourDrift = P => Math.abs(P.x1 - P.x0) * 1.25 + .03;      // how much wider than the frame the film is shown
const pourX = P => { const d = pourDrift(P); return ((Math.max(P.x0, P.x1) * (1 + d) - d) + Math.min(P.x0, P.x1) * (1 + d)) / 2; };
// the colour of the ingredient itself, for the flavour dots on the product page
const SWATCH = { vanilla: '#D8BC86', coconut: '#F6F3EC', pistachio: '#A8BE58', caramel: '#C6762D' };
let sort = 'featured';
// serving suggestions, one per flavour
const DRINKS = [
  { f: 'vanilla', name: 'Vanilla Flat White', img: 'assets/p/vanilla-box-flat.webp',
    need: ['Double espresso', '120 mL steamed milk', 'One sachet of No. 01 Vanilla'],
    steps: ['Pull a double espresso into a warm cup.', 'Tear the sachet and stir it into the espresso.', 'Pour the steamed milk over the top.'] },
  { f: 'coconut', name: 'Iced Coconut Espresso', img: 'assets/p/coconut-box-pour.webp',
    need: ['Double espresso', 'A glass of ice', '150 mL cold milk', 'One sachet of No. 02 Coconut'],
    steps: ['Fill a glass with ice and pour in the milk.', 'Pour the espresso over the top.', 'Tear the sachet, pour and stir.'] },
  { f: 'pistachio', name: 'Pistachio Matcha Latte', img: 'assets/p/pistachio-box-flat.webp',
    need: ['2 g matcha', '60 mL hot water, not boiling', '150 mL warm milk', 'One sachet of No. 03 Pistachio'],
    steps: ['Whisk the matcha with the hot water until smooth.', 'Tear the sachet and stir it in.', 'Top with the warm milk.'] },
  { f: 'caramel', name: 'Caramel Cold Brew', img: 'assets/p/caramel-bottle-pour.webp',
    need: ['200 mL cold brew', 'A glass of ice', 'One 10 mL dose of No. 04 Caramel'],
    steps: ['Fill a glass with ice and pour in the cold brew.', 'Add one 10 mL dose of Caramel.', 'Stir. Finish with a splash of milk if you like.'] },
];
// the scroll-driven ritual uses lighter WebP copies of the frames; the hover animation keeps the PNGs
const RITUAL_SRC = n => `assets/open/${String(n).padStart(2, '0')}.webp?v=2`;
const flavourOf = p => p.id.replace('-bottle', '');
const ingredientsOf = p => `Filtered water, organic monk fruit extract, ${EXTRACT[flavourOf(p)]}, citric acid.`;
const SPECS = [
  ['Sweetener', 'Monk Fruit', 'Derived entirely from organic, sun-ripened monk fruit (Siraitia grosvenorii). Only the highest grade extract, for clean, intense sweetness with zero glycemic impact.'],
  ['Base', 'Filtered Water', 'Triple-filtered water. No thickeners, no gums and no artificial stabilizers. A clean pour that dissolves instantly in any liquid.'],
  ['Extract', 'Natural Flavors', 'Origin-specific botanical extracts: Madagascar vanilla, organic coconut, roasted pistachio and caramel. Never artificial, never synthetic.'],
  ['pH Balance', 'Citric Acid', 'A microscopic touch of natural citric acid keeps the zero-calorie formula fresh and shelf-stable without artificial preservatives.'],
];
const specRow = () => `
  <section class="specs">
    ${SPECS.map(([k, v, body], i) => `
      <article class="spec"><b>0${i + 1}</b><h3><small>${k}</small>${v}</h3><p>${body}</p></article>`).join('')}
  </section>`;
// sticky section bar with arrow links, the page's running headline
// 3D: the user's own packaging model (site/3d), one live engine that can show any of the eight products.
// Each flavour turns on the colour of its film set.
const SET = { vanilla: '#E3D0C0', coconut: '#B6D2E6', pistachio: '#BFC891', caramel: '#C16D44', pourer: '#D6D2CB' };
const setCol = (kind, fl) => kind === 'pourer' ? SET.pourer : SET[fl];
const KIND = { box: 'carton', bottle: 'bottle', pourer: 'pourer' };
const VIEWS = {
  carton: [['closed', 'Closed'], ['open', 'Drawer open'], ['exploded', 'Pulled apart']],
  bottle: [['front', 'Front label'], ['back', 'Back label']],
  pourer: [['set', 'Pourer + box'], ['back', 'Box back'], ['fitted', 'On the bottle']],
};
const viewButtons = kind => VIEWS[kind].map(([k, l], i) => `<button type="button" data-v3d-view="${k}" aria-pressed="${!i}">${l}</button>`).join('');
const viewer3d = ({ fl, kind, picker = false }) => {
  const F = FLAVORS.find(x => x.id === fl), what = k => k === 'carton' ? '20-sachet carton' : '750 mL bottle';
  return `
  <section class="v3d ${picker ? 'v3d-pick' : ''}" data-v3d data-p="${kind}" data-f="${fl}" style="--set:${setCol(kind, fl)}">
    <div class="v3d-frame" data-v3d-frame><p class="v3d-load" data-v3d-load>Building the model</p></div>
    <div class="v3d-top">
      ${picker
        ? `<h2 class="display" data-rv>${rvLines('Pick one.', 'Turn it.')}</h2><p>Every carton and bottle, and the pourer. Choose one below, then drag to turn it.</p>`
        : kind === 'pourer' ? `<p class="v3d-name"><b class="serif">The Pourer</b><span>Reusable · stainless steel</span></p>`
        : `<p class="v3d-name"><b class="serif">No. ${F.no}</b><span>${F.name} · ${what(kind)}</span></p>`}
    </div>
    <div class="v3d-ui">
      ${picker ? `
      <div class="v3d-group" role="group" aria-label="Flavour">
        ${FLAVORS.map(f => `<button type="button" data-v3d-flav="${f.id}" aria-pressed="${f.id === fl}"><small>${f.no}</small>${f.name}</button>`).join('')}
      </div>
      <div class="v3d-group" role="group" aria-label="Format">
        ${[['carton', 'Sachets'], ['bottle', 'Bottle'], ['pourer', 'Pourer']].map(([k, l]) => `<button type="button" data-v3d-prod="${k}" aria-pressed="${k === kind}">${l}</button>`).join('')}
      </div>
      <a class="v3d-go" data-v3d-link href="#/product/${fl}${kind === 'bottle' ? '-bottle' : ''}">View Item</a>` : `
      <div class="v3d-group" role="group" aria-label="View" data-v3d-views>${viewButtons(kind)}</div>
      <div class="v3d-group"><button type="button" data-v3d-dims aria-pressed="false">Dimensions</button></div>
      <p class="v3d-hint" aria-hidden="true">Drag to turn</p>`}
    </div>
  </section>`;
};

// ---------- Help pages: questions and the policies ----------
const pct = Math.round(SUB.off * 100);
const FAQ = () => [
  ['The product', [
    ['What is NUFORM?', '<p>A natural liquid sweetener for coffee and matcha. It has four ingredients: filtered water, organic monk fruit extract, a natural flavour extract and citric acid.</p>'],
    ['What is monk fruit?', '<p>A small green gourd from southern China. Its sweetness comes from natural compounds in the fruit, not from sugar.</p><p><a class="arrow" href="#/monk-fruit">More about monk fruit</a></p>'],
    ['How many calories and how much sugar?', '<p>None. A 10 mL dose has 0 calories, 0 g of sugar and 0 g of carbohydrate.</p>'],
    ...(sweetLine() ? [['How sweet is one dose?', `<p>${sweetLine()}</p>`]] : []),
    ['Which flavours are there?', '<p>Four: No. 01 Vanilla, No. 02 Coconut, No. 03 Pistachio and No. 04 Caramel.</p><p><a class="arrow" href="#/find">Find your flavour</a></p>'],
    ['Sachets or the bottle?', `<p>A box holds twenty single-dose sachets, one for each cup, easy to carry: ${perCup(byId('vanilla'))}.</p><p>The 750 mL bottle holds seventy-five doses for the kitchen counter and comes with a free speed pourer: ${perCup(byId('vanilla-bottle'))}.</p>`],
  ]],
  ['Using it', [
    ['How much do I use?', '<p>One 10 mL dose for each cup: one sachet, or one measured dose from the bottle. Use a little less or more to taste.</p>'],
    ['Does it work in iced drinks?', '<p>Yes. It is a liquid, so it goes straight into hot or iced coffee, matcha or tea. Stir and it is done.</p>'],
    ['How do I open a sachet?', '<p>Tear at the notch. No scissors needed.</p>'],
    ['What is the speed pourer?', `<p>A reusable stainless steel spout that takes the place of the bottle's cap. One comes free with every 750 mL bottle, and it is sold on its own for ${money(PRICES.pourer)}.</p><p><a class="arrow" href="#/product/pourer">See the pourer</a></p>`],
  ]],
  ['Subscribe &amp; save', [
    ['How does it work?', `<p>Choose Subscribe on any box of sachets or any bottle and pick how often you want it: every ${SUB.every.slice(0, -1).join(', ')} or ${SUB.every.slice(-1)} weeks. You save ${pct}% on every delivery.</p>`],
    ['Can I skip or cancel?', '<p>Yes. Skip a delivery, change the flavour or the schedule, or cancel at any time before the next delivery is packed.</p>'],
  ]],
  ['Orders', [
    ['Where do you ship?', '<p>Worldwide. The cost and the delivery time are shown at checkout before you pay.</p><p><a class="arrow" href="#/shipping">Shipping</a></p>'],
    ['Can I return an order?', '<p>NUFORM is a food product, so we do not take returns. If your order arrives damaged, or is not what you ordered, we replace it or refund it.</p><p><a class="arrow" href="#/returns">Returns</a></p>'],
    ['Do you supply cafés?', '<p>Yes. The bottle is made for the bar and the sachets for the table.</p><p><a class="arrow" href="#/cafes">For cafés</a></p>'],
  ]],
];
// the store's address (the user's own domain, bought 29 Nov 2026). One place to change it.
const EMAIL = 'hello@drinknuform.com';
// two more names on the same inbox (the user set them up 29 Nov 2026): business enquiries, and privacy requests
const EMAIL_INFO = 'info@drinknuform.com', EMAIL_PRIVACY = 'privacy@drinknuform.com';
const mailLink = (subject = '', to = EMAIL) => `<a href="mailto:${to}${subject ? '?subject=' + encodeURIComponent(subject) : ''}">${to}</a>`;
// where the footer sign-up saves addresses: a Google Form's "formResponse" address and the name of its email
// question (entry.NNNN). Empty until the user creates the form.
const SIGNUP = { url: '', field: '' };
const POLICY = {
  shipping: ['Shipping', 'Where we deliver and what it costs.', [
    ['Where we ship', '<p>We ship worldwide.</p>'],
    ['Cost and delivery time', '<p>The shipping cost and the estimated delivery time are shown at checkout, before you pay, based on your address.</p>'],
    ['Duties and taxes', '<p>Orders sent to another country may be charged import duties or taxes by that country. These are paid by the person receiving the order.</p>'],
    ['Where we cannot deliver', '<p>A few countries restrict certain food ingredients. If we cannot ship to your address, checkout will say so before you pay.</p>'],
    ['Subscriptions', `<p>Subscription orders ship on the schedule you choose: every ${SUB.every.slice(0, -1).join(', ')} or ${SUB.every.slice(-1)} weeks.</p>`],
  ]],
  returns: ['Returns', 'What happens if something is wrong with your order.', [
    ['No returns on food', '<p>NUFORM is a food product, so we do not accept returns.</p>'],
    ['Damaged or wrong orders', `<p>If your order arrives damaged, or is not what you ordered, email ${mailLink('My order')} with your order number and a photo. We will replace it or refund it.</p>`],
    ['Subscriptions', '<p>You can skip, change or cancel a subscription at any time before the next delivery is packed.</p>'],
  ]],
  privacy: ['Privacy Policy', 'What we collect, why, who sees it, and the choices you have.', [
    ['In short', `<ul class="policy-list">
      <li>We collect what we need to take, deliver and support your order, and nothing we do not need.</li>
      <li>Card details go straight to the payment provider. We never see or store your card number.</li>
      <li>We do not sell your personal information.</li>
      <li>You can ask to see, correct or delete what we hold about you, and you can stop marketing emails at any time.</li>
    </ul>`],
    ['Who we are', '<p>NUFORM makes and sells natural liquid sweeteners. This policy covers this website and any order, subscription or enquiry made through it. In this policy, "we" and "us" mean NUFORM, and "personal information" means information that identifies you or can reasonably be linked to you.</p>'],
    ['Information we collect', `<p><b>Information you give us.</b></p>
      <ul class="policy-list">
        <li><b>Order details:</b> your name, email address, delivery address, the products you order and, for a subscription, the schedule you choose.</li>
        <li><b>Payment:</b> handled by our payment provider. We receive confirmation that you paid and the last digits and type of the card, not the card number.</li>
        <li><b>Messages:</b> what you write to us, including café and stockist enquiries.</li>
        <li><b>Email list:</b> your email address, if you sign up for news.</li>
      </ul>
      <p><b>Information collected automatically.</b> When you visit, the servers that deliver the site receive standard technical details: your IP address, browser and device type, and the pages requested. The site loads its typefaces from third-party font services, which receive the same technical details.</p>
      <p><b>Information kept on your device.</b> Your bag, your wishlist and a few display settings are saved in your own browser so they are still there when you come back. That information stays on your device unless you place an order.</p>`],
    ['How we use it', `<ul class="policy-list">
        <li>To take payment for, pack and deliver your order, and to manage a subscription.</li>
        <li>To email you about your order: confirmation, shipping updates and anything that goes wrong.</li>
        <li>To answer your questions and enquiries.</li>
        <li>To send news about flavours and releases, only if you signed up. Every email has an unsubscribe link.</li>
        <li>To keep the site working, understand how it is used and make it better.</li>
        <li>To prevent fraud and misuse, and to meet legal, tax and accounting duties.</li>
      </ul>`],
    ['Who we share it with', `<p>We share personal information only with those who need it to do a job for us, and only what that job needs:</p>
      <ul class="policy-list">
        <li><b>Payment providers</b>, to process your payment.</li>
        <li><b>Carriers and fulfilment partners</b>, to deliver your order.</li>
        <li><b>Technology providers</b> that host the site, send our emails and help us support customers.</li>
        <li><b>Authorities or advisers</b>, where the law requires it or where it is needed to protect our customers, our rights or the public.</li>
        <li><b>A successor</b>, if NUFORM is ever sold or merged. Your information would stay under the promises made here.</li>
      </ul>
      <p>We do not sell personal information, and we do not pass it to others for their own advertising.</p>`],
    ['Cookies and similar storage', `<p>This site does not use advertising cookies. It uses your browser's storage for the things that make the shop work: your bag, your wishlist, and remembering that you have already seen the opening question.</p>
      <p>If we add measurement or advertising tools in future, this page will be updated first, and where the law gives you a choice you will be asked before they are switched on. You can clear or block site storage in your browser's settings at any time; the bag and wishlist will then start empty.</p>`],
    ['Your privacy rights', `<p>Wherever you live, you can ask us to:</p>
      <ul class="policy-list">
        <li>tell you what personal information we hold about you and give you a copy;</li>
        <li>correct information that is wrong or out of date;</li>
        <li>delete your information, unless we must keep it, for example for tax records or an order still in progress;</li>
        <li>stop sending you marketing emails.</li>
      </ul>
      <p><b>United States residents.</b> Several states, including California, Colorado, Connecticut, Virginia, Texas and others, give residents the rights above by law, along with the right to opt out of the sale of personal information or its use for targeted advertising. We do neither, so there is nothing to opt out of. We will not treat you differently for using any of these rights.</p>
      <p><b>How to ask.</b> Email ${mailLink('Privacy request', EMAIL_PRIVACY)} and tell us what you would like. We may ask for details, such as an order number, to confirm the request really comes from you. Someone you authorise can ask on your behalf if they can show your permission. We aim to answer within 30 days. If we turn a request down we will say why, and you can ask us to look at it again.</p>`],
    ['Security', '<p>We use reasonable technical and organisational safeguards to protect personal information, and we limit access to the people and providers who need it. No website or method of storage is perfectly secure, so we cannot promise absolute security. If something goes wrong that affects your information, we will tell you as the law requires.</p>'],
    ['Children', '<p>This site is meant for adults, and orders can only be placed by someone aged 18 or over. We do not knowingly collect personal information from children under 13. If you believe a child has given us their information, email us and we will delete it.</p>'],
    ['How long we keep it', `<ul class="policy-list">
        <li><b>Orders:</b> for as long as needed to deliver and support the order, and afterwards for as long as tax and accounting rules require.</li>
        <li><b>Subscriptions:</b> while the subscription is active, then as for orders.</li>
        <li><b>Email list:</b> until you unsubscribe.</li>
        <li><b>Enquiries:</b> for as long as it takes to deal with them, and a reasonable time after.</li>
      </ul>`],
    ['Other countries', '<p>We ship worldwide and work with providers in more than one country, so your information may be handled outside the country you live in. Wherever it is handled, it stays under the protections described here.</p>'],
    ['Changes to this policy', '<p>If we change this policy we will post the new version here and change the date at the top. If a change is significant, we will also tell customers by email before it takes effect.</p>'],
    ['Contact us', `<p>Questions about this policy, or a request about your information, can be sent to ${mailLink('Privacy', EMAIL_PRIVACY)}.</p>`],
  ], 'Last updated 29 November 2026'],
  terms: ['Terms', 'The basics of buying from us.', [
    ['Orders', '<p>An order is confirmed when you receive a confirmation email. Prices and availability can change before that point.</p>'],
    ['Prices', '<p>Prices are shown before shipping and tax, which are added at checkout.</p>'],
    ['Subscriptions', `<p>A subscription renews on the schedule you choose, at the price shown less ${pct}%, until you cancel.</p>`],
    ['The product', '<p>NUFORM is a food product. Check the ingredients list if you have allergies or dietary needs.</p>'],
    ['This site', '<p>The site and everything on it belong to NUFORM.</p>'],
  ]],
  contact: ['Contact', 'How to reach us.', [
    ['Email', `<p class="policy-mail">${mailLink()}</p><p>For anything about the products, an order or the site. We read every message.</p>`],
    ['About an order', `<p>Include your order number so we can find it quickly. If something arrived damaged or wrong, add a photo.</p><p><a class="arrow" href="#/returns">Returns</a></p>`],
    ['Cafés and stockists', `<p>Tell us about your café and we will come back to you, or write to ${mailLink('Wholesale', EMAIL_INFO)}.</p><p><a class="arrow" href="#/cafes">Enquire</a></p>`],
    ['Press and partnerships', `<p>For press, collaborations and other business enquiries: ${mailLink('', EMAIL_INFO)}.</p>`],
    ['Privacy', `<p>For a request about your personal information: ${mailLink('Privacy request', EMAIL_PRIVACY)}.</p><p><a class="arrow" href="#/privacy">Privacy policy</a></p>`],
    ['Quick answers', '<p>Most answers are on the questions page.</p><p><a class="arrow" href="#/faq">Questions</a></p>'],
  ]],
};
const policyPage = k => { const [h, sub, parts, dated] = POLICY[k]; return `
    ${pageHead(h, sub)}
    <section class="policy">
      <p class="policy-note">${dated ? dated + ' · ' : ''}Draft. To be reviewed before launch.</p>
      ${parts.map(([t, b]) => `<div class="policy-part"><h2>${t}</h2><div>${b}</div></div>`).join('')}
      <nav class="policy-nav" aria-label="Help pages">
        ${[['Questions', 'faq'], ...Object.keys(POLICY).map(x => [POLICY[x][0].replace(' Policy', ''), x])].filter(([, x]) => x !== k).map(([l, x]) => `<a class="arrow" href="#/${x}">${l}</a>`).join('')}
      </nav>
    </section>`; };

// ---------- Collection: the cascade ----------
// The four pour films stacked: each flavour's syrup leaves its film and falls into its drink, with its sachets and its
// bottle beside the glass, and the floor of one set melts into the wall of the next. (The user: "each flavor is falling
// from one to another".) Built from the product pages' pour section, so the same measurements place every film.
const PLUS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const cascade = () => {
  const fls = FLAVORS.filter(F => POUR[F.id]);
  const row = p => `
          <div class="casc-row">
            <a href="#/product/${p.id}"><b>${p.format === 'box' ? '20 Sachets' : '750 mL Bottle'}</b><small>${perCup(p)}${p.format === 'bottle' ? ' · free pourer' : ''}</small></a>
            <span>${money(p.price)}</span>
            <button type="button" class="add-dot" data-add="${p.id}" aria-label="Add ${title(p)} to bag" title="Add to bag">${PLUS}</button>
          </div>`;
  return `
    <nav class="casc-tabs" data-casc-tabs aria-label="Flavours">
      ${fls.map(F => `<button type="button" data-jump="casc-${F.id}" data-casc-tab="${F.id}" style="--c:${POUR[F.id].top}"><small>${F.no}</small>${F.name}</button>`).join('')}
    </nav>
    <div class="cascade">
    ${fls.map((F, i) => {
      const fl = F.id, P = POUR[fl], X = pourX(P), xi = CUP[fl] || P.xi, fill = X > xi ? P.left : P.right, next = fls[i + 1];
      return `
      <section class="pour casc" id="casc-${fl}" data-pour="${fl}" style="--well:${P.top};--d:${pourDrift(P).toFixed(3)};--zd:${(1 + pourDrift(P)).toFixed(3)};--Xd:${X.toFixed(4)};--zm:${P.mz};--Xm:${P.mX};--km:${P.mk};--ar:${CUP_AR.toFixed(4)};--xi:${xi};--hz:${(P.hz * 100).toFixed(1)}%;--cut:${P.cut};--join:${P.join};--wall:${fill[0]};--floor:${fill[1]};--next:${next ? POUR[next.id].top : '#fff'}">
        <div class="casc-side">
          <p class="casc-no">No. ${F.no}</p>
          <h2 class="display" data-rv>${rvLines(F.name)}</h2>
          <p class="casc-notes">${F.notes}</p>
          <div class="casc-buy">${row(byId(fl))}${row(byId(fl + '-bottle'))}
          </div>
        </div>
        <div class="casc-stage">
          <div class="pour-film">
            <video src="${FILM(fl, 'glide').video}" poster="${FILM(fl, 'glide').poster}" muted ${P.arrive ? 'data-once' : 'loop'} playsinline preload="none" aria-label="${F.name} syrup running along a rail beside its carton"></video>
          </div>
          <div class="pour-still ${X > xi ? 'fade-left' : 'fade-right'}">
            <video src="assets/video/${fl}-cup.mp4?v=7" poster="assets/video/${fl}-cup.jpg?v=7" muted playsinline preload="none" data-once ${P.arrive ? 'data-after' : ''} aria-label="A thread of ${F.name} syrup falling into a glass of iced coffee"></video>
          </div>
        </div>
        <div class="casc-melt"></div>
      </section>`; }).join('')}
    </div>`;
};

const bar = (title, links = [], id = '') => `
  <div class="bar" ${id ? `id="${id}"` : ''}>
    <h2>${title}</h2>
    <nav>${links.map(([l, h, jump]) => `<a class="arrow" href="${h}" ${jump ? `data-jump="${jump}"` : ''}>${l}</a>`).join('')}</nav>
  </div>`;

const pourerRow = (onBottlePage = false) => { const q = byId('pourer'); return `
    ${bar('The Pourer', [['View Item', '#/product/pourer']])}
    <section class="pourer-row" style="background:${TINT.pourer}">
      <a class="pourer-shot" href="#/product/pourer"><img src="assets/p/pourer-row.webp?v=2" srcset="assets/s/pourer-row.webp?v=2 760w, assets/p/pourer-row.webp?v=2 1200w" sizes="(max-width: 760px) 70vw, 34vw" alt="A NUFORM bottle with the speed pourer in, beside the pourer's carton" loading="lazy"></a>
      <div class="pourer-copy">
        <p class="eyebrow">${onBottlePage ? 'Included with this bottle' : 'Free with every 750 mL bottle'}</p>
        <h2 class="display" data-rv>${rvLines('Cap off. Pourer in.')}</h2>
        <p>${q.notes}</p>
        <p class="muted">${onBottlePage ? `One comes with your bottle at no charge. On its own, ${money(q.price)}.` : `It comes with every bottle at no charge. On its own, ${money(q.price)}.`}</p>
        <div class="quiz-actions">
          ${onBottlePage
            ? `<a class="btn-outline" href="#/product/pourer">View the Pourer</a>`
            : `<a class="btn" href="#/collection/bottle">Shop Bottles</a><a class="btn-outline" href="#/product/pourer">Buy on Its Own</a>`}
        </div>
      </div>
    </section>`; };

const sibling = (p, o) => PRODUCTS.find(q => q.no === (o.no || p.no) && q.format === (o.format || p.format));

// ---------- Bag ----------
const cart = {
  items: (() => { try { return JSON.parse(localStorage.getItem('nuform-cart')) || {}; } catch { return {}; } })(),
  save() { localStorage.setItem('nuform-cart', JSON.stringify(this.items)); renderCart(); },
  add(id, n = 1) { this.items[id] = (this.items[id] || 0) + n; this.save(); },
  set(id, n) { if (n <= 0) delete this.items[id]; else this.items[id] = n; this.save(); },
  count() { return Object.values(this.items).reduce((a, b) => a + b, 0); },
  subtotal() { return this.lines().reduce((a, l) => a + l.qty * l.price, 0); },
  // a line's key is the product id, or "id@w4" for a subscription delivered every four weeks
  lines() {
    return Object.entries(this.items).map(([key, qty]) => {
      const [id, w] = key.split('@w'), p = byId(id), every = +w || 0;
      return { key, p, qty, every, price: p && (every ? subPrice(p) : p.price) };
    }).filter(l => l.p);
  },
  // every 750 mL bottle comes with a speed pourer at no charge
  gifts() { return this.lines().reduce((a, l) => a + (l.p.format === 'bottle' ? l.qty : 0), 0); },
};
const giftHTML = () => { const n = cart.gifts(); return n ? `
  <div class="line gift">
    <div class="line-media"><img src="assets/s/pourer-pack.webp" alt=""></div>
    <div>
      <strong>The Reusable Speed Pourer</strong>
      <span class="muted">Free with your 750 mL bottle${n > 1 ? 's' : ''}</span>
      <span class="muted"> × ${n}</span>
    </div>
    <div class="line-end"><span>Free</span></div>
  </div>` : ''; };

const lineHTML = ({ key, p, qty, every, price }, editable = true) => `
  <div class="line">
    <div class="line-media"><img src="assets/s/${p.image.split('/').pop()}" alt=""></div>
    <div>
      <strong>${title(p)}</strong>
      <span class="muted">${p.sub}</span>
      ${every ? `<span class="line-plan">Subscription · every ${every} weeks · ${Math.round(SUB.off * 100)}% off</span>` : ''}
      ${editable ? `<div class="qty" aria-label="Quantity">
        <button type="button" data-line-qty="${key}" data-d="-1" aria-label="Decrease">−</button>
        <span>${qty}</span>
        <button type="button" data-line-qty="${key}" data-d="1" aria-label="Increase">+</button>
      </div>` : `<span class="muted"> × ${qty}</span>`}
    </div>
    <div class="line-end">
      <span>${money(qty * price)}</span>
      ${editable ? `<button type="button" class="link" data-line-remove="${key}">Remove</button>` : ''}
    </div>
  </div>`;

// one suggestion under the bag: the other format of something already in it
function bagSuggestion(lines) {
  const q = lines.map(l => l.p.format === 'pourer' ? null : sibling(l.p, { format: l.p.format === 'box' ? 'bottle' : 'box' })).find(x => x && !cart.items[x.id]);
  if (!q) return '';
  return `
  <div class="drawer-more">
    <h3>Make it a set</h3>
    <div class="line">
      <div class="line-media"><img src="assets/s/${q.image.split('/').pop()}" alt=""></div>
      <div><strong>${title(q)}</strong><span class="muted">${q.sub}</span></div>
      <div class="line-end"><span>${money(q.price)}</span><button type="button" class="link" data-add="${q.id}">Add</button></div>
    </div>
  </div>`;
}

function renderCart() {
  $$('[data-cart-count]').forEach(el => {
    el.textContent = cart.count();
    el.toggleAttribute('data-zero', cart.count() === 0);
  });
  const lines = cart.lines();
  $('[data-cart-lines]').innerHTML = lines.length
    ? lines.map(l => lineHTML(l)).join('') + giftHTML() + bagSuggestion(lines)
    : '<p>Your bag is empty.</p>';
  $('[data-cart-subtotal]').textContent = money(cart.subtotal());
  $('[data-checkout-link]').toggleAttribute('hidden', !lines.length);
  if (location.hash.startsWith('#/checkout')) route(false);
}

const drawer = $('.cart-drawer'), scrim = $('.scrim');
let lastFocus = null;
function openCart() {
  lastFocus = document.activeElement;
  drawer.hidden = scrim.hidden = false;
  $('[data-cart-close]', drawer).focus();
}
function closeCart() {
  drawer.hidden = scrim.hidden = true;
  if (lastFocus) lastFocus.focus();
}

// ---------- Shared pieces ----------
const placard = p => `<div class="placard"><div><b>No. ${p.no}</b><span>Forthcoming</span></div></div>`;

const card = p => `
  <article class="card">
    <div class="card-shot">
      <a class="card-media" href="#/product/${p.id}" ${LENS[p.id] ? `data-lens="${p.id}"` : ''}>
        ${p.image ? `<img ${pic(p.image, CARD_SIZES)} alt="NUFORM ${title(p)}" loading="lazy">` : placard(p)}
        ${!LENS[p.id] && p.gallery && p.gallery[1] ? `<img class="alt-shot" ${pic(p.gallery[1][0], CARD_SIZES)} alt="" loading="lazy">` : ''}
        <span class="card-tag" aria-hidden="true">${p.name.toLowerCase()}</span>
      </a>
      ${p.available ? `<button class="quick" type="button" data-add="${p.id}" aria-label="Add ${title(p)} to bag"><span>Add to Bag</span></button>` : ''}
    </div>
    <div class="card-body">
      <div class="card-top"><a class="card-name" href="#/product/${p.id}">${title(p)}</a>${heart(p)}</div>
      <span class="card-sub">${p.sub}</span>
      <span class="card-price">${p.available ? money(p.price) : 'Forthcoming'}${p.format === 'bottle' ? '<small>+ free pourer</small>' : ''}</span>
    </div>
  </article>`;

const pageHead = (h, sub) => `
  <section class="page-head">
    <h1 class="serif">${h}</h1>
    <p>${sub}</p>
  </section>`;

let filter = 'all';

// ---------- Formulation page: one screen. The flavour's sachet with the four things in it set around it,
// a marker on each; hovering or tapping a marker (or its row in the list) opens that ingredient. ----------
let fmFlav = 'vanilla', fmAt = -1;      // fmAt: the ingredient that is open, -1 for none (nothing is open until a marker is pointed at)
const capFirst = t => t[0].toUpperCase() + t.slice(1);
// where each ingredient sits in its flavour's picture, in % of the picture (x, y): monk fruit, water, the extract, citric acid
const FMX = {
  vanilla:   [[23, 24], [78, 24], [20, 72], [79, 78]],
  coconut:   [[20, 21], [79, 22], [18, 72], [80, 76]],
  pistachio: [[21, 22], [80, 22], [20, 79], [80, 79]],
  caramel:   [[20, 22], [79, 22], [19, 79], [80, 79]],
};
const fmArt = fl => `src="assets/p/formula-${fl}.webp?v=1" srcset="assets/s/formula-${fl}.webp?v=1 760w, assets/p/formula-${fl}.webp?v=1 1500w" sizes="(max-width: 1000px) 100vw, 56vw"`;
const fmParts = fl => [
  [SPECS[0][0], 'Monk fruit', 'Organic monk fruit extract. Clean, intense sweetness with zero sugar.'],
  [SPECS[1][0], 'Filtered water', 'Triple-filtered. No thickeners, no gums, no stabilizers.'],
  [SPECS[2][0], capFirst(EXTRACT[fl]), FLAVOUR_LINE[fl].split('. ').slice(1).join('. ')],
  [SPECS[3][0], 'Citric acid', 'A touch of natural citric acid keeps the formula fresh and shelf-stable.'],
];
// open one ingredient: its marker, its row, and the small card beside the marker
function setFmDot(k) {
  const root = $('[data-fm]');
  if (!root) return;
  fmAt = k;
  $$('.fmx-dot', root).forEach((d, i) => d.setAttribute('aria-pressed', i === k));
  $$('[data-fm-list] li', root).forEach((li, i) => li.toggleAttribute('aria-current', i === k));
  const pop = $('[data-fm-pop]', root);
  if (k < 0) { pop.className = 'fmx-pop'; return; }       // the cursor has left: the card goes
  const [role, name, line] = fmParts(fmFlav)[k], [x, y] = FMX[fmFlav][k];
  pop.innerHTML = `<small>0${k + 1} · ${role}</small><b>${name}</b><p>${line}</p>`;
  // the card opens in the empty band between the upper and the lower ingredient, on the marker's own side
  const left = x < 50, upper = y < 50;
  Object.assign(pop.style, { left: left ? '4%' : 'auto', right: left ? 'auto' : '4%', top: upper ? '41%' : 'auto', bottom: upper ? 'auto' : '41%' });
  pop.className = 'fmx-pop'; void pop.offsetWidth; pop.className = 'fmx-pop on';
}
document.addEventListener('mouseleave', () => { if (fmAt >= 0) setFmDot(-1); });
document.addEventListener('click', e => { if (fmAt >= 0 && !matchMedia('(hover: hover)').matches && !e.target.closest('[data-fm-dot], [data-fm-flav]')) setFmDot(-1); }, true);
// picking a flavour changes the page in place: its colour, its picture and markers, the third ingredient and the words that name it
function setFmFlav(id) {
  const F = FLAVORS.find(x => x.id === id), root = $('[data-fm]');
  if (!F || !root) return;
  fmFlav = id;
  $$('[data-fm-tint]').forEach(el => el.style.setProperty('--tint', TINT[id]));
  const art = $('[data-fm-art]');
  art.srcset = `assets/s/formula-${id}.webp?v=1 760w, assets/p/formula-${id}.webp?v=1 1500w`; art.src = `assets/p/formula-${id}.webp?v=1`;
  art.alt = `A NUFORM No. ${F.no} ${F.name} sachet with monk fruit, water, ${F.name.toLowerCase()} and citric acid set around it`;
  art.classList.remove('swap'); void art.offsetWidth; art.classList.add('swap');
  const parts = fmParts(id);
  $$('.fmx-dot', root).forEach((d, i) => { d.style.left = FMX[id][i][0] + '%'; d.style.top = FMX[id][i][1] + '%'; d.setAttribute('aria-label', `${parts[i][0]}: ${parts[i][1]}`); });
  $$('[data-fm-row-name]', root).forEach((el, i) => { el.textContent = parts[i][1]; });
  $$('[data-fm-row-line]', root).forEach((el, i) => { el.textContent = parts[i][2]; });
  $$('[data-fm-name]').forEach(el => { el.textContent = `No. ${F.no} ${F.name}`; });
  $$('[data-fm-flav]').forEach(b => b.toggleAttribute('aria-current', b.dataset.fmFlav === id));
  $$('[data-fm-shop]').forEach(a2 => { a2.href = `#/product/${id}`; });
  const ings = $('[data-fm-ings]'); if (ings) ings.textContent = ingredientsOf(byId(id));
  setFmDot(fmAt);
}

// ---------- Checkout: three short steps. What is typed is kept here (in memory only) so the page can redraw ----------
const co = { step: 1, done: 0, v: {}, ship: 'standard' };
const SHIP = [['standard', 'Standard', 'Tracked delivery'], ['express', 'Express', 'The fastest service to your country']];
const escHTML = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function coNext(n) {
  const form = $('[data-checkout]');
  let bad = null;
  $$('.co-step.on input[data-co-field]', form).forEach(el => {
    const val = el.value.trim(), err = el.parentElement.querySelector('.field-err');
    const optional = el.name === 'region';
    const msg = !val ? (optional ? '' : `Enter your ${el.dataset.coField.toLowerCase()}`)
      : el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val) ? 'That email address does not look right' : '';
    err.textContent = msg; err.hidden = !msg;
    el.parentElement.classList.toggle('bad', !!msg);
    if (msg && !bad) bad = el;
  });
  if (bad) return bad.focus();
  co.done = Math.max(co.done, n);
  co.step = n + 1;
  route(false);
  const next = $('.co-step.on');
  if (next) {
    const r = next.getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight) window.scrollTo({ top: r.top + scrollY - 110, behavior: REVEAL ? 'smooth' : 'auto' });
    const first = $('input', next);
    if (first && matchMedia('(hover: hover)').matches) first.focus({ preventScroll: true });
  }
}

// ---------- Views ----------
const views = {
  home() {
    const c = id => card(byId(id));
    const lines = (...t) => t.map((l, i) => `<span class="rvl"><span style="--i:${i}">${l}</span></span>`).join('');
    const claims = ['No Artificial Additives', 'Zero Glycemic Impact', '100% Natural Origin', 'Organic Monk Fruit', '10 mL Precision Dose'];
    const tall = heroTall();
    return `
    <div class="hero" data-hero data-tall="${tall ? 1 : 0}">
      <h1 class="sr-only">NUFORM, a natural liquid sweetener in four flavours</h1>
      ${HERO.map((h, i) => `
        <a class="slide ${i ? '' : 'on'}" href="#/product/${h.id}">
          <video src="${tall ? `assets/video/${h.id}-tall.mp4?v=2` : h.video}" poster="${tall ? `assets/video/${h.id}-tall.jpg?v=2` : h.poster}" muted loop playsinline preload="${i ? 'none' : 'auto'}"></video>
          <div class="hero-cap"><span><b>No. ${FLAVORS[i].no}</b>${FLAVORS[i].name}</span><span class="hero-go">View Item</span></div>
        </a>`).join('')}
      <div class="dots">${HERO.map((h, i) => `<button type="button" data-slide="${i}" aria-pressed="${!i}" aria-label="Show film ${i + 1}"></button>`).join('')}</div>
      <div class="hero-bars" aria-hidden="true">${HERO.map((h, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    </div>

    <section class="statement">
      <p class="display" data-rv>${lines('One sachet.', 'Ten millilitres.', 'Nothing artificial.')}</p>
      <p class="statement-sub" data-rv>A natural liquid sweetener for coffee and matcha, measured into single doses. Four flavours, in sachets and bottles.</p>
    </section>

    ${bar('The Ritual', [['Drink recipes', '#/rituals'], ['Shop sachets', '#/collection/box']])}
    <section class="ritual" data-ritual>
      <div class="ritual-stick">
        <ol class="ritual-steps">
          ${RITUAL.map(([, t, d], i) => `<li class="${i ? '' : 'on'}"><b>0${i + 1}</b><h3 class="display">${t}</h3><p>${d}</p></li>`).join('')}
        </ol>
        <div class="ritual-stage"><img data-ritual-img src="${RITUAL_SRC(1)}" alt="The NUFORM carton opening, a sachet being torn and poured into iced coffee"></div>
        <div class="ritual-meter" aria-hidden="true"><i data-ritual-bar></i></div>
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">
      ${[0, 1].map(() => claims.map(t => `<span>${t}</span>`).join('')).join('')}
    </div></div>

    ${bar('The Sachets', [['All sachets', '#/collection/box']])}
    <section class="lead">
      <h3>Single-dose rituals</h3>
      <p>One 10 mL sachet sweetens a single coffee or matcha. Twenty in every box.</p>
    </section>
    <section class="shelf flush">${c('vanilla')}${c('coconut')}${c('pistachio')}${c('caramel')}</section>

    ${bar('The Bottles', [['All bottles', '#/collection/bottle']])}
    <section class="lead">
      <h3>The countertop bottle</h3>
      <p>750 mL of the same formula. Seventy-five 10 mL doses, for the home coffee bar. A speed pourer comes free with every bottle.</p>
    </section>
    <section class="shelf flush">${c('vanilla-bottle')}${c('coconut-bottle')}${c('pistachio-bottle')}${c('caramel-bottle')}</section>

    ${pourerRow()}

    ${bar('Pure Formulation', [['Read the formulation', '#/formulation']])}
    ${specRow()}`;
  },

  collection(arg) {
    const names = { all: 'All', box: 'Sachets', bottle: 'Bottles' };
    filter = names[arg] ? arg : 'all';
    let list = PRODUCTS.filter(p => p.format !== 'pourer' && (filter === 'all' || p.format === filter));
    if (sort !== 'featured') list = [...list].sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));
    const chip = k => `<a href="#/collection${k === 'all' ? '' : '/' + k}" ${filter === k ? 'aria-current="true"' : ''}>${names[k]}</a>`;
    const tile = (video, poster, name) => `
      <a class="tile span-2" href="#/still-life">
        <div class="tile-media"><video src="${video}" poster="${poster}" muted loop playsinline preload="none"></video></div>
        <div class="card-body"><span class="card-name">${name}</span><span class="card-sub">Still Life</span></div>
      </a>`;
    const cards = list.map(card);
    // the full range is broken up by two film tiles, the way an editorial grid is
    const grid = filter === 'all' && sort === 'featured'
      ? [...cards.slice(0, 4), tile(FILM('coconut', 'glide').video, FILM('coconut', 'glide').poster, FILM_NAMES['coconut-glide']), ...cards.slice(4, 8),
         tile(FILM('caramel', 'glide').video, FILM('caramel', 'glide').poster, FILM_NAMES['caramel-glide'])]
      : cards;
    const toolbar = `
    <div class="toolbar">
      <div class="chips">${Object.keys(names).map(chip).join('')}<a href="#/product/pourer">Pourer</a></div>
      <div class="toolbar-end">
        <a class="arrow" href="#/find">Find your flavour</a>
        <label class="sort">Sort
          <select data-sort aria-label="Sort products">
            ${[['featured', 'Featured'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map(([v, l]) => `<option value="${v}" ${sort === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
      </div>
    </div>`;
    // the whole range: the cascade first, then everything side by side
    if (filter === 'all') return `
    ${pageHead('The Collection', 'Four flavours, in sachets and bottles. Follow each one down into the cup.')}
    ${cascade()}
    ${pourerRow()}
    ${bar('All products', [], 'all-products')}
    ${toolbar}
    <section class="shelf flush">${cards.join('')}</section>`;
    return `
    ${banner({
      title: filter === 'all' ? ['The', 'Collection'] : [names[filter]],
      sub: filter === 'bottle' ? '750 mL of the same formula. Seventy-five 10 mL doses. A speed pourer comes free with every bottle.'
        : filter === 'box' ? 'One 10 mL sachet sweetens a single coffee or matcha. Twenty in every box.'
        : 'Natural liquid sweeteners for coffee and matcha. Four flavours, in sachets and bottles. Every bottle comes with a free pourer.',
      crumb: `Collection / ${names[filter]} (${list.length + (filter === 'all' ? 1 : 0)})`,
      src: filter === 'bottle' ? 'assets/p/wide-bottles.webp' : 'assets/p/wide-cartons.webp',
      pos: '0% 50%', mpos: filter === 'bottle' ? '60% 50%' : '100% 50%',
      alt: filter === 'bottle' ? 'The four NUFORM bottles in a row' : 'The four NUFORM cartons in a row',
    })}
    ${toolbar}
    <section class="shelf flush">${grid.join('')}</section>
    ${filter === 'box' ? '' : pourerRow()}`;
  },

  product(id) {
    const p = byId(id);
    if (!p) return views.notFound();
    if (!p.available) return `
      <section class="pdp">
        <div class="pdp-media">${p.gallery
          ? p.gallery.map(([src, alt]) => `<div><img src="${src}" alt="${alt}"></div>`).join('')
          : `<div>${placard(p)}</div>`}</div>
        <div class="pdp-info">
          <div class="pdp-head"><h1>${title(p)}</h1>${heart(p)}</div>
          <p class="pdp-price">Forthcoming</p>
          <p class="pdp-meta">${p.sub}</p>
          <p class="pdp-desc">${p.notes}</p>
          <button class="btn" type="button" disabled>Not yet available</button>
          <a class="back" href="#/collection">Back to the collection</a>
        </div>
      </section>`;
    if (p.format === 'pourer') return views.pourer(p);
    plan = { mode: 'once', every: SUB.def };
    const fl = flavourOf(p), F = FLAVORS.find(x => x.id === fl);
    const film = { ...FILM(fl, 'pour'), alt: `${F.name}, filmed` };
    const photos = p.gallery.map(([src, alt]) => ({ src, alt }));
    // the box page leads with the pack shot and its film; on the bottle page the film closes the set
    const media = p.format === 'box' ? [photos[0], film, ...photos.slice(1)] : [...photos, film];
    // what you meet as you scroll: the four things in the bottle, one at a time
    const parts = [
      ['The flavour', F.name, `assets/p/ing-${fl}.webp`, FLAVOUR_LINE[fl]],
      ['The sweetener', 'Monk fruit', 'assets/p/ing-monkfruit.webp', 'Organic monk fruit extract. Clean, intense sweetness with zero sugar.'],
      ['The base', 'Filtered water', 'assets/p/ing-water.webp', 'Triple-filtered. No thickeners, no gums, no stabilizers.'],
      ['The balance', 'Citric acid', 'assets/p/ing-citric.webp', 'A touch of natural citric acid keeps the formula fresh and shelf-stable.'],
    ];
    return `
    <section class="stage" style="--tint:${TINT[fl]}">
      <div class="stage-left">
      <div class="stage-media" data-shots>
        ${media.map((m, k) => m.video
          ? `<div class="shot ${k ? '' : 'on'}"><video src="${m.video}" poster="${m.poster}" muted loop playsinline preload="none"></video></div>`
          : `<div class="shot ${k ? '' : 'on'}" data-zoom="${m.src}" data-alt="${m.alt}" ${k === 0 && p.anim ? 'data-open-anim' : ''}><img ${pic(m.src, '(max-width: 1000px) 100vw, 56vw')} alt="${m.alt}" ${k ? 'loading="lazy"' : ''}></div>`).join('')}
        <div class="thumbs">
          ${media.map((m, k) => `
            <button type="button" data-shot="${k}" aria-pressed="${!k}" class="${m.video ? 'is-film' : ''}" aria-label="${m.video ? 'Play the film' : 'Show photo ' + (k + 1)}">
              <img src="${m.video ? m.poster : 'assets/s/' + m.src.split('/').pop()}" alt="" loading="lazy">
            </button>`).join('')}
        </div>
        <p class="stage-hint" aria-hidden="true">Scroll for what is inside</p>
      </div>
      ${parts.map(([role, name, src, text], k) => `
        <figure class="ing">
          <img ${pic(src, '(max-width: 1000px) 100vw, 56vw')} alt="${name}" loading="lazy">
          <figcaption>
            <span class="ing-role"><b class="serif">0${k + 1}</b>${role}</span>
            <h2 class="display">${name}</h2>
            <p>${text}</p>
          </figcaption>
        </figure>`).join('')}
      </div>
      <div class="stage-info">
        <p class="pdp-crumbs"><a href="#/collection">Shop</a> / <a href="#/collection/${p.format}">${p.format === 'box' ? 'Sachets' : 'Bottles'}</a> / ${p.name}</p>
        <div class="stage-head"><span class="serif stage-no">No. ${p.no}</span>${heart(p)}</div>
        <h1 class="display stage-name">${p.name}</h1>
        <p class="stage-sub">Natural liquid sweetener · ${p.format === 'box' ? '20 single-dose sachets, 10 mL each' : '750 mL bottle, 75 doses'}</p>
        <p class="stage-note">${p.notes}</p>

        <p class="stage-label">Format</p>
        <div class="formats">
          ${['box', 'bottle'].map(f => { const q = sibling(p, { format: f }); return `
            <a class="format" href="#/product/${q.id}" ${q === p ? 'aria-current="true"' : ''}>
              <img src="assets/s/${q.image.split('/').pop()}" alt="">
              <span><b>${f === 'box' ? '20 Sachets' : '750 mL Bottle'}</b><small>${f === 'box' ? 'One dose per sachet' : '75 doses · free pourer'}</small></span>
              <em>${money(q.price)}</em>
            </a>`; }).join('')}
        </div>

        <p class="stage-label">Flavour</p>
        <div class="swatches">
          ${FLAVORS.map(f => { const q = sibling(p, { no: f.no }); return `
            <a class="swatch" href="#/product/${q.id}" ${q === p ? 'aria-current="true"' : ''} style="--sw:${SWATCH[f.id]}"><i></i><span>${f.name}</span></a>`; }).join('')}
        </div>
        ${p.format === 'bottle' ? `
        <a class="gift-note" href="#/product/pourer">
          <img src="assets/s/pourer-pack.webp" alt="">
          <span><b>Free with this bottle</b><small>The reusable speed pourer. ${money(PRICES.pourer)} on its own.</small></span>
        </a>` : ''}

        <p class="stage-label">Purchase</p>
        <div class="plans">
          <button type="button" class="plan" data-plan-pick="once" data-price="${p.price}" aria-pressed="true">
            <span><b>One-time</b><small>${perCup(p)}</small></span><em>${money(p.price)}</em>
          </button>
          <button type="button" class="plan" data-plan-pick="sub" data-price="${subPrice(p)}" aria-pressed="false">
            <span><b>Subscribe &amp; save ${Math.round(SUB.off * 100)}%</b><small>${perCup(p, subPrice(p))} · skip or cancel anytime</small></span><em>${money(subPrice(p))}</em>
          </button>
        </div>
        <label class="plan-every" data-plan-every hidden>Deliver every
          <select data-plan-weeks aria-label="Delivery schedule">${SUB.every.map(w => `<option value="${w}" ${w === SUB.def ? 'selected' : ''}>${w} weeks</option>`).join('')}</select>
        </label>

        <div class="buy-row">
          <div class="qty" aria-label="Quantity">
            <button type="button" data-qty="-1" aria-label="Decrease">−</button>
            <span data-qty-value>1</span>
            <button type="button" data-qty="1" aria-label="Increase">+</button>
          </div>
          <button class="btn" type="button" data-add="${p.id}" data-use-qty data-plan data-main-add data-price="${p.price}">Add to Bag<span data-add-total>&nbsp;— ${money(p.price)}</span></button>
        </div>

        <p class="stage-ing">${sweetLine() ? sweetLine() + ' ' : ''}${ingredientsOf(p)}</p>
      </div>
    </section>

    ${bar('Details', [['Read the formulation', '#/formulation']])}
    <section class="pd" style="--tint:${TINT[fl]}">
      <div class="pd-nums">
        <h2 class="display" data-rv>${rvLines('Four ingredients.', 'Nothing else.')}</h2>
        <ul class="pd-stats" data-rv>
          <li><b>0</b><span>Calories</span></li>
          <li><b>0<small>g</small></b><span>Sugars</span></li>
          <li><b data-count="4">4</b><span>Ingredients</span></li>
          <li><b data-count="${p.format === 'box' ? 20 : 75}">${p.format === 'box' ? 20 : 75}</b><span>${p.format === 'box' ? 'Sachets in the box' : 'Doses in the bottle'}</span></li>
        </ul>
      </div>
      <div class="pd-acc">
        ${[
          ['Ingredients', `<p>${ingredientsOf(p)}</p>`],
          ['Nutrition, per 10 mL', `<table class="facts">
            <tr><td>Calories</td><td>0</td></tr>
            <tr><td>Fat</td><td>0 g</td></tr>
            <tr><td>Carbohydrate</td><td>0 g</td></tr>
            <tr><td>Sugars</td><td>0 g</td></tr>
            <tr><td>Protein</td><td>0 g</td></tr>
            <tr><td>Sodium</td><td>0 mg</td></tr>
          </table>`],
          ['How to use', `<ol class="pd-steps">${p.use.map((u, i) => `<li><b>0${i + 1}</b><span>${u}</span></li>`).join('')}</ol>${sweetLine() ? `<p>${sweetLine()}</p>` : ''}`],
          [p.format === 'box' ? 'In the box' : 'In the bottle', p.format === 'box'
            ? '<p>Twenty single-dose sachets, 10 mL each. 200 mL in all.</p><p>Carton 225 × 125 × 70 mm. Each sachet 115 × 50 mm.</p>'
            : '<p>One 750 mL glass bottle. Seventy-five 10 mL doses.</p><p>One reusable speed pourer, included at no charge.</p><p>284 mm tall with the cap, 79 mm across.</p>'],
          ['Shipping &amp; returns', '<p>We ship worldwide. Cost and delivery time are shown at checkout.</p><p>As a food product it cannot be returned. If an order arrives damaged or wrong, we replace or refund it.</p><p class="pd-links"><a class="arrow" href="#/shipping">Shipping</a><a class="arrow" href="#/returns">Returns</a><a class="arrow" href="#/faq">All questions</a></p>'],
        ].map(([t, body], i) => `<details name="pd" ${i ? '' : 'open'}><summary>${t}</summary><div class="pd-body">${body}</div></details>`).join('')}
      </div>
    </section>

    ${(P => { const X = pourX(P), xi = CUP[fl] || P.xi, fill = X > xi ? P.left : P.right; return `
    <section class="pour" data-pour="${fl}" style="--well:${P.top};--d:${pourDrift(P).toFixed(3)};--zd:${(1 + pourDrift(P)).toFixed(3)};--Xd:${X.toFixed(4)};--zm:${P.mz};--Xm:${P.mX};--km:${P.mk};--ar:${CUP_AR.toFixed(4)};--xi:${xi};--hz:${(P.hz * 100).toFixed(1)}%;--cut:${P.cut};--join:${P.join};--wall:${fill[0]};--floor:${fill[1]}">
      <div class="pour-film">
        <video src="${FILM(fl, 'glide').video}" poster="${FILM(fl, 'glide').poster}" muted ${POUR[fl].arrive ? 'data-once' : 'loop'} playsinline preload="none"></video>
      </div>
      <div class="pour-still ${X > xi ? 'fade-left' : 'fade-right'} ${P.mX < .68 ? 'copy-below' : ''}">
        ${CUP[fl]
          ? `<video src="assets/video/${fl}-cup.mp4?v=7" poster="assets/video/${fl}-cup.jpg?v=7" muted playsinline preload="none" data-once ${POUR[fl].arrive ? 'data-after' : ''} aria-label="A thread of ${p.name} syrup falling into a glass of iced coffee"></video>`
          : `<img src="assets/p/pour-${fl}.webp" srcset="assets/s/pour-${fl}.webp 760w, assets/p/pour-${fl}.webp 2200w" sizes="(max-width: 760px) 210vw, 100vw"
          alt="A thread of ${p.name} syrup falling into a glass of iced coffee" loading="lazy">`}
        <div class="pour-copy">
          <h2 class="display" data-rv>${rvLines('Then into', 'the cup.')}</h2>
          <p>One 10 mL dose of ${p.name}, straight into hot or iced coffee.</p>
          <a class="arrow" href="#/rituals">Four drinks to make</a>
        </div>
      </div>
    </section>`; })(POUR[fl])}
    ${(d => {
      const [w, ...rest] = d.name.split(' ');
      const t = x => p.format === 'box' ? x : x.replace('Tear the sachet, pour and stir', 'Add one 10 mL dose and stir').replace('Tear the sachet and', 'Add one 10 mL dose and').replace('One sachet of', 'One 10 mL dose of');
      return `
    ${bar('The drink', [['All four drinks', '#/rituals']])}
    <section class="fm-row">
      <div class="about-shot" data-zoom="${d.img}" data-alt="${d.name}"><img ${pic(d.img, '(max-width: 760px) 100vw, 50vw')} alt="${d.name} made with NUFORM No. ${F.no} ${F.name}" loading="lazy"></div>
      <div class="fm-copy" style="background:${TINT[fl]}">
        <p class="eyebrow">Make it with No. ${F.no} ${F.name}</p>
        <h2 class="display drink-name" data-rv>${rvLines(w, rest.join(' '))}</h2>
        <div class="recipe">
          <div><p class="eyebrow">You need</p><ul class="need">${d.need.map(n => `<li>${t(n)}</li>`).join('')}</ul></div>
          <div><p class="eyebrow">Method</p><ol class="method">${d.steps.map(n => `<li>${t(n)}</li>`).join('')}</ol></div>
        </div>
      </div>
    </section>`; })(DRINKS.find(d => d.f === fl))}
    ${(q => `
    ${bar('Make it a set')}
    <section class="fm-row flip">
      <a class="about-shot" href="#/product/${q.id}"><img ${pic(q.image, '(max-width: 760px) 100vw, 50vw')} alt="NUFORM ${title(q)}" loading="lazy"></a>
      <div class="fm-copy">
        <h2 class="serif">${title(q)}</h2>
        <p>The same ${p.name} formula, ${q.format === 'bottle' ? 'in the 750 mL countertop bottle: seventy-five doses for the home coffee bar.' : 'as twenty single-dose sachets: one for every cup, wherever you take it.'}</p>
        <p class="muted">${q.sub} · ${money(q.price)}</p>
        <div class="quiz-actions">
          <button class="btn" type="button" data-add="${q.id}">Add to Bag</button>
          <a class="btn-outline" href="#/product/${q.id}">View Item</a>
        </div>
      </div>
    </section>`)(sibling(p, { format: p.format === 'box' ? 'bottle' : 'box' }))}
    ${p.format === 'bottle' ? pourerRow(true) : ''}
    <div class="buybar" data-buybar>
      <img src="assets/s/${p.image.split('/').pop()}" alt="">
      <div><strong>${title(p)}</strong><span class="muted">${p.sub}</span></div>
      <span class="buybar-price" data-plan-price>${money(p.price)}</span>
      <button class="btn" type="button" data-add="${p.id}" data-plan>Add to Bag</button>
    </div>
    ${bar('More from the Collection', [['Shop all', '#/collection']])}
    <section class="shelf flush">${[...PRODUCTS.filter(q => q.format === p.format && q !== p), sibling(p, { format: p.format === 'box' ? 'bottle' : 'box' })].map(card).join('')}</section>`;
  },

  pourer(p) {
    const shots = p.gallery.map(([src, alt]) => ({ src, alt }));
    return `
    <section class="stage stage-solo" style="--tint:${TINT.pourer}">
      <div class="stage-left">
      <div class="stage-media" data-shots>
        ${shots.map((m, k) => `<div class="shot ${k ? '' : 'on'}" data-zoom="${m.src}" data-alt="${m.alt}"><img ${pic(m.src, '(max-width: 1000px) 100vw, 56vw')} alt="${m.alt}" ${k ? 'loading="lazy"' : ''}></div>`).join('')}
        <div class="thumbs">
          ${shots.map((m, k) => `
            <button type="button" data-shot="${k}" aria-pressed="${!k}" aria-label="Show photo ${k + 1}">
              <img src="assets/s/${m.src.split('/').pop()}" alt="" loading="lazy">
            </button>`).join('')}
        </div>
      </div>
      </div>
      <div class="stage-info">
        <p class="pdp-crumbs"><a href="#/collection">Shop</a> / <a href="#/collection/bottle">Bottles</a> / Pourer</p>
        <div class="stage-head"><span class="serif stage-no">The Reusable</span>${heart(p)}</div>
        <h1 class="display stage-name">Speed<br>Pourer</h1>
        <p class="stage-sub">Food-grade stainless steel with weighted flap · For No. 01 – No. 04 glass bottles</p>
        <p class="stage-note">${p.notes}</p>
        <ul class="feats">
          ${POURER_FEATS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}
        </ul>
        <div class="buy-row">
          <div class="qty" aria-label="Quantity">
            <button type="button" data-qty="-1" aria-label="Decrease">−</button>
            <span data-qty-value>1</span>
            <button type="button" data-qty="1" aria-label="Increase">+</button>
          </div>
          <button class="btn" type="button" data-add="${p.id}" data-use-qty data-main-add data-price="${p.price}">Add to Bag<span data-add-total>&nbsp;— ${money(p.price)}</span></button>
        </div>
        <p class="stage-ing">One comes free with every 750 mL bottle. Buy it here on its own, for a second bottle or as a spare.</p>
      </div>
    </section>

    ${bar('Details', [['Shop bottles', '#/collection/bottle']])}
    <section class="pd" style="--tint:${TINT.pourer}">
      <div class="pd-nums">
        <h2 class="display" data-rv>${rvLines('Steel and silicone.', 'Nothing else.')}</h2>
        <ul class="pd-stats" data-rv>
          <li><b data-count="105">105<small>mm</small></b><span>Tall</span></li>
          <li><b data-count="28">28<small>mm</small></b><span>Across the seal</span></li>
          <li><b data-count="313">313<small>mm</small></b><span>Bottle with the pourer in</span></li>
          <li><b data-count="4">4</b><span>Flavours it fits</span></li>
        </ul>
      </div>
      <div class="pd-acc">
        ${[
          ['What it does', `<ol class="pd-steps">${POURER_FEATS.map(([t, d], i) => `<li><b>0${i + 1}</b><span>${t}. ${d}</span></li>`).join('')}</ol>`],
          ['Materials', `<table class="facts">
            <tr><td>Spout and tube</td><td>Stainless steel</td></tr>
            <tr><td>Flap</td><td>Self-closing, weighted</td></tr>
            <tr><td>Seal</td><td>Food-grade silicone</td></tr>
          </table>`],
          ['Fit', '<p>Made for the NUFORM 750 mL glass bottle, No. 01 to No. 04.</p><p>With the pourer in, the bottle stands 313 mm tall.</p>'],
          ['How to use', `<ol class="pd-steps">${p.use.map((u, i) => `<li><b>0${i + 1}</b><span>${u}</span></li>`).join('')}</ol>`],
          ['In the box', '<p>One reusable speed pourer.</p><p>Pourer 105 mm tall, 28 mm across the seal. Box 125 × 50 × 30 mm, matte uncoated board.</p>'],
          ['Shipping &amp; returns', '<p>We ship worldwide. Cost and delivery time are shown at checkout.</p><p>As a food product it cannot be returned. If an order arrives damaged or wrong, we replace or refund it.</p><p class="pd-links"><a class="arrow" href="#/shipping">Shipping</a><a class="arrow" href="#/returns">Returns</a><a class="arrow" href="#/faq">All questions</a></p>'],
        ].map(([t, body], i) => `<details name="pd" ${i ? '' : 'open'}><summary>${t}</summary><div class="pd-body">${body}</div></details>`).join('')}
      </div>
    </section>

    ${bar('On the bottle', [['Shop bottles', '#/collection/bottle']])}
    <section class="fm-row">
      <div class="about-shot" data-zoom="${shots[1].src}" data-alt="${shots[1].alt}"><img ${pic(shots[1].src, '(max-width: 760px) 100vw, 50vw')} alt="${shots[1].alt}" loading="lazy"></div>
      <div class="fm-copy" style="background:${TINT.pourer}">
        <p class="eyebrow">In place of the cap</p>
        <h2 class="display drink-name" data-rv>${rvLines('Tip.', 'Pour.', 'Set down.')}</h2>
        <p>The pourer takes the place of the screw cap on any of the four 750 mL bottles. Tip the bottle to pour. The weighted flap closes again when you set it down.</p>
        <p class="muted">Free with every 750 mL bottle · ${money(PRICES.bottle)}</p>
      </div>
    </section>

    ${bar('Free with every bottle', [['All bottles', '#/collection/bottle']])}
    <section class="shelf flush">${PRODUCTS.filter(q => q.format === 'bottle').map(card).join('')}</section>
    <div class="buybar" data-buybar>
      <img src="assets/s/${p.image.split('/').pop()}" alt="">
      <div><strong>${title(p)}</strong><span class="muted">${p.sub}</span></div>
      <span class="buybar-price">${money(p.price)}</span>
      <button class="btn" type="button" data-add="${p.id}">Add to Bag</button>
    </div>`;
  },

  formulation() {
    const fl = fmFlav, F = FLAVORS.find(x => x.id === fl), parts = fmParts(fl);
    return `
    <section class="fmx" data-fm data-fm-tint style="--tint:${TINT[fl]}">
      <div class="fmx-pic">
        <img data-fm-art ${fmArt(fl)} alt="A NUFORM No. ${F.no} ${F.name} sachet with monk fruit, water, ${F.name.toLowerCase()} and citric acid set around it">
        ${parts.map(([role, name], k) => `
          <button type="button" class="fmx-dot" data-fm-dot="${k}" style="left:${FMX[fl][k][0]}%;top:${FMX[fl][k][1]}%" aria-label="${role}: ${name}"><b>${k + 1}</b></button>`).join('')}
        <div class="fmx-pop" data-fm-pop aria-live="polite"></div>
        <p class="fmx-hint" aria-hidden="true">Tap a number to see what it is</p>
      </div>
      <div class="fmx-info">
        <p class="pdp-crumbs"><a href="#/">Home</a> / Formulation</p>
        <div class="stage-head"><span class="serif stage-no">Pure</span></div>
        <h1 class="display stage-name">Formulation</h1>
        <p class="stage-note">Four ingredients, nothing artificial. The same clean base sits under every flavour; only the extract changes.</p>

        <p class="stage-label">Flavour</p>
        <div class="swatches">
          ${FLAVORS.map(f => `
            <button type="button" class="swatch" data-fm-flav="${f.id}" style="--sw:${SWATCH[f.id]}" ${f.id === fl ? 'aria-current="true"' : ''} aria-label="Show the formula of No. ${f.no} ${f.name}"><i></i>${f.name}</button>`).join('')}
        </div>

        <p class="stage-label">In <span data-fm-name>No. ${F.no} ${F.name}</span></p>
        <ol class="fm-list" data-fm-list>
          ${parts.map(([role, name, line], k) => `
            <li><button type="button" data-fm-dot="${k}">
              <b>0${k + 1}</b>
              <span><small>${role}</small><em data-fm-row-name>${name}</em><i data-fm-row-line>${line}</i></span>
            </button></li>`).join('')}
        </ol>

        <div class="fm-actions">
          <a class="btn" data-fm-shop href="#/product/${fl}">Shop&nbsp;<span data-fm-name>No. ${F.no} ${F.name}</span></a>
          <a class="btn-outline" href="#/monk-fruit">What is monk fruit?</a>
        </div>
      </div>
    </section>

    ${bar('Per 10 mL dose', [['Questions', '#/faq']])}
    <section class="pd" data-fm-tint style="--tint:${TINT[fl]}">
      <div class="pd-nums">
        <h2 class="display" data-rv>${rvLines('Four ingredients.', 'Nothing else.')}</h2>
        <ul class="pd-stats" data-rv>
          <li><b>0</b><span>Calories</span></li>
          <li><b>0<small>g</small></b><span>Sugars</span></li>
          <li><b data-count="4">4</b><span>Ingredients</span></li>
          <li><b data-count="10">10<small>mL</small></b><span>One dose</span></li>
        </ul>
      </div>
      <div class="pd-acc">
        ${[
          ['Ingredients', `<p data-fm-ings>${ingredientsOf(byId(fl))}</p>`],
          ['Nutrition, per 10 mL', `<table class="facts">
            <tr><td>Calories</td><td>0</td></tr>
            <tr><td>Fat</td><td>0 g</td></tr>
            <tr><td>Carbohydrate</td><td>0 g</td></tr>
            <tr><td>Sugars</td><td>0 g</td></tr>
            <tr><td>Protein</td><td>0 g</td></tr>
            <tr><td>Sodium</td><td>0 mg</td></tr>
          </table>`],
          ['What is left out', '<p>No artificial fillers, no synthetic syrups and no high-fructose corn syrup.</p><p>No thickeners, no gums and no artificial stabilizers. No artificial preservatives.</p>'],
          ['The sweetness', `<p>${SPECS[0][2]}</p>${sweetLine() ? `<p>${sweetLine()}</p>` : ''}<p class="pd-links"><a class="arrow" href="#/monk-fruit">What is monk fruit?</a></p>`],
        ].map(([t, body], i) => `<details name="fm" ${i ? '' : 'open'}><summary>${t}</summary><div class="pd-body">${body}</div></details>`).join('')}
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">
      ${[0, 1].map(() => ['No Artificial Additives', 'Zero Glycemic Impact', '100% Natural Origin', 'Organic Monk Fruit', '10 mL Precision Dose'].map(t => `<span>${t}</span>`).join('')).join('')}
    </div></div>

    ${bar('One base, four extracts', [['The collection', '#/collection']])}
    <section class="about-flavs">
      ${FLAVORS.map(f => `
        <a class="about-flav" href="#/product/${f.id}" style="--tint:${TINT[f.id]}">
          <div class="about-flav-art"><img src="assets/f/${f.id}.webp?v=2" alt="NUFORM No. ${f.no} ${f.name} sachet with its ingredient" loading="lazy"></div>
          <p><b>No. ${f.no}</b>${f.name}</p>
          <small>${capFirst(EXTRACT[f.id])}. ${f.notes}</small>
        </a>`).join('')}
    </section>
    <a class="cta-band" href="#/collection">
      <span class="display">The collection</span>
      <span class="arrow">Four flavours, one formula</span>
    </a>`;
  },

  about() {
    const nums = [['4', 'Flavours'], ['10 mL', 'Per dose'], ['20', 'Sachets in a box'], ['75', 'Doses in a bottle']];
    const claims = ['No Artificial Additives', 'Zero Glycemic Impact', '100% Natural Origin', 'Organic Monk Fruit', '10 mL Precision Dose'];
    const points = [
      ['The dose', 'Measured for you', 'One 10 mL sachet sweetens a single coffee or matcha. Tear, pour, stir.'],
      ['The formula', 'Four ingredients', 'Organic monk fruit extract, filtered water, a natural flavour extract and a touch of citric acid. Nothing else.'],
      ['The object', 'Made to be left out', 'The vessel stays quiet and matte. The ingredient carries the drama. It belongs beside the espresso machine, where it is used.'],
      ['The range', 'Four flavours', 'Vanilla, Coconut, Pistachio and Caramel. One box each, no variety packs. Clean formulation is the baseline, not the headline.'],
    ];
    const shots = [
      // three colours, three views of the same thing: in the cup, in the box, in the formula (each crop keeps its subject whole)
      ['assets/p/pour-coconut.webp', 'A thread of coconut syrup falling into a glass of iced coffee', 'In the cup', '66% 50%'],
      ['assets/p/pistachio-box-inside.webp', 'The Pistachio carton with its front taken away, sachets and pistachios inside', 'In the box', '50% 58%'],
      ['assets/p/formula-caramel.webp', 'The Caramel sachet with monk fruit, water, caramel and citric acid around it', 'In the formula', '50% 50%'],
    ];
    const box = byId('vanilla'), bottle = byId('vanilla-bottle'), pourer = byId('pourer');
    const thumb = q => `assets/s/${q.image.split('/').pop()}`;
    const formats = [
      [box, '#/collection/box', '20 Sachets', 'Twenty single doses in a box. One 10 mL sachet sweetens a single coffee or matcha.', `${money(box.price)} · ${perCup(box)}`, 'Shop sachets'],
      [bottle, '#/collection/bottle', '750 mL Bottle', 'The same formula for the home coffee bar. Seventy-five 10 mL doses, with a speed pourer free in every order.', `${money(bottle.price)} · ${perCup(bottle)}`, 'Shop bottles'],
      [pourer, '#/product/pourer', 'The Speed Pourer', 'A stainless steel spout for the bottle. Free with every 750 mL bottle, and sold on its own.', money(pourer.price), 'View the pourer'],
    ];
    return `
    <section class="about-head">
      <div>
        <p class="eyebrow">About NUFORM</p>
        <h1 class="display" data-rv>${rvLines('Out of the', 'baking aisle.', 'Onto the', 'coffee bar.')}</h1>
      </div>
      <div class="about-intro">
        <p class="statement-sub" data-rv>NUFORM is a natural liquid sweetener for coffee and matcha, measured into single doses. It takes the sweetener out of the baking aisle and puts it beside the espresso machine, where it is used.</p>
        <nav class="about-links">
          <a class="arrow" href="#/collection">Shop the collection</a>
          <a class="arrow" href="#/formulation">Read the formulation</a>
          <a class="arrow" href="#/monk-fruit">What is monk fruit?</a>
        </nav>
      </div>
    </section>
    <section class="about-strip">
      ${shots.map(([src, alt, cap, pos]) => `
        <figure data-zoom="${src}" data-alt="${alt}">
          <div><img ${pic(src, '(max-width: 760px) 70vw, 33vw')} alt="${alt}" style="object-position:${pos}"></div>
          <figcaption>${cap}</figcaption>
        </figure>`).join('')}
    </section>

    ${bar('What we stand for', [['Questions', '#/faq']])}
    <section class="specs">
      ${points.map(([k, t, d], i) => `<article class="spec"><b>0${i + 1}</b><h3><small>${k}</small>${t}</h3><p>${d}</p></article>`).join('')}
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">
      ${[0, 1].map(() => claims.map(t => `<span>${t}</span>`).join('')).join('')}
    </div></div>

    ${bar('The flavours', [['Find your flavour', '#/find']])}
    <section class="about-flavs">
      ${FLAVORS.map(f => `
        <a class="about-flav" href="#/product/${f.id}" style="--tint:${TINT[f.id]}">
          <div class="about-flav-art"><img src="assets/f/${f.id}.webp?v=2" alt="NUFORM No. ${f.no} ${f.name} sachet with its ingredient" loading="lazy"></div>
          <p><b>No. ${f.no}</b>${f.name}</p>
          <small>${f.notes}</small>
        </a>`).join('')}
    </section>

    ${bar('In numbers')}
    <section class="fm-facts">${nums.map(([n, l]) => `<div class="fm-fact"><b>${n}</b><span>${l}</span></div>`).join('')}</section>

    ${bar('How it comes', [['The collection', '#/collection']])}
    <section class="about-formats">
      ${formats.map(([q, href, t, d, price, go]) => `
        <a class="about-format" href="${href}">
          <img src="${thumb(q)}" alt="" loading="lazy">
          <span class="about-format-name"><b>${t}</b><small>${price}</small></span>
          <span class="about-format-note">${d}</span>
          <span class="arrow">${go}</span>
        </a>`).join('')}
    </section>
    <a class="cta-band" href="#/collection">
      <span class="display">The collection</span>
      <span class="arrow">Four flavours, two formats</span>
    </a>`;
  },

  rituals() {
    return `
    ${banner({ title: ['Rituals'], sub: 'Four drinks, one for each flavour. Serving suggestions, not rules.', crumb: 'Rituals',
      src: 'assets/p/vanilla-bottle-wide.webp', alt: 'NUFORM No. 01 Vanilla bottle on a sunlit plaster ledge' })}
    ${DRINKS.map((d, i) => { const f = FLAVORS.find(x => x.id === d.f); return `
      ${bar(`No. ${f.no} ${f.name}`, [['20 Sachets', `#/product/${f.id}`], ['750 mL Bottle', `#/product/${f.id}-bottle`]])}
      <section class="fm-row ${i % 2 ? 'flip' : ''}">
        <div class="about-shot" data-zoom="${d.img}" data-alt="${d.name}"><img ${pic(d.img, '(max-width: 760px) 100vw, 50vw')} alt="${d.name} made with NUFORM No. ${f.no} ${f.name}" ${i ? 'loading="lazy"' : ''}></div>
        <div class="fm-copy" style="background:${TINT[f.id]}">
          <span class="serif fm-num" style="color:rgba(20,20,20,.28)">0${i + 1}</span>
          <h3>${d.name}</h3>
          <div class="recipe">
            <div><p class="eyebrow">You need</p><ul class="need">${d.need.map(n => `<li>${n}</li>`).join('')}</ul></div>
            <div><p class="eyebrow">Method</p><ol class="method">${d.steps.map(n => `<li>${n}</li>`).join('')}</ol></div>
          </div>
          <div class="quiz-actions">
            <button class="btn" type="button" data-add="${f.id}">Add the sachets</button>
            <a class="btn-outline" href="#/product/${f.id}">View Item</a>
          </div>
        </div>
      </section>`; }).join('')}
    <a class="cta-band" href="#/find">
      <span class="display">Find your flavour</span>
      <span class="arrow">Two questions</span>
    </a>`;
  },

  cafes() {
    const P = 'assets/p/';
    // the two formats, each with the photograph of it in use and the facts a café needs
    const duo = [
      ['Behind the bar', 'The 750 mL bottle', P + 'pourer-bar.webp', 'A NUFORM Vanilla bottle with the speed pourer fitted, beside an espresso machine',
        'One bottle on the counter, one measure per drink. The speed pourer closes itself between pours and comes free with every bottle.',
        [['Volume', '750 mL'], ['Doses', '75 × 10 mL'], ['Pourer', 'Included'], ['Height with the pourer', '313 mm']],
        ['See the bottles', '#/collection/bottle']],
      ['On the table', 'The 10 mL sachet', P + 'vanilla-box-cafe.webp', 'A NUFORM Vanilla carton and a sachet on a café table beside a coffee',
        'One sachet sweetens one drink. For the table, the condiment station or the takeaway bag. Nothing to pump and nothing to refill.',
        [['Carton', '20 sachets'], ['Dose', '10 mL each'], ['Opening', 'Tear notch'], ['Carton size', '225 × 125 × 70 mm']],
        ['See the sachets', '#/collection/box']],
    ];
    // which drink each flavour is suggested for (the same pairings the flavour finder uses)
    const menu = [
      ['vanilla', 'Lattes and flat whites', P + 'vanilla-bottle-cafe.webp'],
      ['coconut', 'Iced espresso', P + 'coconut-bottle-cafe.webp'],
      ['pistachio', 'Matcha', P + 'pistachio-bottle-bar.webp'],
      ['caramel', 'Dark roast', P + 'caramel-bottle-cafe.webp'],
    ];
    const cells = [
      ['One measured dose', '10 mL per drink, from the pourer or the sachet. Every cup is sweetened the same, whoever is on the bar.'],
      ['Hot or iced', 'It is already a liquid, so it goes straight into an iced espresso or a hot latte and stirs in.'],
      ['A clean counter', 'The weighted flap on the pourer closes between pours. Sachets tear at the notch, with no scissors.'],
    ];
    const field = (label, name, type = 'text', auto = '') =>
      `<label class="field"><span>${label}</span><input type="${type}" name="${name}" autocomplete="${auto}"></label>`;
    return `
    ${banner({ title: ['Cafés'], sub: 'NUFORM for the bar and the table.', crumb: 'Cafés', src: 'assets/p/wide-cafe.webp', side: 'mid',
      mpos: '100% 50%', alt: 'The four NUFORM bottles in a row on a terrazzo café counter' })}
    <section class="statement cf-statement">
      <h2 class="display" data-rv>${rvLines('The bottle', 'for the bar.', 'The sachet', 'for the table.')}</h2>
      <div class="cf-lead" data-rv>
        <p class="statement-sub">A natural liquid sweetener made for the coffee bar. It goes straight into hot or iced drinks, in one measured dose.</p>
        <a class="arrow" href="#enquire" data-cf-jump>Enquire about stocking NUFORM</a>
      </div>
    </section>
    ${bar('Two formats')}
    <section class="cf-duo">
      ${duo.map(([kick, h, src, alt, body, facts, [label, href]], i) => `
      <article class="cf-format">
        <a class="cf-shot" href="${href}"><img ${pic(src, '(max-width: 760px) 100vw, 34vw')} alt="${alt}" loading="lazy"></a>
        <div class="cf-format-copy">
          <p class="cf-kick"><b>0${i + 1}</b>${kick}</p>
          <h3 class="serif">${h}</h3>
          <p>${body}</p>
          <table class="facts"><tbody>${facts.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>
          <a class="arrow" href="${href}">${label}</a>
        </div>
      </article>`).join('')}
    </section>
    <section class="cf-stats-wrap">
      <ul class="cf-stats" data-rv>
        <li><b data-count="75">75</b><span>Doses in a bottle</span></li>
        <li><b data-count="10">10<small>mL</small></b><span>In every drink</span></li>
        <li><b data-count="4">4</b><span>Flavours</span></li>
        <li><b>0<small>g</small></b><span>Sugars</span></li>
      </ul>
    </section>
    ${bar('On the menu', [['All flavours', '#/collection']])}
    <section class="cf-menu">
      ${menu.map(([id, drink, src]) => { const f = FLAVORS.find(x => x.id === id); return `
      <a class="cf-flav" href="#/product/${id}-bottle">
        <div class="cf-flav-shot"><img ${pic(src, '(max-width: 760px) 50vw, 25vw')} alt="NUFORM No. ${f.no} ${f.name} bottle on a café counter" loading="lazy"></div>
        <p class="cf-kick"><b>${f.no}</b>${f.name}</p>
        <p class="cf-for">For ${drink.toLowerCase()}</p>
      </a>`; }).join('')}
    </section>
    ${bar('Why it works on a bar')}
    <section class="specs three">
      ${cells.map(([h, b], i) => `<article class="spec"><b>0${i + 1}</b><h3>${h}</h3><p>${b}</p></article>`).join('')}
    </section>
    ${bar('Stock NUFORM')}
    <section class="fm-row cf-enquire" id="enquire">
      <div class="about-shot" data-zoom="assets/p/caramel-bottle-bar.webp" data-alt="NUFORM Caramel bottle beside an espresso machine"><img ${pic('assets/p/caramel-bottle-bar.webp', '(max-width: 760px) 100vw, 50vw')} alt="NUFORM No. 04 Caramel bottle beside an espresso machine" loading="lazy"></div>
      <div class="fm-copy">
        <h2 class="serif">Enquire</h2>
        <p>Tell us about your café and what you would like to pour. We will come back to you.</p>
        <form class="enquiry" data-enquiry novalidate>
          ${field('Café name', 'cafe', 'text', 'organization')}
          <div class="field-row">${field('Your name', 'name', 'text', 'name')}${field('City', 'city', 'text', 'address-level2')}</div>
          ${field('Email', 'email', 'email', 'email')}
          <fieldset class="cf-pick"><legend>Interested in</legend>
            ${['Bottles', 'Sachets', 'Both'].map((t, i) => `<label><input type="radio" name="interest" value="${t}" ${i === 2 ? 'checked' : ''}><span>${t}</span></label>`).join('')}
          </fieldset>
          <label class="field"><span>Message</span><textarea name="message" rows="4"></textarea></label>
          <button class="btn" type="submit">Send enquiry</button>
          <p class="form-note" data-enquiry-note hidden>Your email app should open with the enquiry ready to send. If it does not, write to ${mailLink('Wholesale', EMAIL_INFO)}.</p>
        </form>
      </div>
    </section>`;
  },

  'still-life'() {
    const P = 'assets/p/';
    const figs = [
      [P + 'coconut-box-wide.webp', 'Coconut carton on a plaster ledge', 'No. 02, late afternoon', true],
      [P + 'caramel-box-lacquer.webp', 'Caramel carton on a dark lacquer stage', 'No. 04, lacquer'],
      [P + 'coconut-box-snow.webp', 'Coconut carton in falling coconut flakes', 'No. 02, snowfall'],
      [P + 'pistachio-bottle-cove.webp', 'Pistachio bottle in a green cove', 'No. 03, green cove'],
      [P + 'vanilla-bottle-row.webp', 'A row of seven Vanilla bottles', 'No. 01, procession'],
      [P + 'pistachio-bottle-wide.webp', 'Pistachio bottle on a plaster ledge', 'No. 03, late afternoon', true],
      [P + 'caramel-bottle-bar.webp', 'Caramel bottle on a home coffee bar', 'No. 04, coffee bar'],
      [P + 'vanilla-box-flat.webp', 'Vanilla carton and sachets on linen', 'No. 01, flat lay'],
      ['assets/plinth.webp', 'Coconut carton on a travertine plinth', 'No. 02, plinth study'],
      [P + 'pistachio-box-studio.webp', 'Pistachio carton on stone', 'No. 03, studio'],
      [P + 'caramel-bottle-wide.webp', 'Caramel bottle on a plaster ledge', 'No. 04, late afternoon', true],
      [P + 'coconut-bottle-stone.webp', 'Coconut bottle on limestone', 'No. 02, limestone'],
      [P + 'vanilla-bottle-cafe.webp', 'Vanilla bottle on a cafe counter', 'No. 01, cafe counter'],
    ];

    return `
    ${banner({ title: ['Still Life'], sub: 'Visual archive 01. Four flavours, photographed and filmed.', crumb: 'Still Life',
      ...FILM('pistachio', 'glide') })}
    ${bar('Films', [['Photographs', '#/still-life', 'photographs']])}
    <section class="films">
      ${Object.keys(FILM_NAMES).map(k => `
        <figure>
          <video src="assets/video/${k}.mp4?v=${FILM_V[k] || 4}" poster="assets/video/${k}.jpg${FILM_V[k] ? '?v=' + FILM_V[k] : ''}" muted loop playsinline preload="none"></video>
          <figcaption class="tile-pad">${FILM_NAMES[k]}</figcaption>
        </figure>`).join('')}
    </section>
    ${bar('Photographs', [], 'photographs')}
    <section class="shelf flush">
      ${figs.map(([src, alt, cap, wide]) => `
        <figure class="card ${wide ? 'span-2' : ''}">
          <div class="tile-media" data-zoom="${src}" data-alt="${alt}"><img ${pic(src, wide ? WIDE_SIZES : CARD_SIZES)} alt="${alt}" loading="lazy"></div>
          <figcaption class="tile-pad">${cap}</figcaption>
        </figure>`).join('')}
    </section>`;
  },

  find(arg, skip = '') {   // skip: the pop-up's own way out, set beside the link under the answers
    const step = !quiz.cup ? 'cup' : !quiz.pace ? 'pace' : null;
    if (step) {
      const [l1, l2, opts] = QUIZ[step];
      return `
      <section class="quiz">
        <p class="quiz-count">Find your flavour — ${step === 'cup' ? 1 : 2} / 2</p>
        <h1 class="display" data-rv>${rvLines(l1, l2)}</h1>
        <div class="quiz-opts">
          ${opts.map(([label, v], i) => `
            <button type="button" data-quiz="${step}:${v}" ${step === 'cup' ? `style="--tint:${TINT[v]}"` : ''}><small>0${i + 1}</small>${label}</button>`).join('')}
        </div>
        <div class="quiz-foot">${step === 'cup' ? '<a class="link" href="#/search">Search instead</a>' : '<button type="button" class="link" data-quiz-reset>Start again</button>'}${skip}</div>
      </section>`;
    }
    const f = FLAVORS.find(x => x.id === quiz.cup);
    const p = byId(quiz.pace === 'box' ? f.id : f.id + '-bottle');
    return `
    <section class="quiz-result" style="background:${TINT[f.id]}">
      <div class="quiz-art">
        <img src="assets/f/${f.id}.webp?v=2" alt="NUFORM No. ${f.no} ${f.name} sachet with its ingredient">
      </div>
      <div class="quiz-copy">
        <p class="quiz-count">Your flavour</p>
        <h1 class="display" data-rv>${rvLines('No. ' + f.no, f.name)}</h1>
        <p>${f.notes}</p>
        <p class="quiz-pick">${quiz.pace === 'box' ? 'In sachets: twenty single doses in a box.' : 'In the bottle: 750 mL, seventy-five doses, with a free pourer.'} ${money(p.price)}</p>
        <div class="quiz-actions">
          <button class="btn" type="button" data-add="${p.id}">Add to Bag</button>
          <a class="btn-outline" href="#/product/${p.id}">View Item</a>
        </div>
        <div class="quiz-foot"><button type="button" class="link" data-quiz-reset>Start again</button>${skip}</div>
      </div>
    </section>`;
  },

  wishlist() {
    const list = PRODUCTS.filter(p => wish.has(p.id));
    return `
    ${pageHead('Wishlist', list.length ? 'The pieces you have saved.' : 'Nothing saved yet. Tap the heart on any product to keep it here.')}
    ${list.length
      ? `<section class="shelf flush">${list.map(card).join('')}</section>`
      : `<section class="empty" style="padding-top:0"><a class="btn-outline" href="#/collection">View the Collection</a></section>`}`;
  },

  search() {
    return `
    <section class="search">
      <label class="search-row">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500L21 21"/></svg>
        <input type="search" data-search-input placeholder="Find your flavour" autocomplete="off" aria-label="Search products">
      </label>
      <p class="crumbs" data-search-count></p>
    </section>
    <section class="shelf flush" data-search-results></section>`;
  },

  checkout() {
    const lines = cart.lines();
    if (!lines.length) return `
      <section class="empty">
        <h1 class="serif">Your bag is empty</h1>
        <a class="btn-outline" href="#/collection">View the Collection</a>
      </section>`;
    const v = co.v;
    const field = (label, name, type = 'text', auto = '') =>
      `<label class="field"><span>${label}</span><input type="${type}" name="${name}" autocomplete="${auto}" value="${escHTML(v[name] || '')}" data-co-field="${label}"><em class="field-err" hidden></em></label>`;
    const ship = k => SHIP.find(x => x[0] === k) || SHIP[0];
    // each step: its title, the one-line summary shown once it is done, its fields, and its button
    const STEPS = [
      ['Contact', escHTML(v.email || ''),
        `${field('Email', 'email', 'email', 'email')}
         <p class="form-note">For your order confirmation and delivery updates.</p>`, 'Continue to delivery'],
      ['Delivery address', escHTML([[v.given, v.family].filter(Boolean).join(' '), v.address, [v.city, v.postal].filter(Boolean).join(' '), v.country].filter(Boolean).join(', ')),
        `<div class="field-row">${field('First name', 'given', 'text', 'given-name')}${field('Last name', 'family', 'text', 'family-name')}</div>
         ${field('Address', 'address', 'text', 'address-line1')}
         <div class="field-row">${field('City', 'city', 'text', 'address-level2')}${field('Postal code', 'postal', 'text', 'postal-code')}</div>
         <div class="field-row">${field('Province / State', 'region', 'text', 'address-level1')}${field('Country', 'country', 'text', 'country-name')}</div>`, 'Continue to shipping'],
      ['Shipping method', ship(co.ship)[1],
        `<div class="co-ships">${SHIP.map(([k, l, d]) => `
           <label class="co-ship"><input type="radio" name="ship" value="${k}" ${co.ship === k ? 'checked' : ''}><span><b>${l}</b><small>${d}</small></span><em>At payment</em></label>`).join('')}
         </div>`, 'Continue to payment'],
    ];
    const at = Math.min(co.step, 4), pct = n => Math.round((n - 1) / 3 * 100);
    const from = pct(Math.min(co.shown || at, 4));
    co.shown = at;
    const subs = lines.filter(l => l.every);
    const saved = subs.reduce((a, l) => a + l.qty * (l.p.price - l.price), 0);
    const total = cart.subtotal(), moved = co.total !== undefined && co.total !== total;
    co.total = total;
    return `
    <section class="page-head co-head">
      <h1 class="serif">Checkout</h1>
      <ol class="co-progress" style="--from:${from}%;--to:${pct(at)}%" aria-label="Checkout progress">
        ${['Contact', 'Delivery', 'Shipping', 'Payment'].map((l, i) => `<li class="${i + 1 < at ? 'done' : i + 1 === at ? 'on' : ''}"><b>0${i + 1}</b>${l}</li>`).join('')}
      </ol>
    </section>
    <section class="checkout">
      <form class="checkout-form co" data-checkout novalidate>
        ${STEPS.map(([title, sum, body, cta], i) => { const n = i + 1, open = co.step === n, done = co.done >= n && !open; return `
        <section class="co-step ${open ? 'on' : ''} ${done ? 'done' : ''}">
          <header>
            <b>${done ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>` : '0' + n}</b>
            <h2>${title}</h2>
            ${done ? `<span class="co-sum">${sum}</span><button type="button" class="link" data-co-edit="${n}">Edit</button>` : ''}
          </header>
          ${open ? `<div class="co-body">${body}<button class="btn" type="button" data-co-next="${n}">${cta}</button></div>` : ''}
        </section>`; }).join('')}
        <section class="co-step ${co.step === 4 ? 'on' : ''}">
          <header><b>04</b><h2>Payment</h2></header>
          ${co.step === 4 ? `<div class="co-body">
            <p class="co-pay">Payment is not connected yet, so no order has been placed and nothing has been charged.</p>
            <p class="form-note">The details you entered stay on this page. They have not been sent anywhere.</p>
          </div>` : ''}
        </section>
      </form>
      <aside class="summary co-summary">
        <h2>Your bag <span>(${cart.count()})</span></h2>
        <div>${lines.map(l => lineHTML(l, true)).join('')}${giftHTML()}</div>
        <div class="total-row"><span>Subtotal</span><span>${money(total)}</span></div>
        ${saved ? `<div class="total-row muted"><span>Subscription saving</span><span>−${money(saved)}</span></div>` : ''}
        <div class="total-row muted"><span>Shipping</span><span>${ship(co.ship)[1]}, at payment</span></div>
        <div class="total-row grand ${moved ? 'bump' : ''}"><span>Total</span><span>${money(total)}</span></div>
        ${subs.length ? `<p class="form-note">Subscriptions renew at the price shown on the schedule you chose. Skip or cancel anytime.</p>` : ''}
        <ul class="co-notes">
          <li>Ships worldwide</li>
          <li>A free pourer with every 750 mL bottle</li>
          <li>Damaged or wrong orders replaced or refunded</li>
        </ul>
        <a class="arrow" href="#/collection">Keep shopping</a>
      </aside>
    </section>`;
  },

  faq() {
    return `
    ${pageHead('Questions', 'Short answers about the product, using it, subscriptions and orders.')}
    <section class="faq">
      ${FAQ().map(([g, items]) => `
        <div class="faq-group">
          <h2 class="display">${g}</h2>
          <div class="pd-acc">${items.map(([q, a]) => `<details><summary>${q}</summary><div class="pd-body">${a}</div></details>`).join('')}</div>
        </div>`).join('')}
    </section>
    ${bar('Something else?', [['Shipping', '#/shipping'], ['Returns', '#/returns'], ['Contact', '#/contact']])}`;
  },

  'monk-fruit'() {
    return `
    ${banner({ title: ['What is', 'monk fruit?'], sub: 'The small green fruit that makes NUFORM sweet.', crumb: 'Formulation / Monk fruit',
      src: 'assets/p/ing-monkfruit.webp', pos: '50% 30%', mpos: '50% 30%', alt: 'Monk fruit, whole and cut in half' })}
    <section class="statement">
      <p class="display" data-rv>${rvLines('Sweet,', 'without', 'the sugar.')}</p>
      <p class="statement-sub" data-rv>Monk fruit, also called luo han guo, is a small round gourd that grows on vines in the hills of southern China. It has been dried and brewed there for centuries.</p>
    </section>
    ${bar('How it works', [['Read the formulation', '#/formulation']])}
    <section class="specs three">
      <article class="spec"><b>01</b><h3><small>The fruit</small>A green gourd</h3><p>Small enough to sit in the palm of a hand, with a thin shell and sweet pulp. It is picked ripe and its juice is pressed and filtered into an extract.</p></article>
      <article class="spec"><b>02</b><h3><small>The sweetness</small>Not sugar</h3><p>The sweet taste comes from natural compounds in the fruit called mogrosides. They are far sweeter than sugar, so very little is needed.</p></article>
      <article class="spec"><b>03</b><h3><small>In the cup</small>Nothing to count</h3><p>A 10 mL dose of NUFORM has 0 calories and 0 g of sugar. ${sweetLine()}</p></article>
    </section>
    ${bar('In NUFORM', [['Shop the collection', '#/collection']])}
    <section class="fm-row flip">
      <div class="about-shot" data-zoom="assets/p/wide-ingredients.webp" data-alt="The ingredients"><img ${pic('assets/p/wide-ingredients.webp', '(max-width: 760px) 100vw, 50vw')} alt="Monk fruit with vanilla, coconut, pistachio and caramel" loading="lazy"></div>
      <div class="fm-copy">
        <h2 class="serif">Four ingredients</h2>
        <p>Organic monk fruit extract, filtered water, a natural flavour extract and a touch of citric acid. Nothing else.</p>
        <a class="arrow" href="#/formulation">Read the formulation</a>
        <a class="arrow" href="#/faq">Questions</a>
      </div>
    </section>`;
  },

  shipping() { return policyPage('shipping'); },
  returns() { return policyPage('returns'); },
  privacy() { return policyPage('privacy'); },
  terms() { return policyPage('terms'); },
  contact() { return policyPage('contact'); },

  notFound() {
    return `
    <section class="empty">
      <h1 class="serif">Not found</h1>
      <a class="btn-outline" href="#/">Return Home</a>
    </section>`;
  },
};

// ---------- Box cards: the lens ----------
// Move the cursor over a box and a round window opens under it that looks inside: the same photograph with the
// carton's front taken away, its sachets and its ingredient showing (assets/p/<flavour>-box-inside.webp, laid exactly
// over the card photograph by inside_to_site.py). The first version showed the flavour's film in the window; the user
// liked the idea, not the result, and asked to "see the inside of the product like the ingredient".
// Bottles too: the same photograph with the paper label gone, the ingredient held in the syrup (inside_bottles_to_site.py).
const LENS = { vanilla: 1, coconut: 1, pistachio: 1, caramel: 1, 'vanilla-bottle': 1, 'coconut-bottle': 1, 'pistachio-bottle': 1, 'caramel-bottle': 1 };
const lensFile = id => (id.endsWith('-bottle') ? id : id + '-box') + '-inside.webp?v=1';
const lensSrc = id => `src="assets/p/${lensFile(id)}" srcset="assets/s/${lensFile(id)} 760w, assets/p/${lensFile(id)} 1500w" sizes="${CARD_SIZES}"`;
function initLens() {
  if (!REVEAL || !matchMedia('(hover: hover)').matches) return;
  $$('[data-lens]').forEach(el => {
    const win = document.createElement('span');
    win.className = 'lens';
    win.setAttribute('aria-hidden', 'true');
    el.appendChild(win);
    let made = false, raf = 0, x = 0, y = 0, r = 0, tx = 0, ty = 0, tr = 0;
    const draw = () => {
      x += (tx - x) * .2; y += (ty - y) * .2; r += (tr - r) * .14;
      win.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      if (tr === 0 && r < .6) { r = 0; win.style.clipPath = 'circle(0px at 0px 0px)'; raf = 0; return; }
      raf = requestAnimationFrame(draw);
    };
    const at = e => { const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; return b; };
    el.addEventListener('mouseenter', e => {
      if (!made) { win.innerHTML = `<img ${lensSrc(el.dataset.lens)} alt="">`; made = true; }
      const b = at(e);
      x = tx; y = ty; tr = b.width * .3;
      if (!raf) raf = requestAnimationFrame(draw);
    });
    el.addEventListener('mousemove', at);
    el.addEventListener('mouseleave', () => { tr = 0; });
  });
}

// ---------- Hover animation: the carton opening, frame by frame ----------
const ANIM = { frames: 32, fps: 7, path: n => `assets/open/${String(n).padStart(2, '0')}.png?v=6` };
let animCache = null;
const loadFrames = () => animCache || (animCache = Promise.all(
  Array.from({ length: ANIM.frames }, (_, i) => new Promise(res => {
    const im = new Image();
    im.onload = im.onerror = () => res(im);
    im.src = ANIM.path(i + 1);
  }))));

function initAnim() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canHover = matchMedia('(hover: hover)').matches;
  $$('[data-open-anim]').forEach(el => {
    const img = document.createElement('img');
    img.className = 'anim-frame';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    el.appendChild(img);
    let frame = 0, dir = 0, timer = null, ready = false;

    const show = () => { img.src = ANIM.path(frame + 1); };
    const stop = () => { clearInterval(timer); timer = null; };
    const tick = () => {
      frame += dir;
      if (frame >= ANIM.frames - 1) { frame = ANIM.frames - 1; stop(); }
      if (frame <= 0) { frame = 0; stop(); el.classList.remove('is-playing'); }
      show();
    };
    const play = async d => {
      dir = d;
      if (!ready) { await loadFrames(); ready = true; if (dir !== d) return; }
      if (d > 0) { show(); el.classList.add('is-playing'); }
      stop();
      // forward at the slow, stepped rate; rewind three times faster
      timer = setInterval(tick, 1000 / (d > 0 ? ANIM.fps : ANIM.fps * 3));
    };

    if (canHover) {
      el.addEventListener('mouseenter', () => play(1));
      el.addEventListener('mouseleave', () => play(-1));
    } else {
      // touch: play once when the product scrolls into view
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) { play(1); obs.disconnect(); }
      }, { threshold: 0.7 }).observe(el);
    }
  });
}

// ---------- Search ----------
function runSearch() {
  const box = $('[data-search-results]');
  if (!box) return;
  const words = $('[data-search-input]').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = p => `${p.title} ${p.name} ${p.no} ${p.notes} ${p.sub} ${{ box: 'sachets sachet box packets carton', bottle: 'bottle bottles', pourer: 'pourer spout accessory steel' }[p.format]}`.toLowerCase();
  const list = PRODUCTS.filter(p => words.every(w => hay(p).includes(w)));
  box.innerHTML = list.map(card).join('');
  $('[data-search-count]').textContent = list.length
    ? `${words.length ? 'Results' : 'All products'} (${list.length})`
    : 'Nothing matches. Try a flavour, "sachets", "bottle" or "pourer".';
  initAnim(); initLens(); initReveal();
}

// ---------- Scroll reveal ----------
// Things fade up as they enter the screen. Measured directly on scroll so nothing can be left hidden.
const REVEAL = !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (REVEAL) document.documentElement.classList.add('reveal-on');
function reveal() {
  $$('.shelf > *:not(.in), [data-rv]:not(.in)').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight * 0.94) { el.classList.add('in'); $$('[data-count]', el).forEach(countUp); }
  });
}
function countUp(b) {
  const to = +b.dataset.count, t0 = performance.now(), dur = 700 + to * 14;
  if (!to || b.dataset.counted) return;
  b.dataset.counted = 1;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur);
    b.firstChild.nodeValue = Math.round(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  step(t0);
}
function initReveal() {
  if (!REVEAL) return;
  requestAnimationFrame(reveal);
  setTimeout(reveal, 250);
}

// ---------- Oversized wordmark on the home hero, handing over to the header on scroll ----------
function updateTop() {
  const home = !location.hash.replace(/^#\/?/, '');
  document.body.classList.toggle('is-home', home);
  document.body.classList.toggle('home-top', home && scrollY < 90);
}

// ---------- Films below the fold only play while they are on screen ----------
function syncVideos() {
  if (!REVEAL) return;
  $$('#app video').forEach(v => {
    if (v.closest('.hero') || v.closest('.shot:not(.on)')) return;
    const r = v.getBoundingClientRect();
    // a film that plays once (the syrup stirring into the cup) waits until its glass is well into view, then holds its last frame
    if (v.hasAttribute('data-after')) return;         // started by updatePour, when the film above delivers its thread
    if (v.hasAttribute('data-once')) {
      if (v.paused && !v.ended && r.bottom > 0 && r.top + r.height * .6 < innerHeight) v.play().catch(() => {});
      return;
    }
    const on = r.bottom > 0 && r.top < innerHeight;
    if (on && v.paused) v.play().catch(() => {}); else if (!on && !v.paused) v.pause();
  });
}

// ---------- 3D viewer: the engine (about 2 MB) is only fetched when a viewer is about to scroll into view ----------
const v3dWin = sec => { const f = $('iframe', sec); return f && f.contentWindow && f.contentWindow.nuform ? f.contentWindow : null; };
function mountV3d(sec) {
  if ($('iframe', sec)) return;
  const f = document.createElement('iframe');
  f.title = 'NUFORM packaging model. Drag to turn it.';
  f.src = `3d/?p=${sec.dataset.p}&f=${sec.dataset.f}&bg=${setCol(sec.dataset.p, sec.dataset.f).slice(1)}${REVEAL ? '' : '&spin=0'}${sec.dataset.zoom ? '&zoom=' + sec.dataset.zoom : ''}&v=4`;
  $('[data-v3d-frame]', sec).appendChild(f);
}
// fetch the engine ahead of need, once, at low priority
let warmed = false;
function warm3d() {
  if (warmed) return;
  warmed = true;
  ['3d/nuform3d.js?v=2', '3d/art.js?v=2', '3d/fonts.css?v=2'].forEach(h => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = h; document.head.appendChild(l); });
}
function initV3d() {
  $$('[data-v3d]').forEach(sec => {
    if ($('iframe', sec)) return;
    const r = sec.getBoundingClientRect();
    if (r.top < innerHeight + 700 && r.bottom > -700) mountV3d(sec);
  });
}
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data || !e.data.nuform3d) return;
  const sec = $$('[data-v3d]').find(x => { const f = $('iframe', x); return f && f.contentWindow === e.source; });
  if (!sec) return;
  if (e.data.type === 'ready') {
    sec.classList.add('ready');
    // a choice made while the engine was still loading
    const w = v3dWin(sec);
    if (w && (sec.dataset.p !== e.data.product || sec.dataset.f !== e.data.flavour)) { w.pick(sec.dataset.p, sec.dataset.f); w.tint(setCol(sec.dataset.p, sec.dataset.f)); }
  }
  if (e.data.type === 'touched') sec.classList.add('touched');
  if (e.data.type === 'error') { const l = $('[data-v3d-load]', sec); if (l) l.textContent = 'This view is not available on this device'; sec.classList.add('failed'); }
});
function v3dClick(t) {
  const sec = t.closest('[data-v3d]'), w = v3dWin(sec);
  const press = (sel, on) => $$(sel, sec).forEach(b => b.setAttribute('aria-pressed', on(b)));
  if (t.dataset.v3dView) {
    press('[data-v3d-view]', b => b === t);
    if (w) w.view(t.dataset.v3dView);
    return;
  }
  if (t.hasAttribute('data-v3d-dims')) {
    const on = t.getAttribute('aria-pressed') !== 'true';
    t.setAttribute('aria-pressed', on);
    if (w) w.nuform.setDims(on);
    return;
  }
  if (t.dataset.v3dFlav) sec.dataset.f = t.dataset.v3dFlav;
  if (t.dataset.v3dProd) sec.dataset.p = t.dataset.v3dProd;
  press('[data-v3d-flav]', b => b.dataset.v3dFlav === sec.dataset.f);
  press('[data-v3d-prod]', b => b.dataset.v3dProd === sec.dataset.p);
  sec.style.setProperty('--set', setCol(sec.dataset.p, sec.dataset.f));
  const link = $('[data-v3d-link]', sec);
  if (link) link.href = sec.dataset.p === 'pourer' ? '#/product/pourer' : `#/product/${sec.dataset.f}${sec.dataset.p === 'bottle' ? '-bottle' : ''}`;
  mountV3d(sec);
  if (w) { w.pick(sec.dataset.p, sec.dataset.f); w.tint(setCol(sec.dataset.p, sec.dataset.f)); }
}

// ---------- Hero films: fill the screen with the carton dead centre ----------
function fitHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const cw = hero.clientWidth, ch = hero.clientHeight, a = 16 / 9, cover = Math.max(cw, ch * a);
  // upright screens show the tall film at full width, placed so the scene sits low with a strip of floor under it
  const whole = hero.dataset.tall === '1';
  $$('.slide', hero).forEach((el, i) => {
    const v = $('video', el), c = CARTON_X[HERO[i].id] || .5;
    if (whole) {
      const k = cw / TALL.w, vh = TALL.h * k, floor = Math.max(ch * .17, 96);
      const top = Math.max(ch - vh, Math.min(0, ch - floor - TALL.y1 * k));
      return Object.assign(v.style, { width: cw + 'px', height: vh + 'px', left: '0px', top: top + 'px' });
    }
    const need = cw / (2 * Math.min(c, 1 - c));                 // how wide the film must be for the carton to reach the centre
    const w = Math.min(Math.max(cover, need), cover * 1.28), h = w / a;
    // the wordmark is centred on the window, scrollbar included, so the carton aims for the same line
    const mid = cw / 2 + (innerWidth - document.documentElement.clientWidth) / 2;
    const left = Math.min(0, Math.max(cw - w, mid - c * w));
    Object.assign(v.style, { width: w + 'px', height: h + 'px', left: left + 'px', top: (ch - h) / 2 + 'px' });
  });
}
addEventListener('resize', () => {
  // turning a phone or tablet changes which film fits: draw the home page again with the other one
  const hero = $('[data-hero]');
  if (hero && (hero.dataset.tall === '1') !== heroTall()) return route(false);
  fitHero();
});

// ---------- Product page: the syrup thread leaves the film and falls into a glass of coffee ----------
let pourRaf = 0;
function updatePour() {
  const phone = pourPhone();
  document.querySelectorAll('[data-pour]').forEach(sec => {
    const film = $('.pour-film', sec);
    const fr = film.getBoundingClientRect();
    if (fr.bottom < -200 || fr.top > innerHeight + 200) return;
    const P = POUR[sec.dataset.pour], v = $('video', film);
    const z = phone ? P.mz : 1 + pourDrift(P), X = phone ? P.mX : pourX(P);
    // the camera glides, so the film is slid the other way: the falling thread stays at one spot on the page
    let t = v.duration ? v.currentTime / v.duration : 0;
    if (P.pp) t = 1 - Math.abs(2 * t - 1);          // a film that plays out and back: the camera's drift turns round half way
    v.style.transform = `translateX(${(film.clientWidth * (X - (P.x0 + (P.x1 - P.x0) * t) * z)).toFixed(1)}px)`;
    if (P.arrive) {
      const cup = $('.pour-still video', sec);
      if (cup && v.currentTime > 0 && cup.preload === 'none') cup.preload = 'auto';        // have it ready before it is needed
      if (cup && cup.paused && !cup.ended && (v.currentTime >= P.arrive - .08 || v.ended)) cup.play().catch(() => {});
    }
  });
  // the collection's cascade: its tabs show which flavour is on screen
  const tabs = $('[data-casc-tabs]');
  if (!tabs) return;
  let on = '';
  document.querySelectorAll('.casc').forEach(sec => {
    const r = sec.getBoundingClientRect();
    if (r.top <= innerHeight * .5 && r.bottom > innerHeight * .5) on = sec.dataset.pour;
  });
  if (tabs.dataset.on === on) return;
  tabs.dataset.on = on;
  tabs.querySelectorAll('[data-casc-tab]').forEach(b => b.toggleAttribute('aria-current', b.dataset.cascTab === on));
}
function initPour() {
  cancelAnimationFrame(pourRaf);
  if (!$('[data-pour]')) return;
  const tick = () => { updatePour(); pourRaf = requestAnimationFrame(tick); };
  tick();
}

// ---------- Product page: one stage, many shots ----------
function showShot(i) {
  $$('[data-shots] .shot').forEach((el, k) => {
    el.classList.toggle('on', k === i);
    const v = $('video', el);
    if (!v) return;
    if (k === i) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  });
  $$('[data-shot]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  // keep the chosen thumbnail in view when the row scrolls sideways
  const b = $(`[data-shot="${i}"]`), row = b && b.parentElement;
  if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
}
// a sideways swipe on the photo moves to the next or previous one
let swipe = null, swipedAt = 0;
document.addEventListener('touchstart', e => {
  const on = e.target.closest && e.target.closest('[data-shots] .shot, [data-hero]');
  swipe = on && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, hero: on.matches('[data-hero]') } : null;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, hero = swipe.hero;
  swipe = null;
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
  if (hero) {
    swipedAt = Date.now();
    showSlide($$('[data-hero] .slide').findIndex(el => el.classList.contains('on')) + (dx < 0 ? 1 : -1));
    return armHero();
  }
  const shots = $$('[data-shots] .shot'), at = shots.findIndex(el => el.classList.contains('on'));
  const next = Math.max(0, Math.min(shots.length - 1, at + (dx < 0 ? 1 : -1)));
  swipedAt = Date.now();
  if (next !== at) showShot(next);
}, { passive: true });

// ---------- Phone menu ----------
const menu = $('[data-menu]');
function openMenu() { menu.hidden = false; document.body.classList.add('locked'); }
function closeMenu() { if (menu.hidden) return; menu.hidden = true; if (welcome.hidden) document.body.classList.remove('locked'); }

let ritualCache = null;
const loadRitual = () => ritualCache || (ritualCache = Promise.all(
  Array.from({ length: ANIM.frames }, (_, i) => new Promise(res => {
    const im = new Image();
    im.onload = im.onerror = () => res(im);
    im.src = RITUAL_SRC(i + 1);
  }))));

// ---------- The ritual: scrolling scrubs through the 32 rendered frames ----------
let ritualFrame = -1;
function updateRitual() {
  const sec = $('[data-ritual]');
  if (!sec) return;
  const r = sec.getBoundingClientRect();
  if (r.top > innerHeight * 2 || r.bottom < -innerHeight) return;
  loadRitual();
  const stick = $('.ritual-stick', sec);
  const top = parseFloat(getComputedStyle(stick).top) || 0;
  const p = Math.min(1, Math.max(0, (top - r.top) / Math.max(1, r.height - stick.offsetHeight)));
  const frame = Math.round(p * (ANIM.frames - 1));
  $('[data-ritual-bar]', sec).style.transform = `scaleX(${p})`;
  if (frame === ritualFrame) return;
  ritualFrame = frame;
  $('[data-ritual-img]', sec).src = RITUAL_SRC(frame + 1);
  const step = RITUAL.reduce((acc, [from], i) => (frame >= from ? i : acc), 0);
  $$('.ritual-steps li', sec).forEach((li, i) => li.classList.toggle('on', i === step));
}

// ---------- Product page: a buy bar appears once the main button is out of view ----------
function updateBuybar() {
  const barEl = $('[data-buybar]'), btn = $('[data-main-add]');
  if (!barEl || !btn) return;
  const r = btn.getBoundingClientRect();
  barEl.classList.toggle('on', r.bottom < 80 || r.top > innerHeight);
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; if (REVEAL) reveal(); updateTop(); updateRitual(); updateBuybar(); syncVideos(); initV3d(); });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

// ---------- Flavour picker ----------
let flavTimer = null;
function pickFlav(i) {
  const sec = $('[data-flav]');
  if (!sec) return;
  const n = (i + FLAVORS.length) % FLAVORS.length;
  sec.style.background = TINT[FLAVORS[n].id];
  sec.dataset.at = n;
  $$('.flav-stage img', sec).forEach((el, k) => el.classList.toggle('on', k === n));
  $$('.flav-info > div', sec).forEach((el, k) => el.classList.toggle('on', k === n));
  $$('[data-flav-pick]', sec).forEach((el, k) => el.setAttribute('aria-pressed', k === n));
}
function initFlav() {
  clearInterval(flavTimer);
  if (!$('[data-flav]') || !REVEAL) return;
  flavTimer = setInterval(() => {
    const sec = $('[data-flav]');
    if (!sec) return clearInterval(flavTimer);
    const r = sec.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) pickFlav(+(sec.dataset.at || 0) + 1);
  }, 3200);
}
document.addEventListener('mouseover', e => {
  const d = e.target.closest && e.target.closest('[data-fm-dot]');
  if (d && +d.dataset.fmDot !== fmAt) setFmDot(+d.dataset.fmDot);
  else if (!d && fmAt >= 0 && matchMedia('(hover: hover)').matches) setFmDot(-1);      // off the marker and off its row: closed
  const b = e.target.closest && e.target.closest('[data-flav-pick]');
  if (b) { clearInterval(flavTimer); pickFlav(+b.dataset.flavPick); }
});

// ---------- Hero slideshow ----------
let heroTimer = null;
function showSlide(i) {
  const slides = $$('[data-hero] .slide');
  if (!slides.length) return;
  const n = (i + slides.length) % slides.length;
  slides.forEach((el, k) => {
    el.classList.toggle('on', k === n);
    const v = $('video', el);
    if (!v) return;
    if (k === n && REVEAL) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause();
  });
  $$('[data-slide]').forEach((b, k) => b.setAttribute('aria-pressed', k === n));
  $$('[data-hero] .hero-bars i').forEach((b, k) => { b.classList.remove('on'); b.classList.toggle('past', k < n); void b.offsetWidth; b.classList.toggle('on', k === n); });
  // the oversized wordmark steps aside while a film is playing
  document.body.classList.toggle('hero-clean', !!$('video', slides[n]));
}
function armHero() {
  clearInterval(heroTimer);
  if (!$('[data-hero]') || !REVEAL) return;
  heroTimer = setInterval(() => showSlide($$('[data-hero] .slide').findIndex(el => el.classList.contains('on')) + 1), 5200);
}
function initHero() {
  fitHero();
  document.body.classList.remove('hero-clean');
  if ($('[data-hero]')) showSlide(0);
  armHero();
}

// ---------- The opening question: the flavour finder, as a pop-up over the site ----------
const welcome = $('[data-welcome]');
function renderWelcome() {
  const skip = `<button type="button" class="link" data-welcome-close>${quiz.cup && quiz.pace ? 'Continue to the site' : 'Not now'}</button>`;
  welcome.innerHTML = `
    <div class="welcome-card" tabindex="-1">
      <button type="button" class="welcome-x" data-welcome-close aria-label="Close">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M5 5l14 14M19 5L5 19"/></svg>
      </button>
      ${views.find(undefined, skip)}
    </div>`;
  const card = $('.welcome-card', welcome);
  card.scrollTop = 0;
  card.focus({ preventScroll: true });
  initReveal();
}
function openWelcome() {
  quiz = {};
  welcome.hidden = false;
  document.body.classList.add('locked');
  renderWelcome();
}
function closeWelcome() {
  if (welcome.hidden) return;
  welcome.hidden = true;
  welcome.innerHTML = '';
  document.body.classList.remove('locked');
  quiz = {};
  try { sessionStorage.setItem('nuform-asked', '1'); } catch {}
}

// ---------- Photo viewer ----------
const lb = $('.lightbox');
let lbList = [], lbAt = 0;
function showLb(i) {
  lbAt = (i + lbList.length) % lbList.length;
  const img = $('img', lb);
  img.src = lbList[lbAt][0]; img.alt = lbList[lbAt][1];
  $('[data-lb-count]', lb).textContent = `${lbAt + 1} / ${lbList.length}`;
}
function openLb(el) {
  const all = $$('#app [data-zoom]');
  lbList = all.map(x => [x.dataset.zoom, x.dataset.alt || '']);
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  showLb(all.indexOf(el));
}
function closeLb() { if (lb.hidden) return; lb.hidden = true; document.body.style.overflow = ''; }

// ---------- Router ----------
const TITLES = { faq: 'Questions', 'monk-fruit': 'What Is Monk Fruit', shipping: 'Shipping', returns: 'Returns', privacy: 'Privacy', terms: 'Terms', contact: 'Contact', home: 'The New Form of Sweet', collection: 'Collection', about: 'About', 'still-life': 'Still Life', checkout: 'Checkout', formulation: 'Pure Formulation', wishlist: 'Wishlist', search: 'Search', rituals: 'Rituals', cafes: 'Cafés', find: 'Find Your Flavour' };
function route(scroll = true) {
  const [name = 'home', arg] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const view = views[name] ? name : 'notFound';
  if (view !== 'find') quiz = {};   // the finder starts over whenever you come back to it
  $('#app').innerHTML = views[view](arg);
  const p = name === 'product' && byId(arg);
  document.title = 'NUFORM — ' + (p ? title(p) : TITLES[view] || 'Not found');
  $$('[data-nav]').forEach(a => {
    if (a.dataset.nav === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (scroll) { window.scrollTo(0, 0); drawer.hidden = scrim.hidden = true; closeLb(); }
  ritualFrame = -1;
  updateTop();
  initAnim();
  initLens();
  initHero();
  initFlav();
  updateRitual();
  updateBuybar();
  setFmDot(fmAt);
  syncVideos();
  initV3d();
  initPour();
  const app = $('#app'); app.classList.remove('enter'); void app.offsetWidth; if (scroll) app.classList.add('enter');
  initReveal();
  if (view === 'search') { runSearch(); if (scroll) $('[data-search-input]').focus(); }
}

// ---------- Events ----------
document.addEventListener('click', e => {
  if (Date.now() - swipedAt < 450 && e.target.closest('[data-hero]')) return e.preventDefault();
  const z = e.target.closest('[data-zoom]');
  if (z && !e.target.closest('button, a')) return Date.now() - swipedAt < 450 ? null : openLb(z);
  if (e.target === lb) return closeLb();
  if (e.target === welcome) return closeWelcome();   // a tap outside the pop-up
  const t = e.target.closest('button, a, .scrim');
  if (!t) return;
  if (t.matches('.wordmark') && ['', '#', '#/'].includes(location.hash)) {
    e.preventDefault();
    closeMenu(); closeWelcome();
    return window.scrollTo({ top: 0, behavior: REVEAL ? 'smooth' : 'auto' });
  }
  if (t.matches('[data-lb-close]')) return closeLb();
  if (t.matches('[data-lb-prev]')) return showLb(lbAt - 1);
  if (t.matches('[data-lb-next]')) return showLb(lbAt + 1);
  if (t.dataset.shot) return showShot(+t.dataset.shot);
  if (t.closest('.v3d-ui') && t.matches('button')) return v3dClick(t);
  if (t.matches('[data-menu-open]')) return openMenu();
  if (t.matches('[data-menu-close]')) return closeMenu();
  if (!menu.hidden && t.matches('a')) closeMenu();
  if (t.matches('[data-welcome-close]')) return closeWelcome();
  if (!welcome.hidden && t.matches('a')) closeWelcome();   // a link out of the opening question lets the page through
  if (t.dataset.quiz) { const [k, v] = t.dataset.quiz.split(':'); quiz[k] = v; return welcome.hidden ? route() : renderWelcome(); }
  if (t.matches('[data-quiz-reset]')) { quiz = {}; return welcome.hidden ? route() : renderWelcome(); }
  if (t.matches('[data-cart-open]')) return openCart();
  if (t.matches('[data-cart-close]')) return closeCart();
  if (t.matches('[data-notice-close]')) {
    $('[data-notice]').hidden = true;
    try { sessionStorage.setItem('nuform-notice', 'off'); } catch {}
    return;
  }
  if (t.dataset.wish) return wish.toggle(t.dataset.wish);
  if (t.dataset.flavPick) { clearInterval(flavTimer); return pickFlav(+t.dataset.flavPick); }
  if (t.dataset.jump) { const el = document.getElementById(t.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
  if (t.dataset.slide) { showSlide(+t.dataset.slide); return armHero(); }
  if (t.dataset.filter) { filter = t.dataset.filter; return route(false); }
  if (t.dataset.planPick) {
    plan.mode = t.dataset.planPick;
    $$('[data-plan-pick]').forEach(b => b.setAttribute('aria-pressed', b === t));
    const ev = $('[data-plan-every]'), add = $('[data-main-add]'), tot = $('[data-add-total]'), v = $('[data-qty-value]');
    if (ev) ev.hidden = plan.mode !== 'sub';
    if (add) add.dataset.price = t.dataset.price;
    $$('[data-plan-price]').forEach(el => { el.textContent = money(+t.dataset.price); });
    if (add && tot) tot.textContent = '\u00a0— ' + money(+t.dataset.price * +v.textContent);
    return;
  }
  if (t.dataset.add) {
    const n = t.hasAttribute('data-use-qty') ? +$('[data-qty-value]').textContent : 1;
    cart.add(t.hasAttribute('data-plan') && plan.mode === 'sub' ? `${t.dataset.add}@w${plan.every}` : t.dataset.add, n);
    closeWelcome();
    return openCart();
  }
  if (t.dataset.qty) {
    const v = $('[data-qty-value]');
    v.textContent = Math.max(1, Math.min(20, +v.textContent + +t.dataset.qty));
    const add = $('[data-main-add]'), tot = $('[data-add-total]');
    if (add && tot) tot.textContent = '\u00a0— ' + money(+add.dataset.price * +v.textContent);
    return;
  }
  if (t.dataset.lineQty) return cart.set(t.dataset.lineQty, (cart.items[t.dataset.lineQty] || 0) + +t.dataset.d);
  if (t.dataset.lineRemove) return cart.set(t.dataset.lineRemove, 0);
  if (t.dataset.fmFlav) return setFmFlav(t.dataset.fmFlav);
  if (t.dataset.fmDot) return setFmDot(!matchMedia('(hover: hover)').matches && fmAt === +t.dataset.fmDot ? -1 : +t.dataset.fmDot);
  if (t.dataset.coNext) return coNext(+t.dataset.coNext);
  if (t.dataset.coEdit) { co.step = +t.dataset.coEdit; return route(false); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-co-field]')) { e.preventDefault(); return coNext(co.step); }
  if (!lb.hidden) {
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(lbAt - 1);
    if (e.key === 'ArrowRight') showLb(lbAt + 1);
    return;
  }
  if (e.key === 'Escape' && !drawer.hidden) return closeCart();
  if (e.key === 'Escape') { closeMenu(); closeWelcome(); }
});
$('[data-newsletter]').addEventListener('submit', e => {
  e.preventDefault();
  const note = $('[data-newsletter-note]'), box = $('#nl-email'), email = box.value.trim();
  const say = t => { note.textContent = t; note.hidden = false; };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return say('Please enter a valid email address.');
  // until SIGNUP is filled in there is nowhere to save the address, and the page says so
  if (!SIGNUP.url || !SIGNUP.field) return say('Sign-up is not connected yet. Nothing was sent.');
  const data = new FormData(); data.append(SIGNUP.field, email);
  // a Google Form answers without letting the page read the reply, so a sent request is taken as saved
  fetch(SIGNUP.url, { method: 'POST', mode: 'no-cors', body: data })
    .then(() => { box.value = ''; say('Thank you. You are on the list.'); })
    .catch(() => say('That did not go through. Please try again, or write to ' + EMAIL + '.'));
});
document.addEventListener('input', e => {
  if (e.target.matches('[data-search-input]')) runSearch();
  if (e.target.matches('[data-co-field]')) {
    co.v[e.target.name] = e.target.value;
    const f = e.target.parentElement;
    if (f.classList.contains('bad')) { f.classList.remove('bad'); f.querySelector('.field-err').hidden = true; }
    f.classList.toggle('filled', !!e.target.value.trim());
  }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-sort]')) { sort = e.target.value; route(false); }
  if (e.target.matches('[data-plan-weeks]')) plan.every = +e.target.value;
  if (e.target.matches('[data-checkout] [name="ship"]')) { co.ship = e.target.value; route(false); }
});
document.addEventListener('click', e => {
  const j = e.target.closest('[data-cf-jump]'); if (!j) return;
  e.preventDefault(); const t = $('#enquire'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.addEventListener('submit', e => {
  if (!e.target.matches('[data-enquiry]')) return;
  e.preventDefault();
  // no server behind this page yet: the enquiry is handed to the visitor's own email app, addressed to the store
  const f = new FormData(e.target), v = k => (f.get(k) || '').toString().trim();
  const body = [`Café: ${v('cafe')}`, `Name: ${v('name')}`, `City: ${v('city')}`, `Email: ${v('email')}`, `Interested in: ${v('interest')}`, '', v('message')].join('\n');
  location.href = `mailto:${EMAIL_INFO}?subject=${encodeURIComponent('Café enquiry' + (v('cafe') ? ': ' + v('cafe') : ''))}&body=${encodeURIComponent(body)}`;
  $('[data-enquiry-note]').hidden = false;
});
// the shop menu folds away once a link in it has been followed
$$('[data-mega]').forEach(el => el.addEventListener('mouseleave', () => el.classList.remove('mega-off')));
window.addEventListener('hashchange', () => {
  $$('[data-mega]').forEach(el => el.classList.add('mega-off'));
  if (document.activeElement && document.activeElement.closest('[data-mega]')) document.activeElement.blur();
  closeWelcome(); closeMenu(); route();
});

try { if (sessionStorage.getItem('nuform-notice') === 'off') $('[data-notice]').hidden = true; } catch {}
renderCart();
route();
renderWish();
// the opening question no longer appears on arrival (the user asked for it to go, 29 Nov 2026); the flavour finder stays at #/find
