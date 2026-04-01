/**
 * Super Sell — Price Drops & Penny Deals Dashboard
 * Whole Web + Retailer-specific deal finder
 */

const WHOLE_WEB_SOURCES = [
  {
    name: 'Slickdeals',
    url: 'https://slickdeals.net/',
    desc: 'Hot deals, coupons, penny items, price drops',
    badge: 'Deals',
    searchUrl: (q) => `https://slickdeals.net/newsearch.php?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'DealNews',
    url: 'https://dealnews.com/',
    desc: 'Best deals, price drops, daily bargains',
    badge: 'Deals',
    searchUrl: (q) => `https://dealnews.com/search/?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'Google Shopping',
    url: 'https://www.google.com/shopping',
    desc: 'Compare prices across the web',
    badge: 'Compare',
    searchUrl: (q) => `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(q)}+price+drop`,
  },
  {
    name: 'CamelCamelCamel',
    url: 'https://camelcamelcamel.com/',
    desc: 'Amazon price history & drop alerts',
    badge: 'Amazon',
    searchUrl: (q) => `https://camelcamelcamel.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'Honey',
    url: 'https://www.joinhoney.com/',
    desc: 'Coupons & price drop alerts',
    badge: 'Alerts',
    searchUrl: (q) => `https://www.joinhoney.com/search?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'Woot!',
    url: 'https://www.woot.com/',
    desc: 'Daily deals, overstock & penny-like bargains',
    badge: 'Deals',
    searchUrl: (q) => `https://www.woot.com/plus/search?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'Deals Plus',
    url: 'https://dealspl.us/',
    desc: 'Community-driven deals & penny finds',
    badge: 'Community',
    searchUrl: (q) => `https://dealspl.us/search?q=${encodeURIComponent(q)}`,
  },
  {
    name: 'FatWallet',
    url: 'https://www.fatwallet.com/',
    desc: 'Deals, cashback, price drops',
    badge: 'Deals',
    searchUrl: (q) => `https://www.fatwallet.com/deals/?q=${encodeURIComponent(q)}`,
  },
];

/**
 * $0.01 PENNY / GLITCH ITEMS
 * Algorithm: Items marked $0.01 are clearance flags for removal.
 * Often show "out of stock" online but may be in-store.
 * Look for: clearance tags ending .02/.03/.04, use SKU/UPC in BrickSeek,
 * check Penny Central / Slickdeals for community-found SKUs.
 */
const PENNY_GLITCH_SOURCES = [
  {
    name: 'BrickSeek — Home Depot',
    url: 'https://brickseek.com/home-depot-inventory-checker',
    desc: 'Enter SKU/Internet # to check store inventory & price. N/A price often = penny.',
    badge: '$0.01',
    searchUrl: (q) => q ? `https://brickseek.com/home-depot-inventory-checker/?search=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'BrickSeek — Dollar General',
    url: 'https://brickseek.com/dollar-general-inventory-checker',
    desc: 'Enter UPC to check DG stores. Penny items may show N/A — verify in app.',
    badge: '$0.01',
    searchUrl: (q) => q ? `https://brickseek.com/dollar-general-inventory-checker?sku=${encodeURIComponent(q.replace(/\D/g, ''))}` : null,
  },
  {
    name: 'BrickSeek — Walmart',
    url: 'https://brickseek.com/walmart-inventory-checker',
    desc: 'Check Walmart clearance & penny by SKU',
    badge: '$0.01',
    searchUrl: (q) => q ? `https://brickseek.com/walmart-inventory-checker?sku=${encodeURIComponent(q.replace(/\D/g, ''))}` : null,
  },
  {
    name: 'Penny Central — Home Depot',
    url: 'https://www.pennycentral.com/home-depot-penny-items',
    desc: 'Live list of Home Depot penny finds (SKUs, UPCs) from community',
    badge: 'Live',
  },
  {
    name: 'Penny Central — Dollar General',
    url: 'https://www.pennycentral.com/dollar-general-penny-items',
    desc: 'Live Dollar General penny items & SKUs',
    badge: 'Live',
  },
  {
    name: 'Slickdeals — Penny search',
    url: 'https://slickdeals.net/newsearch.php?q=penny',
    desc: 'Community-shared penny deals & glitch finds',
    badge: '$0.01',
    searchUrl: (q) => `https://slickdeals.net/newsearch.php?q=${encodeURIComponent(q ? q + ' penny' : 'penny')}`,
  },
  {
    name: 'Reddit — r/HomeDepot penny',
    url: 'https://www.reddit.com/r/HomeDepot/search/?q=penny',
    desc: 'Reddit penny item SKUs & store finds',
    badge: 'Reddit',
    searchUrl: (q) => q ? `https://www.reddit.com/r/HomeDepot/search/?q=${encodeURIComponent(q + ' penny')}` : null,
  },
  {
    name: 'Reddit — r/DollarGeneralDeals',
    url: 'https://www.reddit.com/r/DollarGeneralDeals/',
    desc: 'DG penny items, clearance & deal sharing',
    badge: 'Reddit',
    searchUrl: (q) => q ? `https://www.reddit.com/r/DollarGeneralDeals/search/?q=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'Google — Penny items near me',
    url: 'https://www.google.com/search?q=penny+items+Home+Depot+Dollar+General+2024',
    desc: 'Search for recent penny finds & guides',
    badge: 'Search',
    searchUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q ? q + ' penny items' : 'penny items Home Depot Dollar General 2024')}`,
  },
  {
    name: 'Dealsarium — How to find',
    url: 'https://www.dealsarium.com/how-to-find-penny-items-at-home-depot',
    desc: 'Guide: clearance tags .02/.03/.04, timing, in-store checks',
    badge: 'Guide',
  },
  {
    name: 'Krazy Coupon Lady — Penny guide',
    url: 'https://thekrazycouponlady.com/tips/store-hacks/home-depot-penny-items',
    desc: 'Step-by-step penny hunting at Home Depot',
    badge: 'Guide',
  },
  {
    name: 'BrickSeek — Lowe\'s',
    url: 'https://brickseek.com/lowes-inventory-checker',
    desc: 'Lowe\'s clearance & penny by SKU',
    badge: '$0.01',
    searchUrl: (q) => q ? `https://brickseek.com/lowes-inventory-checker?sku=${encodeURIComponent(q)}` : null,
  },
];

const RETAILER_SOURCES = [
  {
    name: 'Home Depot Clearance',
    url: 'https://www.homedepot.com/b/Clearance/N-5yc1vZc3pj',
    desc: 'Clearance, closeout & price drops',
    badge: 'Home Depot',
    searchUrl: (q) => q ? `https://www.google.com/search?q=site%3Ahomedepot.com+${encodeURIComponent(q)}+clearance+penny` : null,
  },
  {
    name: 'Dollar General Weekly Ad',
    url: 'https://www.dollargeneral.com/weekly-ad',
    desc: 'Weekly deals, clearance & penny items',
    badge: 'Dollar General',
    searchUrl: (q) => q ? `https://www.google.com/search?q=site%3Adollargeneral.com+${encodeURIComponent(q)}+penny+clearance` : null,
  },
  {
    name: 'Walmart Clearance',
    url: 'https://www.walmart.com/browse/clearance/0/0/',
    desc: 'Walmart clearance & rollback',
    badge: 'Walmart',
    searchUrl: (q) => q ? `https://www.walmart.com/search?q=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'Target Clearance',
    url: 'https://www.target.com/c/clearance/-/N-5q0ga',
    desc: 'Target clearance & price cuts',
    badge: 'Target',
    searchUrl: (q) => q ? `https://www.target.com/s?searchTerm=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'Lowe\'s Clearance',
    url: 'https://www.lowes.com/pl/Clearance-Lowes/4294612899',
    desc: 'Lowe\'s clearance & penny items',
    badge: 'Lowe\'s',
    searchUrl: (q) => q ? `https://www.lowes.com/search?searchTerm=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'Dollar Tree',
    url: 'https://www.dollartree.com/',
    desc: '$1.25 items & weekly deals',
    badge: 'Dollar Tree',
    searchUrl: (q) => q ? `https://www.dollartree.com/search?query=${encodeURIComponent(q)}` : null,
  },
  {
    name: 'Family Dollar',
    url: 'https://www.familydollar.com/weekly-ad',
    desc: 'Weekly ad & clearance',
    badge: 'Family Dollar',
  },
  {
    name: 'Big Lots',
    url: 'https://www.biglots.com/clearance',
    desc: 'Clearance & closeouts',
    badge: 'Big Lots',
    searchUrl: (q) => q ? `https://www.biglots.com/search?q=${encodeURIComponent(q)}` : null,
  },
];

let currentMode = 'wholeWeb';

// DOM
const searchInput = document.getElementById('searchInput');
const searchWholeWeb = document.getElementById('searchWholeWeb');
const searchRetailers = document.getElementById('searchRetailers');
const searchPenny = document.getElementById('searchPenny');
const modeWholeWeb = document.getElementById('modeWholeWeb');
const modeRetailers = document.getElementById('modeRetailers');
const modePenny = document.getElementById('modePenny');
const resultsTitle = document.getElementById('resultsTitle');
const resultsGrid = document.getElementById('resultsGrid');
const pennyTip = document.getElementById('pennyTip');

function renderCards(sources, query = '') {
  resultsGrid.innerHTML = sources
    .map((s) => {
      const url = (s.searchUrl && query && s.searchUrl(query)) || s.url;
      return `
        <a href="${url}" target="_blank" rel="noopener" class="result-card">
          <h4>${s.name}</h4>
          <p>${s.desc}</p>
          <span class="badge">${s.badge}</span>
        </a>
      `;
    })
    .join('');
}

function setMode(mode) {
  currentMode = mode;
  modeWholeWeb.classList.toggle('active', mode === 'wholeWeb');
  modeRetailers.classList.toggle('active', mode === 'retailers');
  modePenny.classList.toggle('active', mode === 'pennyGlitch');

  if (pennyTip) pennyTip.style.display = mode === 'pennyGlitch' ? 'block' : 'none';

  if (mode === 'wholeWeb') {
    resultsTitle.textContent = 'Whole Web — Price drops & penny deals';
    renderCards(WHOLE_WEB_SOURCES, searchInput.value.trim());
  } else if (mode === 'pennyGlitch') {
    resultsTitle.textContent = '$0.01 Penny / Glitch Items — In-store finds, SKU checkers, community lists';
    renderCards(PENNY_GLITCH_SOURCES, searchInput.value.trim());
  } else {
    resultsTitle.textContent = 'Retailers — Home Depot, Dollar General & more';
    renderCards(RETAILER_SOURCES, searchInput.value.trim());
  }
}

function doSearch(mode) {
  const q = searchInput.value.trim();
  const sources = mode === 'wholeWeb' ? WHOLE_WEB_SOURCES : RETAILER_SOURCES;

  if (q) {
    const withSearch = sources.filter((s) => s.searchUrl);
    if (withSearch.length > 0) {
      withSearch.forEach((s) => {
        const url = typeof s.searchUrl === 'function' ? s.searchUrl(q) : s.searchUrl;
        if (url) window.open(url, '_blank', 'noopener');
      });
      if (withSearch.length >= 3) return;
    }
  }

  setMode(mode);
}

// Event listeners
modeWholeWeb.addEventListener('click', () => setMode('wholeWeb'));
modeRetailers.addEventListener('click', () => setMode('retailers'));
modePenny.addEventListener('click', () => setMode('pennyGlitch'));

searchWholeWeb.addEventListener('click', () => doSearch('wholeWeb'));
searchRetailers.addEventListener('click', () => doSearch('retailers'));
searchPenny.addEventListener('click', () => doSearch('pennyGlitch'));

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') doSearch(currentMode);
});

// Initial render
setMode('wholeWeb');
