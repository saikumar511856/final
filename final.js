let masterInventory = [];
let displayedItems = [];
let shoppingBag = [];

const uiGrid = document.getElementById('catalog-container');
const uiLoader = document.getElementById('loader');
const uiToast = document.getElementById('toast-banner');
const searchBox = document.getElementById('query-search');
const filterDrop = document.getElementById('cat-selector');
const bagCounter = document.getElementById('cart-badge');
const cartTray = document.getElementById('cart-panel');
const bagItemsBox = document.getElementById('bag-items');
const sumDisplay = document.getElementById('bag-subtotal');

const mCount = document.getElementById('m-count');
const mAvg = document.getElementById('m-avg');
const mHigh = document.getElementById('m-high');
const mLow = document.getElementById('m-low');

function fetchStoreInventory() {
    uiLoader.textContent = "Connecting to interface array...";
    uiLoader.classList.remove('hidden');

    fetch('https://fakestoreapi.com/products')
        .then(res => {
            if (!res.ok) throw new Error("Data read exception.");
            return res.json();
        })
        .then(payload => {
            masterInventory = payload;
            displayedItems = [...payload];
            
            showToastBanner("Products Loaded Successfully");
            
            drawCatalogGrid(displayedItems);
            runAnalytics(displayedItems);
        })
        .catch(err => {
            console.error(err);
            uiLoader.textContent = "Data retrieval pipeline offline.";
        })
        .finally(() => {
            if (masterInventory.length) uiLoader.classList.add('hidden');
        });
}

function showToastBanner(txt) {
    uiToast.textContent = txt;
    uiToast.classList.remove('hidden');
    setTimeout(() => uiToast.classList.add('hidden'), 3500);
}

function drawCatalogGrid(items) {
    uiGrid.innerHTML = "";
    if (!items.length) {
        uiGrid.innerHTML = `<p class="fallback-text">Null response for active filters.</p>`;
        return;
    }

    items.forEach(obj => {
        const itemCard = document.createElement('div');
        itemCard.className = 'card';
        const { id, title, price, category, image, rating } = obj;

        itemCard.innerHTML = `
            <div class="img-box">
                <img src="${image}" alt="Inventory Item">
            </div>
            <span class="card-cat">${category}</span>
            <h5 class="card-title">${title}</h5>
            <div class="card-row">
                <span class="price">$${price.toFixed(2)}</span>
                <span class="rate">★ ${rating ? rating.rate : 0}</span>
            </div>
            <button class="buy-btn" data-target="${id}">Add To Cart</button>
        `;
        uiGrid.append(itemCard);
    });
}

function pipelineFilters() {
    const stringQuery = searchBox.value.toLowerCase().trim();
    const targetedCat = filterDrop.value;

    displayedItems = masterInventory.filter(item => {
        const nameMatch = item.title.toLowerCase().includes(stringQuery);
        const genreMatch = targetedCat === 'all' || item.category === targetedCat;
        return nameMatch && genreMatch;
    });

    drawCatalogGrid(displayedItems);
    runAnalytics(displayedItems);
}

searchBox.addEventListener('input', pipelineFilters);
filterDrop.addEventListener('change', pipelineFilters);

function appendToBag(targetId) {
    const productMatch = masterInventory.find(p => p.id === parseInt(targetId));
    if (productMatch) {
        shoppingBag.push(productMatch);
        refreshBagUI();
    }
}

function dropFromBag(indexPosition) {
    shoppingBag = shoppingBag.filter((_, idx) => idx !== indexPosition);
    refreshBagUI();
}

function refreshBagUI() {
    bagCounter.textContent = shoppingBag.length;
    bagItemsBox.innerHTML = "";

    shoppingBag.forEach((element, index) => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <img src="${element.image}" alt="thumb">
            <div class="item-meta">
                <h5>${element.title}</h5>
                <span>$${element.price.toFixed(2)}</span>
            </div>
            <button class="del-btn" data-pos="${index}">Remove</button>
        `;
        bagItemsBox.append(row);
    });

    const netSum = shoppingBag.reduce((sum, item) => sum + item.price, 0);
    sumDisplay.textContent = `$${netSum.toFixed(2)}`;
}

uiGrid.addEventListener('click', e => {
    if (e.target.classList.contains('buy-btn')) {
        appendToBag(e.target.dataset.target);
    }
});

bagItemsBox.addEventListener('click', e => {
    if (e.target.classList.contains('del-btn')) {
        dropFromBag(parseInt(e.target.dataset.pos));
    }
});

document.getElementById('view-cart-trigger').onclick = () => cartTray.classList.remove('overlay-collapsed');
document.getElementById('hide-cart-trigger').onclick = () => cartTray.classList.add('overlay-collapsed');

function runAnalytics(activeArray) {
    if (!activeArray.length) {
        mCount.textContent = "0";
        mAvg.textContent = "$0.00";
        mHigh.textContent = "$0.00";
        mLow.textContent = "$0.00";
        return;
    }

    mCount.textContent = activeArray.length;
    const aggregateCost = activeArray.reduce((acc, curr) => acc + curr.price, 0);
    mAvg.textContent = `$${(aggregateCost / activeArray.length).toFixed(2)}`;

    const orderedInventory = [...activeArray].sort((x, y) => x.price - y.price);
    mLow.textContent = `$${orderedInventory[0].price.toFixed(2)}`;
    mHigh.textContent = `$${orderedInventory[orderedInventory.length - 1].price.toFixed(2)}`;
}

fetchStoreInventory();