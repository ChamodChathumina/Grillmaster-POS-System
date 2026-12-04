document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    menuToggle.addEventListener("click", function () {
        if (window.innerWidth <= 992) {
            document.body.classList.remove("sidebar-collapsed");
            document.body.classList.toggle("sidebar-open");
        } else {
            document.body.classList.toggle("sidebar-collapsed");
        }
    });
    sidebarOverlay.addEventListener("click", function () {
        document.body.classList.remove("sidebar-open");
    });
    window.addEventListener("resize", function () {
        document.body.classList.remove("sidebar-open", "sidebar-collapsed");
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            document.body.classList.remove("sidebar-open");
        }
    });
});

// Temporary Product Data
const products = [
    {
        id: 1,
        name: "Classic Beef Burger",
        category: "Burgers",
        price: 1250,
        image: "assets/img/Classic Beef  Burger.png",
        stock: 25
    },
    {
        id: 2,
        name: "Crispy Chicken Burger",
        category: "Burgers",
        price: 950,
        image: "assets/img/Crispy Chicken Burger.png",
        stock: 30
    },
    {
        id: 3,
        name: "Double Cheese Burger",
        category: "Burgers",
        price: 1650,
        image: "assets/img/Double Cheese Burger.png",
        stock: 18
    },
    {
        id: 4,
        name: "French Fries",
        category: "Fries",
        price: 450,
        image: "assets/img/French fries.png",
        stock: 40
    },
    {
        id: 5,
        name: "Loaded Cheese Fries",
        category: "Fries",
        price: 750,
        image: "assets/img/Loaded Cheese Fries with Bacon and Herbs.png",
        stock: 20
    },
    {
        id: 6,
        name: "Classic Cola",
        category: "Drinks",
        price: 250,
        image: "assets/img/Coca Cola.png",
        stock: 50
    },
    {
        id: 7,
        name: "Fanta",
        category: "Drinks",
        price: 250,
        image: "assets/img/Fanta.png",
        stock: 50
    },
    {
        id: 8,
        name: "Sprite",
        category: "Drinks",
        price: 250,
        image: "assets/img/Sprite.png",
        stock: 50
    },
    {
        id: 9,
        name: "Chocolate Milkshake",
        category: "Drinks",
        price: 850,
        image: "assets/img/Chocolate Milkshake.png",
        stock: 15
    },
    {
        id: 10,
        name: "Vanila Milkshake",
        category: "Drinks",
        price: 650,
        image: "assets/img/Vanilla Milkshake.png",
        stock: 20
    },
    {
        id: 11,
        name: "Strawberry Milkshake",
        category: "Drinks",
        price: 950,
        image: "assets/img/Strawberry Milkshake with Whipped Cream.png",
        stock: 25
    },
    {
        id: 12,
        name: "Classic Beef Burger Combo Feast",
        category: "Combos",
        price: 2000,
        image: "assets/img/Classic Beef Burger Combo Feast.png",
        stock: 25
    },
    {
        id: 13,
        name: "Crispy Chicken Burger Combo Feast",
        category: "Combos",
        price: 1700,
        image: "assets/img/Crispy Chicken Burger Combo.png",
        stock: 25
    },
];
// Display Products
function displayProducts(productList = products) {
    const productGrid = document.getElementById("productGrid");
    if (!productGrid) return;
    let productCards = "";
    productList.forEach(product => {
        productCards += `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-details">
                    <div class="product-meta">
                        <span class="product-category">
                            ${product.category}
                        </span>
                        <span class="stock-status ${product.stock > 0 ? "in-stock" : "out-of-stock"}">
                            <i class="bi bi-circle-fill"></i>
                            ${product.stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                    </div>
                    <h3>${product.name}</h3>
                    <div class="product-price">
                        Rs. ${product.price.toLocaleString("en-US")}
                    </div>
                    <button type="button"
                        class="add-to-cart-btn"
                        data-id="${product.id}"
                        ${product.stock === 0 ? "disabled" : ""}>
                        <i class="bi bi-plus-lg"></i>
                        Add to Order
                    </button>
                </div>
            </div>
        `;
    });
    productGrid.innerHTML = productCards;
}
displayProducts();