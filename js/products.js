
// Low Stock Threshold

const LOW_STOCK_THRESHOLD = 10;

// Update Product Statistics

function updateProductStatistics(productList) {
    const totalProducts = productList.length;
    const inStockProducts = productList.filter(product =>
        product.stock > LOW_STOCK_THRESHOLD
    ).length;
    const lowStockProducts = productList.filter(product =>
        product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD
    ).length;
    const outOfStockProducts = productList.filter(product =>
        product.stock === 0
    ).length;

    document.getElementById("totalProducts").textContent = totalProducts;
    document.getElementById("inStockProducts").textContent = inStockProducts;
    document.getElementById("lowStockProducts").textContent = lowStockProducts;
    document.getElementById("outOfStockProducts").textContent = outOfStockProducts;
}


// Global Variables

let products = [];

// Format Currency

function formatCurrency(amount) {
    return "Rs. " + amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Escape HTML

function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = String(value);
    return element.innerHTML;
}

// Get Product Stock Status

function getStockStatus(stock) {
    if (stock === 0) {
        return {
            text: "Out of Stock",
            className: "out-of-stock"
        };
    }
    if (stock <= LOW_STOCK_THRESHOLD) {
        return {
            text: "Low Stock",
            className: "low-stock"
        };
    }
    return {
        text: "In Stock",
        className: "in-stock"
    };
}

// Display Products

function displayProducts(productList = products) {
    const productsTableBody = document.getElementById("productsTableBody");
    const productsCount = document.getElementById("productsCount");

    if (!productsTableBody || !productsCount) return;

    // Empty Product Table
    if (productList.length === 0) {
        productsTableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-products">
                        <i class="bi bi-box-seam"></i>
                        <h4>No Products Found</h4>
                        <p>No products are available to display.</p>
                    </div>
                </td>
            </tr>
        `;
        productsCount.textContent = "Showing 0 of " + products.length + " products";
        return;
    }

    // Generate Product Rows
    productsTableBody.innerHTML = "";

    productList.forEach(product => {
        const status = getStockStatus(product.stock);
        const productId = "PRD-" + String(product.id).padStart(3, "0");
        const row = document.createElement("tr");

        row.innerHTML = `
            <td class="product-id">${escapeHTML(productId)}</td>
            <td>
                <div class="table-product-info">
                    <img class="table-product-image" alt="">
                    <div>
                        <h4>${escapeHTML(product.name)}</h4>
                        <span>${escapeHTML(productId)}</span>
                    </div>
                </div>
            </td>
            <td>
                <span class="product-category-badge">
                    ${escapeHTML(product.category)}
                </span>
            </td>
            <td class="table-product-price">
                ${formatCurrency(product.price)}
            </td>
            <td>${product.stock}</td>
            <td>
                <span class="product-stock-status ${status.className}">
                    <span class="stock-dot"></span>
                    ${status.text}
                </span>
            </td>
            <td>
                <div class="product-actions">
                    <button type="button" class="product-action-btn view-product-btn"
                        data-id="${Number(product.id)}" title="View Product"
                        aria-label="View Product" disabled>
                        <i class="bi bi-eye"></i>
                    </button>
                    <button type="button" class="product-action-btn edit-product-btn"
                        data-id="${Number(product.id)}" title="Edit Product"
                        aria-label="Edit Product" disabled>
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button type="button" class="product-action-btn delete-product-btn"
                        data-id="${Number(product.id)}" title="Delete Product"
                        aria-label="Delete Product" disabled>
                        <i class="bi bi-trash3"></i>
                    </button>
                </div>
            </td>
        `;

        const productImage = row.querySelector(".table-product-image");
        productImage.src = product.image;
        productImage.alt = product.name;
        productsTableBody.appendChild(row);
    });

    productsCount.textContent =
        "Showing " + productList.length + " of " + products.length + " products";
}


// Initialize Product Management

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    // Sidebar Toggle
    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            if (window.innerWidth <= 992) {
                document.body.classList.remove("sidebar-collapsed");
                document.body.classList.toggle("sidebar-open");
            } else {
                document.body.classList.toggle("sidebar-collapsed");
            }
        });
    }

    // Sidebar Overlay
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", function () {
            document.body.classList.remove("sidebar-open");
        });
    }

    // Window Resize
    window.addEventListener("resize", function () {
        document.body.classList.remove(
            "sidebar-open",
            "sidebar-collapsed"
        );
    });

    // Escape Key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            document.body.classList.remove("sidebar-open");
        }
    });

    // Initialize Product Data

    try {
        products = getProducts();
        displayProducts();
        updateProductStatistics(products);
    } catch (error) {
        console.error("Unable to load products!", error);
        alert("Unable to load saved product data.");
    }

    console.log("Product Management initialized successfully!");
});
