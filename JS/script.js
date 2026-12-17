// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter-btn");

const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const closeCart = document.getElementById("closeCart");
const overlay = document.getElementById("overlay");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckout = document.getElementById("closeCheckout");
const checkoutMessage = document.getElementById("checkoutMessage");

// ==========================================
// 2. STORE PRODUCTS AND CART
// ==========================================

let allProducts = [];

let selectedCategory = "all";

let cart = JSON.parse(localStorage.getItem("shopease_cart")) || [];


// ==========================================
// 3. FETCH PRODUCTS FROM API
// ==========================================

async function fetchProducts() {

    try {

        productsGrid.innerHTML = "<p>Loading products...</p>";

        const response = await fetch(
            "https://fakestoreapi.com/products"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const products = await response.json();

        allProducts = products;

        displayProducts(allProducts);

    }

    catch (error) {

        productsGrid.innerHTML =
            "<p>Unable to load products. Please try again.</p>";

        console.log("Error:", error);

    }

}


// ==========================================
// 4. DISPLAY PRODUCTS
// ==========================================

function displayProducts(products) {

    productsGrid.innerHTML = "";

    if (products.length === 0) {

        productsGrid.innerHTML = "<p>No products found.</p>";

        return;
    }

    products.forEach(product => {

        const productCard = document.createElement("div");

        productCard.classList.add("product-card");

        productCard.innerHTML = `

            <img
                src="${product.image}"
                alt="${product.title}"
                class="product-image"
            >

            <span class="product-badge">
                ${product.rating.rate >= 4.5 ? "Top Rated" : "Popular"}
            </span>

            <p class="product-category">
                ${product.category}
            </p>

            <h3 class="product-title">
                ${product.title}
            </h3>

            <div class="product-rating">
                ⭐ ${product.rating.rate}
                (${product.rating.count} reviews)
            </div>

            <div class="product-bottom">

                <span class="product-price">
                    $${product.price.toFixed(2)}
                </span>

                <button class="add-cart-btn" data-id="${product.id}">
                    Add to Cart
                </button>

            </div>

        `;

        productsGrid.appendChild(productCard);

    });

}


// ==========================================
// 5. CATEGORY FILTERING
// ==========================================

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        selectedCategory = this.dataset.category;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        filterProducts();

    });

});


// ==========================================
// 6. SEARCH PRODUCTS
// ==========================================

searchInput.addEventListener("input", function () {

    filterProducts();

});


// ==========================================
// 7. FILTER AND SEARCH PRODUCTS
// ==========================================

function filterProducts() {

    let filteredProducts = allProducts;

    // Category Filtering

    if (selectedCategory === "electronics") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === "electronics"
        );

    }

    else if (selectedCategory === "jewelery") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === "jewelery"
        );

    }

    else if (selectedCategory === "clothing") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === "men's clothing" ||
            product.category === "women's clothing"
        );

    }

    // Search Filtering

    const searchValue = searchInput.value.toLowerCase().trim();

    filteredProducts = filteredProducts.filter(product => {

        return (

            product.title.toLowerCase().includes(searchValue) ||

            product.description.toLowerCase().includes(searchValue)

        );

    });

    displayProducts(filteredProducts);

}


// ==========================================
// 8. ADD TO CART
// ==========================================

productsGrid.addEventListener("click", function (event) {

    if (event.target.classList.contains("add-cart-btn")) {

        const productId = Number(event.target.dataset.id);

        addToCart(productId);

    }

});


function addToCart(productId) {

    const product = allProducts.find(item => item.id === productId);

    if (!product) return;

    const existingProduct = cart.find(item => item.id === productId);

    if (existingProduct) {

        existingProduct.quantity++;

    }

    else {

        cart.push({

            ...product,

            quantity: 1

        });

    }

    saveCart();

    renderCart();

    openCartDrawer();

}


// ==========================================
// 9. SAVE CART IN LOCAL STORAGE
// ==========================================

function saveCart() {

    localStorage.setItem(
        "shopease_cart",
        JSON.stringify(cart)
    );

}


// ==========================================
// 10. DISPLAY CART ITEMS
// ==========================================

function renderCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = "<p>Your cart is empty.</p>";

    }

    cart.forEach(item => {

        cartItems.innerHTML += `

            <div class="cart-item">

                <img src="${item.image}" alt="${item.title}">

                <div class="cart-item-details">

                    <h4>${item.title}</h4>

                    <p>$${item.price.toFixed(2)}</p>

                    <div class="quantity-controls">

                        <button data-action="decrease" data-id="${item.id}">
                            -
                        </button>

                        <span>${item.quantity}</span>

                        <button data-action="increase" data-id="${item.id}">
                            +
                        </button>

                    </div>

                    <button
                        class="remove-btn"
                        data-action="remove"
                        data-id="${item.id}"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;

    });

    updateCartCount();

    calculateTotal();

}


// ==========================================
// 11. UPDATE PRODUCT QUANTITY
// ==========================================

cartItems.addEventListener("click", function (event) {

    const action = event.target.dataset.action;

    const productId = Number(event.target.dataset.id);

    if (!action) return;

    const product = cart.find(item => item.id === productId);

    if (!product) return;

    if (action === "increase") {

        product.quantity++;

    }

    else if (action === "decrease") {

        product.quantity--;

        if (product.quantity <= 0) {

            cart = cart.filter(item => item.id !== productId);

        }

    }

    else if (action === "remove") {

        cart = cart.filter(item => item.id !== productId);

    }

    saveCart();

    renderCart();

});


// ==========================================
// 12. UPDATE CART COUNT
// ==========================================

function updateCartCount() {

    const totalItems = cart.reduce((sum, item) => {

        return sum + item.quantity;

    }, 0);

    cartCount.textContent = totalItems;

}


// ==========================================
// 13. CALCULATE CART TOTAL
// ==========================================

function calculateTotal() {

    const subtotal = cart.reduce((sum, item) => {

        return sum + (item.price * item.quantity);

    }, 0);

    const tax = subtotal * 0.08;

    const shipping = subtotal === 0 ? 0 : (subtotal >= 100 ? 0 : 5);

    const total = subtotal + tax + shipping;

    document.getElementById("subtotal").textContent =
        `$${subtotal.toFixed(2)}`;

    document.getElementById("tax").textContent =
        `$${tax.toFixed(2)}`;

    document.getElementById("shipping").textContent =
        `$${shipping.toFixed(2)}`;

    document.getElementById("total").textContent =
        `$${total.toFixed(2)}`;

}


// ==========================================
// 14. OPEN CART DRAWER
// ==========================================

function openCartDrawer() {

    cartDrawer.classList.add("open");

    overlay.classList.add("show");

}


// ==========================================
// 15. CLOSE CART DRAWER
// ==========================================

function closeCartDrawer() {

    cartDrawer.classList.remove("open");

    overlay.classList.remove("show");

}


cartBtn.addEventListener("click", openCartDrawer);

closeCart.addEventListener("click", closeCartDrawer);

overlay.addEventListener("click", closeCartDrawer);


// ==========================================
// 16. INITIALIZE WEBSITE
// ==========================================

fetchProducts();

renderCart();
// CHECKOUT FUNCTIONALITY

checkoutBtn.addEventListener("click", function () {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    // Calculate final amount
    const subtotalAmount = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const taxAmount = subtotalAmount * 0.08;

    const shippingAmount = subtotalAmount >= 100 ? 0 : 5;

    const finalAmount = subtotalAmount + taxAmount + shippingAmount;

    // Display order confirmation
    checkoutMessage.innerHTML = `
        <h3>Order Placed Successfully!</h3>
        <p>Thank you for shopping with ShopEase.</p>
        <p>Your order total is <strong>$${finalAmount.toFixed(2)}</strong></p>
    `;

    checkoutModal.classList.add("show");

    // Clear cart
    cart = [];
    saveCart();
    renderCart();

    // Close cart drawer
    closeCartDrawer();
});

// Close checkout modal
closeCheckout.addEventListener("click", function () {
    checkoutModal.classList.remove("show");
});
