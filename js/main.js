(() => {
  const products = {
    'berry-beet':    { name: 'Berry Beet',    price: 180, accent: '#2f6178', blurb: 'Blueberry, raspberry, beetroot.' },
    'orange-carrot': { name: 'Orange Carrot', price: 160, accent: '#d59a70', blurb: 'Orange, carrot, a little ginger.' },
    'kiwi-spinach':  { name: 'Kiwi Spinach',  price: 190, accent: '#7c9c7a', blurb: 'Kiwi, spinach, green apple.' },
  };

  // Which bottle is on screen at each point of the 14 s hero loop.
  const timeline = [
    [0,     'berry-beet'],
    [2.33,  'orange-carrot'],
    [7.0,   'kiwi-spinach'],
    [11.67, 'berry-beet'],
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const video = $('[data-hero-video]');
  const hero = $('.hero');
  const card = $('[data-card]');
  const cardImg = $('[data-card-img]');
  const cardName = $('[data-card-name]');
  const cardMeta = $('[data-card-meta]');
  const cartCount = $('[data-cart-count]');
  const cartBtn = $('.cart-btn');
  const toast = $('[data-toast]');
  const header = $('.site-header');

  let current = 'berry-beet';
  let cart = Number(localStorage.getItem('huely-cart') || 0);
  cartCount.textContent = cart;

  const meta = (p) => `Cold-pressed · 250 ml · ₹${p.price}`;

  function showProduct(id) {
    if (id === current) return;
    current = id;
    const p = products[id];
    card.classList.add('is-swapping');
    setTimeout(() => {
      cardImg.src = `assets/img/${id}.jpg`;
      cardName.textContent = p.name;
      cardMeta.textContent = meta(p);
      card.classList.remove('is-swapping');
    }, 220);
    hero.style.background = p.accent;
  }

  function productAt(t) {
    let id = timeline[0][1];
    for (const [start, pid] of timeline) if (t >= start) id = pid;
    return id;
  }

  function tick() {
    if (video && !video.paused) showProduct(productAt(video.currentTime));
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  if (video) {
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tryPlay(); });
  }

  let toastTimer;
  function addToCart(id) {
    cart += 1;
    localStorage.setItem('huely-cart', cart);
    cartCount.textContent = cart;
    cartBtn.classList.add('bump');
    setTimeout(() => cartBtn.classList.remove('bump'), 180);
    toast.textContent = `${products[id].name} added to cart`;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  }

  $('[data-add-current]').addEventListener('click', () => addToCart(current));

  const grid = $('[data-range]');
  grid.innerHTML = Object.entries(products).map(([id, p]) => `
    <article class="range-card">
      <img src="assets/img/${id}-card.jpg" alt="Huely ${p.name} bottle" loading="lazy" width="900" height="900">
      <div class="range-body">
        <h3>${p.name}</h3>
        <span class="price">₹${p.price}</span>
        <p>${p.blurb}</p>
        <button class="btn-lime" type="button" data-add="${id}">Add</button>
      </div>
    </article>`).join('');
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (b) addToCart(b.dataset.add);
  });

  const menuBtn = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  menuBtn.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.6);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  $('[data-year]').textContent = new Date().getFullYear();
})();
