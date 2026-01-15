const API_URL = 'https://nti.urfu.ru/api_exam';
const API_KEY = '8R2S3r3aR5KIb2zR';
const page = document.body.dataset.page;
let currentPage = 1;
let currentCategory = 0;

async function loadProducts(categoryId = currentCategory, pageNumber = 1) {
    const productsContainer = document.getElementById('productsContainer');

    try {
        productsContainer.innerHTML = '<div class="loading">Загрузка товаров...</div>';

        currentCategory = categoryId;
        currentPage = pageNumber;

        const url = new URL('https://nti.urfu.ru/api_exam/product');
        url.searchParams.append('api_key', API_KEY);
        url.searchParams.append('page', pageNumber);

        if (categoryId > 0) {
            url.searchParams.append('category_id', categoryId);
        }

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        displayProducts(data.items);
        pagination(data.page, data.total_pages);

    } catch (error) {
        console.error('Ошибка API:', error);
    }
}

function pagination(page, pages) {
    const container = document.getElementById('pagination');
    if (!container) return;

    let html = '';

    if (page > 1) {
        html += `<button onclick="loadProducts(${currentCategory}, ${page - 1})">←</button>`;
    }

    for (let i = 1; i <= pages; i++) {
        html += `
            <button
                class="${i === page ? 'active' : ''}"
                onclick="loadProducts(${currentCategory}, ${i})">
                ${i}
            </button>
        `;
    }

    if (page < pages) {
        html += `<button onclick="loadProducts(${currentCategory}, ${page + 1})">→</button>`;
    }

    container.innerHTML = html;
}

async function loadCategories() {
    const container = document.getElementById('categories');

    const url = new URL('https://nti.urfu.ru/api_exam/category');
    url.searchParams.append('api_key', API_KEY);

    const response = await fetch(url);
    const categories = await response.json();

    container.innerHTML = `
        ${categories.map(cat => `
            <button class="category-btn" data-id="${cat.id}">
                ${cat.name}
            </button>
        `).join('')}
    `;

    container.addEventListener('click', e => {
        if (e.target.classList.contains('category-btn')) {
            const categoryId = Number(e.target.dataset.id);
            loadProducts(categoryId);
        }
    });
}

function displayProducts(products) {
    const productsContainer = document.getElementById('productsContainer');

    if (!products || products.length === 0) {
        productsContainer.innerHTML = '<div class="no_products">Товары не найдены</div>';
        return;
    }

    productsContainer.innerHTML = products.map(product => `
        <div class="product-card" onclick="openProduct(${product.id})">
            <div class="product-image">
                <img src="${product.img}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">${product.price.toFixed(2)} ₽</div>
                <div class="product-rating">Рейтинг: ${product.rating.toFixed(1)}</div>
                <button class="cart-btn"
                        onclick="event.stopPropagation(); add(${product.id})">
                    В корзину
                </button>
            </div>
        </div>
    `).join('');
}

function openProduct(id) {
    location.href = `product.html?id=${id}`;
}

function add(id) {
    const cart = JSON.parse(localStorage.getItem('cart')) || {};
    cart[id] = (cart[id] || 0) + 1;
    localStorage.setItem('cart', JSON.stringify(cart));
}

function remove(id) {
    const cart = JSON.parse(localStorage.getItem('cart')) || {};
    delete cart[id];
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
}


async function loadProduct() {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');

    if (!id) return;

    const url = new URL(`https://nti.urfu.ru/api_exam/product/${id}`);
    url.searchParams.append('api_key', API_KEY);

    try {
        const response = await fetch(url);
        const product = await response.json();
        
        const description = product.description || 'Описание отсутствует';
        document.getElementById('product').innerHTML = `
            <h1 class="product-name">${product.name}</h1>
            <div class="product-image">
                <img src="${product.img}">
            </div>
            <p class="product-description">${description}</p>
            <p class="product-rating">Рейтинг: ${product.rating}</p>
            <p class="product-rating-count">Количество оценок: ${product.rating_count}</p>
            <p class="product-price">${product.price} ₽</p>
            <button class="cart-btn" onclick="add(${product.id})">В корзину</button>
        `;
        
    } catch (error) {
        console.error('Ошибка загрузки товара:', error);
    }
}

async function loadCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || {};
    let total = 0;
    let html = '';

    if (Object.keys(cart).length === 0) {
        document.getElementById('cartContent').innerHTML = 'Корзина пуста';
        document.getElementById('total').innerText = '';
        return;
    }

    for (const id in cart) {
        const url = new URL(`https://nti.urfu.ru/api_exam/product/${id}`);
        url.searchParams.append('api_key', API_KEY);

        const product = await fetch(url).then(r => r.json());

        const description = product.description || 'Описание отсутствует';
        const count = cart[id];
        const sum = product.price * count;

        total += sum;

        html += `
            <div class="product2">
                <div class="product-image">
                    <img src="${product.img}">
                </div>
                <div class="product-info">
                    <h2 class="product-name">${product.name}</h2>
                    <p class="product-description">${description}</p>
                    <p class="product-price">Цена: ${product.price} ₽</p>
                    <p class="product-count">Количество: ${count}</p>
                    <p class="product-sum">Сумма: ${sum} ₽</p>
                    <button class="remove-btn" onclick="remove(${product.id})">Удалить</button>
                </div>
            </div>
        `;
    }

    document.getElementById('cartContent').innerHTML = html;
    document.getElementById('total').innerText = `Итого: ${total} ₽`;
}


document.addEventListener('DOMContentLoaded', () => {;
    if (page === 'catalog') {
        loadCategories();
        loadProducts();
    }

    if (page === 'product') {
        loadProduct();
    }

    if (page === 'cart') {
        loadCart();
    }
});