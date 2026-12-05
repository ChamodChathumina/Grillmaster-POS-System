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
                        aria-label="View Product">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button type="button" class="product-action-btn edit-product-btn"
                        data-id="${Number(product.id)}" title="Edit Product"
                        aria-label="Edit Product">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button type="button" class="product-action-btn manage-stock-btn"
                        data-id="${Number(product.id)}" title="Manage Stock"
                        aria-label="Manage Stock">
                        <i class="bi bi-boxes"></i>
                    </button>
                    <button type="button" class="product-action-btn delete-product-btn"
                        data-id="${Number(product.id)}" title="Delete Product"
                        aria-label="Delete Product">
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

// Product Search and Filtering

function filterProducts() {
    const productSearch = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const stockFilter = document.getElementById("stockFilter");

    if (!productSearch || !categoryFilter || !stockFilter) return;

    const searchValue = productSearch.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedStock = stockFilter.value;

    const filteredProducts = products.filter(product => {
        const productId = "prd-" + String(product.id).padStart(3, "0");

        // Match Product Search
        const matchesSearch =
            product.name.toLowerCase().includes(searchValue) ||
            productId.includes(searchValue);

        // Match Product Category
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        // Match Product Stock Status
        const matchesStock =
            selectedStock === "All" ||
            getStockStatus(product.stock).className === selectedStock;

        return matchesSearch && matchesCategory && matchesStock;
    });

    displayProducts(filteredProducts);
}

// Reset Product Filters

function resetFilters() {
    const productSearch = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const stockFilter = document.getElementById("stockFilter");

    if (productSearch) {
        productSearch.value = "";
    }
    if (categoryFilter) {
        categoryFilter.value = "All";
    }
    if (stockFilter) {
        stockFilter.value = "All";
    }

    displayProducts();
}

// Open Add Product Modal

function openAddProductModal() {
    const addProductForm = document.getElementById("addProductForm");
    const addProductModal = document.getElementById("addProductModal");

    addProductForm.reset();

    const modal = bootstrap.Modal.getOrCreateInstance(addProductModal);
    modal.show();
}

// Generate Product ID

function generateProductId(productList) {
    const highestId = productList.reduce((highest, product) => {
        return Math.max(highest, Number(product.id));
    }, 0);

    const lastId = Number(localStorage.getItem("grillMasterLastProductId")) || 0;
    const newId = Math.max(highestId, lastId) + 1;

    localStorage.setItem("grillMasterLastProductId", String(newId));

    return newId;
}

// Add New Product

function addProduct(event) {
    event.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value;
    const price = Number(document.getElementById("productPrice").value);
    const stock = Number(document.getElementById("productStock").value);
    const image = document.getElementById("productImage").value.trim();

    // Validate Product Details
    if (!name || !["Burgers", "Fries", "Drinks", "Combos"].includes(category)) {
        alert("Please enter valid product details!");
        return;
    }

    if (!Number.isFinite(price) || price <= 0) {
        alert("Please enter a valid product price!");
        return;
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
        alert("Please enter a valid stock quantity!");
        return;
    }

    // Validate Product Image Path
    if (image && !/^assets\/img\/[^<>:"\\]+$/i.test(image)) {
        alert("Please enter a valid image path from assets/img!");
        return;
    }

    try {
        const currentProducts = getProducts();

        // Check Duplicate Product
        const duplicateProduct = currentProducts.some(product =>
            product.name.toLowerCase() === name.toLowerCase()
        );

        if (duplicateProduct) {
            alert("This product already exists!");
            return;
        }

        // Create Product Object
        const newProduct = {
            id: generateProductId(currentProducts),
            name: name,
            category: category,
            price: price,
            stock: stock,
            image: image || "assets/img/logo.png"
        };

        // Save Product Data
        const updatedProducts = [...currentProducts, newProduct];

        saveProducts(updatedProducts);
        products = updatedProducts;

        // Update Product Interface
        resetFilters();
        updateProductStatistics(products);

        // Close Add Product Modal
        const modal = bootstrap.Modal.getInstance(
            document.getElementById("addProductModal")
        );

        if (modal) {
            modal.hide();
        }

        document.getElementById("addProductForm").reset();

        console.log("Product added successfully:", newProduct);
        alert("Product added successfully!");
    } catch (error) {
        console.error("Unable to add product!", error);
        alert("Unable to save product data.");
    }
}

// View Product Details

function viewProduct(productId) {
    const product = products.find(product =>
        Number(product.id) === Number(productId)
    );

    // Validate Product
    if (!product) {
        alert("Product not found!");
        return;
    }

    // Get Product Stock Status
    const status = getStockStatus(product.stock);

    // Display Product Information
    document.getElementById("viewProductId").textContent =
        "PRD-" + String(product.id).padStart(3, "0");

    document.getElementById("viewProductName").textContent = product.name;
    document.getElementById("viewProductCategory").textContent = product.category;
    document.getElementById("viewProductPrice").textContent = formatCurrency(product.price);
    document.getElementById("viewProductStock").textContent = product.stock + " units";

    // Display Product Image
    const productImage = document.getElementById("viewProductImage");

    productImage.src = product.image || "assets/img/logo.png";
    productImage.alt = product.name;

    // Display Product Stock Status
    document.getElementById("viewProductStatus").innerHTML = `
        <span class="product-stock-status ${status.className}">
            <span class="stock-dot"></span>
            ${status.text}
        </span>
    `;

    // Open View Product Modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("viewProductModal")
    );

    modal.show();
}

// Open Edit Product Modal

function openEditProductModal(productId) {
    const product = products.find(product =>
        Number(product.id) === Number(productId)
    );

    // Validate Product
    if (!product) {
        alert("Product not found!");
        return;
    }

    // Display Existing Product Details
    document.getElementById("editProductId").value = product.id;
    document.getElementById("editProductIdDisplay").textContent =
        "Product ID: PRD-" + String(product.id).padStart(3, "0");

    document.getElementById("editProductName").value = product.name;
    document.getElementById("editProductCategory").value = product.category;
    document.getElementById("editProductPrice").value = product.price;
    document.getElementById("editProductStock").value = product.stock;
    document.getElementById("editProductImage").value = product.image || "";

    // Open Edit Product Modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("editProductModal")
    );

    modal.show();
}

// Update Product

function updateProduct(event) {
    event.preventDefault();

    const productId = Number(document.getElementById("editProductId").value);
    const name = document.getElementById("editProductName").value.trim();
    const category = document.getElementById("editProductCategory").value;
    const price = Number(document.getElementById("editProductPrice").value);
    const stock = Number(document.getElementById("editProductStock").value);
    const image = document.getElementById("editProductImage").value.trim();

    // Validate Product Details
    if (!name || !["Burgers", "Fries", "Drinks", "Combos"].includes(category)) {
        alert("Please enter valid product details!");
        return;
    }

    if (!Number.isFinite(price) || price <= 0) {
        alert("Please enter a valid product price!");
        return;
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
        alert("Please enter a valid stock quantity!");
        return;
    }

    // Validate Product Image Path
    if (image && !/^assets\/img\/[^<>:"\\]+$/i.test(image)) {
        alert("Please enter a valid image path from assets/img!");
        return;
    }

    try {
        const currentProducts = getProducts();

        // Find Existing Product
        const productIndex = currentProducts.findIndex(product =>
            Number(product.id) === productId
        );

        if (productIndex === -1) {
            alert("Product not found!");
            return;
        }

        // Check Duplicate Product
        const duplicateProduct = currentProducts.some(product =>
            Number(product.id) !== productId &&
            product.name.toLowerCase() === name.toLowerCase()
        );

        if (duplicateProduct) {
            alert("Another product with this name already exists!");
            return;
        }

        // Update Product Object
        const updatedProduct = {
            ...currentProducts[productIndex],
            name: name,
            category: category,
            price: price,
            stock: stock,
            image: image || "assets/img/logo.png"
        };

        currentProducts[productIndex] = updatedProduct;

        // Save Updated Product Data
        saveProducts(currentProducts);
        products = currentProducts;

        // Update Product Interface
        resetFilters();
        updateProductStatistics(products);

        // Close Edit Product Modal
        const modal = bootstrap.Modal.getInstance(
            document.getElementById("editProductModal")
        );

        if (modal) {
            modal.hide();
        }

        console.log("Product updated successfully:", updatedProduct);
        alert("Product updated successfully!");
    } catch (error) {
        console.error("Unable to update product!", error);
        alert("Unable to save updated product data.");
    }
}

// Open Delete Product Modal

function openDeleteProductModal(productId) {
    const product = products.find(product =>
        Number(product.id) === Number(productId)
    );

    // Validate Product
    if (!product) {
        alert("Product not found!");
        return;
    }

    // Display Selected Product Details
    document.getElementById("deleteProductId").value = product.id;
    document.getElementById("deleteProductName").textContent = product.name;

    document.getElementById("deleteProductIdDisplay").textContent =
        "PRD-" + String(product.id).padStart(3, "0") + " · " + product.category;

    document.getElementById("deleteProductPrice").textContent =
        formatCurrency(product.price);

    // Display Product Image
    const productImage = document.getElementById("deleteProductImage");

    productImage.src = product.image || "assets/img/logo.png";
    productImage.alt = product.name;

    // Enable Confirm Delete Button
    document.getElementById("confirmDeleteBtn").disabled = false;

    // Open Delete Product Modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("deleteProductModal")
    );

    modal.show();
}

// Delete Product

function deleteProduct() {
    const deleteProductId = document.getElementById("deleteProductId");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const productId = Number(deleteProductId.value);

    // Validate Product ID
    if (!Number.isSafeInteger(productId) || productId <= 0) {
        alert("Invalid product ID!");
        return;
    }

    // Prevent Multiple Deletion
    if (confirmDeleteBtn.disabled) return;

    confirmDeleteBtn.disabled = true;

    try {
        const currentProducts = getProducts();

        // Find Selected Product
        const selectedProduct = currentProducts.find(product =>
            Number(product.id) === productId
        );

        if (!selectedProduct) {
            alert("Product not found!");
            confirmDeleteBtn.disabled = false;
            return;
        }

        // Preserve Product ID Sequence
        const highestId = currentProducts.reduce((highest, product) => {
            return Math.max(highest, Number(product.id));
        }, 0);

        const lastId =
            Number(localStorage.getItem("grillMasterLastProductId")) || 0;

        localStorage.setItem(
            "grillMasterLastProductId",
            String(Math.max(highestId, lastId))
        );

        // Remove Selected Product
        const updatedProducts = currentProducts.filter(product =>
            Number(product.id) !== productId
        );

        // Save Updated Product Data
        saveProducts(updatedProducts);
        products = updatedProducts;

        // Clear Selected Product ID
        deleteProductId.value = "";

        // Update Product Interface
        resetFilters();
        updateProductStatistics(products);

        // Close Delete Product Modal
        const modal = bootstrap.Modal.getInstance(
            document.getElementById("deleteProductModal")
        );

        if (modal) {
            modal.hide();
        }

        console.log("Product deleted successfully:", selectedProduct);
        alert("Product deleted successfully!");
    } catch (error) {
        console.error("Unable to delete product!", error);
        alert("Unable to complete product deletion. Please refresh and check.");
        confirmDeleteBtn.disabled = false;
    }
}

// Open Manage Stock Modal

function openManageStockModal(productId) {
    const product = products.find(product =>
        Number(product.id) === Number(productId)
    );

    // Validate Product
    if (!product) {
        alert("Product not found!");
        return;
    }

    // Reset Stock Form
    document.getElementById("manageStockForm").reset();

    // Display Product Information
    document.getElementById("stockProductId").value = product.id;
    document.getElementById("stockProductName").textContent = product.name;
    document.getElementById("stockProductIdDisplay").textContent =
        "PRD-" + String(product.id).padStart(3, "0") + " · " + product.category;

    document.getElementById("currentStock").textContent =
        product.stock + " units";

    // Calculate Stock Preview
    calculateUpdatedStock();

    // Open Manage Stock Modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("manageStockModal")
    );

    modal.show();
}

// Calculate Updated Stock

function calculateUpdatedStock() {
    const productId = Number(document.getElementById("stockProductId").value);
    const operation = document.getElementById("stockOperation").value;
    const quantity = Number(document.getElementById("stockQuantity").value);
    const reason = document.getElementById("stockReason").value;
    const updatedStock = document.getElementById("updatedStock");
    const stockError = document.getElementById("stockAdjustmentError");
    const updateStockBtn = document.getElementById("updateStockBtn");

    const product = products.find(product =>
        Number(product.id) === productId
    );

    // Reset Stock Preview
    stockError.textContent = "";
    updatedStock.classList.remove("invalid-stock");
    updateStockBtn.disabled = true;

    // Validate Product
    if (!product) {
        updatedStock.textContent = "0 units";
        stockError.textContent = "Product not found!";
        return;
    }

    // Validate Stock Operation
    if (!["add", "remove"].includes(operation)) {
        updatedStock.textContent = product.stock + " units";
        stockError.textContent = "Invalid stock operation!";
        return;
    }

    // Validate Stock Quantity
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        updatedStock.textContent = product.stock + " units";
        return;
    }

    // Calculate New Stock Quantity
    const newStock = operation === "add"
        ? product.stock + quantity
        : product.stock - quantity;

    updatedStock.textContent = newStock + " units";

    // Prevent Invalid Stock
    if (newStock < 0 || !Number.isSafeInteger(newStock)) {
        stockError.textContent = "Invalid or insufficient stock quantity!";
        updatedStock.classList.add("invalid-stock");
        return;
    }

    // Enable Update Stock Button
    updateStockBtn.disabled = !reason;
}

// Update Product Stock

function updateProductStock(event) {
    event.preventDefault();

    const productId = Number(document.getElementById("stockProductId").value);
    const operation = document.getElementById("stockOperation").value;
    const quantity = Number(document.getElementById("stockQuantity").value);
    const reason = document.getElementById("stockReason").value;
    const updateStockBtn = document.getElementById("updateStockBtn");

    // Prevent Multiple Stock Adjustments
    if (updateStockBtn.disabled) return;

    // Validate Product ID
    if (!Number.isSafeInteger(productId) || productId <= 0) {
        alert("Invalid product ID!");
        return;
    }

    // Validate Stock Operation
    if (!["add", "remove"].includes(operation)) {
        alert("Invalid stock operation!");
        return;
    }

    // Validate Stock Quantity
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        alert("Please enter a valid stock quantity!");
        return;
    }

    // Validate Stock Adjustment Reason
    const validReasons = [
        "Restocking",
        "Damaged Items",
        "Expired Items",
        "Inventory Correction",
        "Other"
    ];

    if (!validReasons.includes(reason)) {
        alert("Please select a valid adjustment reason!");
        return;
    }

    updateStockBtn.disabled = true;

    try {
        const currentProducts = getProducts();

        // Find Selected Product
        const productIndex = currentProducts.findIndex(product =>
            Number(product.id) === productId
        );

        if (productIndex === -1) {
            alert("Product not found!");
            updateStockBtn.disabled = false;
            return;
        }

        const product = currentProducts[productIndex];
        const previousStock = product.stock;

        // Calculate New Stock
        const newStock = operation === "add"
            ? previousStock + quantity
            : previousStock - quantity;

        // Prevent Invalid Stock
        if (newStock < 0 || !Number.isSafeInteger(newStock)) {
            products = currentProducts;
            document.getElementById("currentStock").textContent =
                previousStock + " units";

            calculateUpdatedStock();
            filterProducts();
            updateProductStatistics(products);

            alert("Invalid or insufficient stock quantity!");
            return;
        }

        // Update Product Object
        currentProducts[productIndex] = {
            ...product,
            stock: newStock
        };

        // Save Updated Product Data
        saveProducts(currentProducts);
        products = currentProducts;

        // Save Stock Adjustment History
        let historySaved = true;

        try {
            saveStockHistory({
                productId: product.id,
                productName: product.name,
                operation: operation,
                quantity: quantity,
                previousStock: previousStock,
                newStock: newStock,
                reason: reason,
                date: new Date().toISOString()
            });
        } catch (historyError) {
            historySaved = false;
            console.error("Unable to save stock history!", historyError);
        }

        // Update Product Interface
        filterProducts();
        updateProductStatistics(products);

        // Close Manage Stock Modal
        const modal = bootstrap.Modal.getInstance(
            document.getElementById("manageStockModal")
        );

        if (modal) {
            modal.hide();
        }

        // Reset Stock Form
        document.getElementById("manageStockForm").reset();
        document.getElementById("stockProductId").value = "";

        console.log(
            "Stock updated successfully:",
            currentProducts[productIndex]
        );

        if (historySaved) {
            alert("Product stock updated successfully!");
        } else {
            alert("Stock updated, but adjustment history could not be saved.");
        }
    } catch (error) {
        console.error("Unable to update product stock!", error);
        alert("Unable to complete stock adjustment. Please refresh and check.");
        calculateUpdatedStock();
    }
}

// Save Stock Adjustment History

function saveStockHistory(adjustment) {
    const history = JSON.parse(
        localStorage.getItem("grillMasterStockHistory") || "[]"
    );

    // Validate Stock History
    if (!Array.isArray(history)) {
        throw new Error("Invalid stock history data!");
    }

    // Add Stock Adjustment Record
    history.push(adjustment);

    // Save Stock History
    localStorage.setItem(
        "grillMasterStockHistory",
        JSON.stringify(history)
    );
}

// Initialize Product Management

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const productSearch = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const stockFilter = document.getElementById("stockFilter");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");
    const addProductBtn = document.getElementById("addProductBtn");
    const addProductForm = document.getElementById("addProductForm");
    const editProductForm = document.getElementById("editProductForm");
    const productsTableBody = document.getElementById("productsTableBody");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const manageStockForm = document.getElementById("manageStockForm");
    const stockOperation = document.getElementById("stockOperation");
    const stockQuantity = document.getElementById("stockQuantity");
    const stockReason = document.getElementById("stockReason");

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

    // Product Search
    if (productSearch) {
        productSearch.addEventListener("input", filterProducts);
    }

    // Category Filtering
    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterProducts);
    }

    // Stock Filtering
    if (stockFilter) {
        stockFilter.addEventListener("change", filterProducts);
    }

    // Reset Filters
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener("click", resetFilters);
    }

    // Add Product Modal
    if (addProductBtn) {
        addProductBtn.addEventListener("click", openAddProductModal);
    }

    // Add Product Form
    if (addProductForm) {
        addProductForm.addEventListener("submit", addProduct);
    }

    // Product Action Buttons
    if (productsTableBody) {
        productsTableBody.addEventListener("click", function (event) {
            const viewButton = event.target.closest(".view-product-btn");
            const editButton = event.target.closest(".edit-product-btn");
            const deleteButton = event.target.closest(".delete-product-btn");
            const stockButton = event.target.closest(".manage-stock-btn");

            // View Product Button
            if (viewButton) {
                viewProduct(viewButton.dataset.id);
            }

            // Edit Product Button
            if (editButton) {
                openEditProductModal(editButton.dataset.id);
            }

            // Delete Product Button
            if (deleteButton) {
                openDeleteProductModal(deleteButton.dataset.id);
            }

            // Manage Stock Button
            if (stockButton) {
                openManageStockModal(stockButton.dataset.id);
            }
        });
    }

    // Edit Product Form
    if (editProductForm) {
        editProductForm.addEventListener("submit", updateProduct);
    }

    // Confirm Delete Product
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener("click", deleteProduct);
    }

    // Manage Stock Form
    if (manageStockForm) {
        manageStockForm.addEventListener("submit", updateProductStock);
    }

    // Stock Operation
    if (stockOperation) {
        stockOperation.addEventListener("change", calculateUpdatedStock);
    }

    // Stock Quantity
    if (stockQuantity) {
        stockQuantity.addEventListener("input", calculateUpdatedStock);
    }

    // Stock Adjustment Reason
    if (stockReason) {
        stockReason.addEventListener("change", calculateUpdatedStock);
    }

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