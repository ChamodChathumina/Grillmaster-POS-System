// Grillmaster POS - Product Data

let products = [];

// Grillmaster POS - Customer Data

let customers = [];

// Global Variables

let selectedCategory = "All";
let cart = [];
let selectedCustomer = null;
let selectedPaymentMethod = "cash";
let payableAmount = 0;
let paymentProcessing = false;
let lastCompletedOrder = null;

// Load Product Data

function loadProductData() {
    products = getProducts();
    filterProducts();
}

// Validate Cart Inventory

function validateCartInventory(productList) {
    for (const item of cart) {
        const product = productList.find(product =>
            Number(product.id) === Number(item.id)
        );
        if (!product) {
            throw new Error(item.name + " is no longer available!");
        }
        if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
            throw new Error("Invalid product quantity!");
        }
        if (item.quantity > product.stock) {
            throw new Error("Insufficient stock for " + item.name);
        }
        if (item.price !== product.price) {
            throw new Error("Price changed for " + item.name + ". Please review your order.");
        }
    }
}

// Synchronize Cart Inventory

function synchronizeCartInventory() {
    products = getProducts();
    cart = cart.flatMap(item => {
        const product = products.find(product =>
            Number(product.id) === Number(item.id)
        );
        if (!product || product.stock <= 0) {
            return [];
        }
        return [{
            ...product,
            quantity: Math.min(item.quantity, product.stock)
        }];
    });
    filterProducts();
    displayCart();
}

// Prepare Updated Inventory

function prepareUpdatedInventory(productList) {
    validateCartInventory(productList);
    return productList.map(product => {
        const soldItem = cart.find(item =>
            Number(item.id) === Number(product.id)
        );
        if (!soldItem) {
            return product;
        }
        return {
            ...product,
            stock: product.stock - soldItem.quantity
        };
    });
}

// Display Products

function displayProducts(productList = products) {
    const productGrid = document.getElementById("productGrid");
    if (!productGrid) return;
    if (productList.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <i class="bi bi-search"></i>
                <h3>No products found</h3>
                <p>Try another product name or category.</p>
            </div>
        `;
        return;
    }
    let productCards = "";
    productList.forEach(product => {
        productCards += `
            <div class="product-card">
                <div class="product-image">
                    <img src="${escapeHTML(product.image)}"
                         alt="${escapeHTML(product.name)}"
                         loading="lazy">
                </div>
                <div class="product-details">
                    <div class="product-meta">
                        <span class="product-category">
                            ${escapeHTML(product.category)}
                        </span>
                        <span class="stock-status ${product.stock > 0 ? "in-stock" : "out-of-stock"}">
                            <i class="bi bi-circle-fill"></i>
                            ${product.stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                    </div>
                    <h3>${escapeHTML(product.name)}</h3>
                    <div class="product-price">
                        ${formatCurrency(product.price)}
                    </div>
                    <button type="button"
                        class="add-to-cart-btn"
                        data-id="${Number(product.id)}"
                        ${product.stock <= 0 ? "disabled" : ""}>
                        <i class="bi bi-plus-lg"></i>
                        Add to Order
                    </button>
                </div>
            </div>
        `;
    });
    productGrid.innerHTML = productCards;
}

// Product Search and Filtering

function filterProducts() {
    const productSearch = document.getElementById("productSearch");
    const searchText = productSearch
        ? productSearch.value.toLowerCase().trim()
        : "";
    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchText);
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    displayProducts(filteredProducts);
}

// Add Product To Cart

function addToCart(productId) {
    if (paymentProcessing) return;
    try {
        synchronizeCartInventory();
        const product = products.find(item =>
            Number(item.id) === Number(productId)
        );
        if (!product || product.stock <= 0) {
            alert("This product is out of stock!");
            return;
        }
        const existingItem = cart.find(item =>
            Number(item.id) === Number(productId)
        );
        if (existingItem) {
            if (existingItem.quantity >= product.stock) {
                alert("Not enough stock available!");
                return;
            }
            existingItem.quantity++;
        } else {
            cart.push({
                ...product,
                quantity: 1
            });
        }
        displayCart();
    } catch (error) {
        console.error("Unable to load product inventory!", error);
        alert("Unable to load product inventory.");
    }
}

// Increase Product Quantity

function increaseQuantity(productId) {
    addToCart(productId);
}

// Decrease Product Quantity

function decreaseQuantity(productId) {
    if (paymentProcessing) return;
    const item = cart.find(item =>
        Number(item.id) === Number(productId)
    );
    if (!item) return;
    if (item.quantity > 1) {
        item.quantity--;
    } else {
        cart = cart.filter(item =>
            Number(item.id) !== Number(productId)
        );
    }
    displayCart();
}

// Remove Product from Cart

function removeFromCart(productId) {
    if (paymentProcessing) return;
    cart = cart.filter(item =>
        Number(item.id) !== Number(productId)
    );
    displayCart();
}

// Display Cart Items

function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const clearOrderBtn = document.getElementById("clearOrderBtn");
    if (!cartItems) {
        console.error("Cart container not found!");
        return;
    }

    // Empty Cart
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="bi bi-cart3"></i>
                <h4>Your cart is empty</h4>
                <p>Select products to start an order.</p>
            </div>
        `;
        if (checkoutBtn) checkoutBtn.disabled = true;
        if (clearOrderBtn) clearOrderBtn.disabled = true;
        resetDiscount();
        updateOrderSummary();
        return;
    }

    // Generate Cart Items
    let cartHTML = "";
    cart.forEach(item => {
        cartHTML += `
            <div class="cart-item">
                <img src="${escapeHTML(item.image)}"
                     alt="${escapeHTML(item.name)}"
                     class="cart-item-image">
                <div class="cart-item-details">
                    <h4>${escapeHTML(item.name)}</h4>
                    <p>${formatCurrency(item.price)}</p>
                    <div class="quantity-controls">
                        <button type="button"
                            class="quantity-btn decrease-btn"
                            data-id="${Number(item.id)}"
                            aria-label="Decrease quantity">
                            <i class="bi bi-dash"></i>
                        </button>
                        <span class="quantity-value">
                            ${item.quantity}
                        </span>
                        <button type="button"
                            class="quantity-btn increase-btn"
                            data-id="${Number(item.id)}"
                            aria-label="Increase quantity"
                            ${item.quantity >= item.stock ? "disabled" : ""}>
                            <i class="bi bi-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="cart-item-actions">
                    <div class="cart-item-total">
                        ${formatCurrency(item.price * item.quantity)}
                    </div>
                    <button type="button"
                        class="remove-item-btn"
                        data-id="${Number(item.id)}"
                        aria-label="Remove product">
                        <i class="bi bi-trash3"></i>
                    </button>
                </div>
            </div>
        `;
    });
    cartItems.innerHTML = cartHTML;
    if (checkoutBtn) checkoutBtn.disabled = false;
    if (clearOrderBtn) clearOrderBtn.disabled = false;
    updateOrderSummary();
}

// Format Currency

function formatCurrency(amount) {
    return "Rs. " + amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Calculate Subtotal

function calculateSubtotal() {
    return cart.reduce((total, item) => {
        return total + item.price * item.quantity;
    }, 0);
}

// Calculate Discount

function calculateDiscount(subtotal) {
    const discountType = document.getElementById("discountType");
    const discountValue = document.getElementById("discountValue");
    if (!discountType || !discountValue) return 0;
    let value = Number(discountValue.value);
    if (!Number.isFinite(value) || value < 0) {
        value = 0;
    }
    if (discountType.value === "percentage") {
        value = Math.min(value, 100);
        return Math.round(subtotal * value) / 100;
    }
    if (discountType.value === "fixed") {
        return Math.round(Math.min(value, subtotal) * 100) / 100;
    }
    return 0;
}

// Update Order Summary

function updateOrderSummary() {
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    const subtotalElement = document.getElementById("subtotal");
    const discountElement = document.getElementById("discountAmount");
    const totalElement = document.getElementById("totalAmount");
    if (subtotalElement) {
        subtotalElement.textContent = formatCurrency(subtotal);
    }
    if (discountElement) {
        discountElement.textContent = formatCurrency(discount);
    }
    if (totalElement) {
        totalElement.textContent = formatCurrency(total);
    }
}

// Reset Discount

function resetDiscount() {
    const discountType = document.getElementById("discountType");
    const discountValue = document.getElementById("discountValue");
    if (discountType) {
        discountType.value = "none";
    }
    if (discountValue) {
        discountValue.value = "";
        discountValue.disabled = true;
        discountValue.placeholder = "0";
        discountValue.removeAttribute("max");
    }
}

// Clear Current Order

function clearOrder() {
    if (cart.length === 0 || paymentProcessing) return;
    if (confirm("Are you sure you want to clear this order?")) {
        cart = [];
        resetDiscount();
        resetCustomer();
        displayCart();
    }
}

// Load Customer Data

function loadCustomerData() {
    const selectedId = selectedCustomer
        ? selectedCustomer.id
        : null;
    customers = getCustomers();
    selectedCustomer = selectedId === null
        ? null
        : customers.find(customer =>
            Number(customer.id) === Number(selectedId)
        ) || null;
    displayCustomers();
    const customerSelect = document.getElementById("customerSelect");
    if (customerSelect) {
        customerSelect.value = selectedCustomer
            ? String(selectedCustomer.id)
            : "";
    }
    displayCustomerInfo();
}

// Display Customers

function displayCustomers() {
    const customerSelect = document.getElementById("customerSelect");
    if (!customerSelect) return;
    customerSelect.innerHTML = `
        <option value="">Walk-in Customer</option>
    `;
    customers.forEach(customer => {
        const option = document.createElement("option");
        option.value = customer.id;
        option.textContent = customer.name;
        customerSelect.appendChild(option);
    });
}

// Select Customer

function selectCustomer(customerId) {
    if (paymentProcessing) return;
    selectedCustomer = customerId === ""
        ? null
        : customers.find(customer =>
            Number(customer.id) === Number(customerId)
        ) || null;
    displayCustomerInfo();
}

// Reset Customer Selection

function resetCustomer() {
    selectedCustomer = null;
    const customerSelect = document.getElementById("customerSelect");
    if (customerSelect) {
        customerSelect.value = "";
    }
    displayCustomerInfo();
}

// Display Customer Information

function displayCustomerInfo() {
    const customerInfo = document.getElementById("customerInfo");
    if (!customerInfo) return;
    if (!selectedCustomer) {
        customerInfo.innerHTML = `
            <div class="customer-avatar">
                <i class="bi bi-person-fill"></i>
            </div>
            <div class="customer-details">
                <h4>Walk-in Customer</h4>
                <p>No registration required</p>
            </div>
        `;
        return;
    }
    const initials = selectedCustomer.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(name => name.charAt(0).toUpperCase())
        .join("");
    customerInfo.innerHTML = `
        <div class="customer-avatar registered-avatar">
            ${escapeHTML(initials)}
        </div>
        <div class="customer-details">
            <h4>${escapeHTML(selectedCustomer.name)}</h4>
            <p>
                <i class="bi bi-telephone"></i>
                ${escapeHTML(selectedCustomer.phone)}
            </p>
            <span class="customer-status">
                Registered Customer
            </span>
        </div>
    `;
}

// Validate Selected Customer

function validateSelectedCustomer() {
    if (!selectedCustomer) return;
    const currentCustomers = getCustomers();
    const currentCustomer = currentCustomers.find(customer =>
        Number(customer.id) === Number(selectedCustomer.id)
    );
    if (!currentCustomer) {
        loadCustomerData();
        throw new Error(
            "Selected customer no longer exists. Please select another customer."
        );
    }
    selectedCustomer = currentCustomer;
}

// Open Payment Modal

function openPaymentModal() {
    if (cart.length === 0 || paymentProcessing) return;

    // Validate Current Inventory and Customer
    try {
        const currentProducts = getProducts();
        validateCartInventory(currentProducts);
        validateSelectedCustomer();
        loadCustomerData();
    } catch (error) {
        alert(error.message);
        try {
            synchronizeCartInventory();
        } catch (syncError) {
            console.error("Unable to synchronize inventory!", syncError);
        }
        return;
    }

    // Validate Required HTML Elements
    const requiredIds = [
        "paymentModal",
        "paymentTotal",
        "cashReceived",
        "cashPaymentSection",
        "cardPaymentSection",
        "paymentBalance",
        "balanceLabel",
        "paymentError",
        "confirmPaymentBtn",
        "paymentSuccessModal",
        "successAmount"
    ];
    const missingElements = requiredIds.filter(id => {
        return !document.getElementById(id);
    });
    if (missingElements.length > 0) {
        console.error("Missing HTML elements:", missingElements);
        alert("Missing HTML elements: " + missingElements.join(", "));
        return;
    }
    if (typeof bootstrap === "undefined" || !bootstrap.Modal) {
        console.error("Bootstrap JavaScript is not loaded!");
        alert("Bootstrap JavaScript is not loaded!");
        return;
    }

    // Calculate Payable Amount
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    payableAmount = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    document.getElementById("paymentTotal").textContent =
        formatCurrency(payableAmount);
    document.getElementById("cashReceived").value = "";
    selectPaymentMethod("cash");

    // Display Payment Modal
    const paymentModal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("paymentModal")
    );
    paymentModal.show();
}

// Select Payment Method

function selectPaymentMethod(method) {
    if (method !== "cash" && method !== "card") return;
    if (paymentProcessing) return;
    selectedPaymentMethod = method;
    const paymentMethods = document.querySelectorAll(".payment-method");
    const cashSection = document.getElementById("cashPaymentSection");
    const cardSection = document.getElementById("cardPaymentSection");
    if (!cashSection || !cardSection) return;
    paymentMethods.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.method === method
        );
    });
    cashSection.hidden = method !== "cash";
    cardSection.hidden = method !== "card";
    calculatePaymentBalance();
}

// Calculate Payment Balance

function calculatePaymentBalance() {
    const cashInput = document.getElementById("cashReceived");
    const paymentBalance = document.getElementById("paymentBalance");
    const balanceLabel = document.getElementById("balanceLabel");
    const paymentError = document.getElementById("paymentError");
    const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");
    if (!cashInput || !paymentBalance || !balanceLabel ||
        !paymentError || !confirmPaymentBtn) return;

    // Card Payment
    if (selectedPaymentMethod === "card") {
        confirmPaymentBtn.disabled = paymentProcessing || cart.length === 0;
        paymentError.textContent = "";
        return;
    }

    // Cash Payment
    const cashReceived = Number(cashInput.value);
    const validCash =
        (cashInput.value.trim() !== "" || payableAmount === 0) &&
        Number.isFinite(cashReceived) &&
        cashReceived >= 0 &&
        cashInput.validity.valid;
    const balance = validCash
        ? Math.round((cashReceived - payableAmount) * 100) / 100
        : -payableAmount;
    paymentBalance.textContent = formatCurrency(Math.abs(balance));
    if (!validCash || cashReceived < payableAmount) {
        balanceLabel.textContent = "Remaining Amount";
        paymentBalance.style.color = "#ef4444";
        paymentError.textContent = "Enter a valid and sufficient cash amount!";
        confirmPaymentBtn.disabled = true;
    } else {
        balanceLabel.textContent = "Balance to Customer";
        paymentBalance.style.color = "#84cc16";
        paymentError.textContent = "";
        confirmPaymentBtn.disabled = paymentProcessing || cart.length === 0;
    }
}

// Set Quick Cash Amount

function setQuickCash(amount) {
    const cashInput = document.getElementById("cashReceived");
    if (!cashInput || paymentProcessing) return;
    cashInput.value = amount === "exact"
        ? payableAmount
        : Number(amount);
    calculatePaymentBalance();
}

// Confirm Payment

function confirmPayment() {
    if (cart.length === 0 || paymentProcessing) return;
    const cashInput = document.getElementById("cashReceived");
    const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");
    const successAmount = document.getElementById("successAmount");
    const paymentModalElement = document.getElementById("paymentModal");
    const successModalElement = document.getElementById("paymentSuccessModal");
    if (!cashInput || !confirmPaymentBtn || !successAmount ||
        !paymentModalElement || !successModalElement) {
        console.error("Payment confirmation elements not found!");
        return;
    }
    if (typeof bootstrap === "undefined" || !bootstrap.Modal) {
        console.error("Bootstrap JavaScript is not loaded!");
        return;
    }
    if (!paymentModalElement.classList.contains("show")) return;

    // Validate Payment Amount
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    payableAmount = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    const cashReceived = Number(cashInput.value);
    if (selectedPaymentMethod === "cash" &&
        ((cashInput.value.trim() === "" && payableAmount > 0) ||
            !cashInput.validity.valid ||
            !Number.isFinite(cashReceived) ||
            cashReceived < 0 ||
            cashReceived < payableAmount)) {
        alert("Enter a valid and sufficient cash amount!");
        calculatePaymentBalance();
        return;
    }

    // Prevent Multiple Payments
    paymentProcessing = true;
    confirmPaymentBtn.disabled = true;

    // Save Order and Update Inventory
    try {
        saveCompletedOrder();
    } catch (error) {
        console.error("Unable to complete order!", error);
        alert(error.message || "Unable to complete order.");
        paymentProcessing = false;
        const modal = bootstrap.Modal.getOrCreateInstance(
            paymentModalElement
        );
        modal.hide();
        try {
            synchronizeCartInventory();
            loadCustomerData();
        } catch (syncError) {
            console.error("Unable to synchronize POS data!", syncError);
        }
        return;
    }

    // Display Payment Success
    successAmount.textContent = formatCurrency(lastCompletedOrder.total);
    const paymentModal = bootstrap.Modal.getOrCreateInstance(
        paymentModalElement
    );
    const successModal = bootstrap.Modal.getOrCreateInstance(
        successModalElement
    );
    paymentModalElement.addEventListener("hidden.bs.modal", function () {
        resetAfterPayment();
        successModal.show();
        paymentProcessing = false;
    }, { once: true });
    paymentModal.hide();
}

// Reset Order After Payment

function resetAfterPayment() {
    cart = [];
    payableAmount = 0;
    selectedPaymentMethod = "cash";
    const cashInput = document.getElementById("cashReceived");
    const paymentError = document.getElementById("paymentError");
    const paymentBalance = document.getElementById("paymentBalance");
    const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");
    const orderNumber = document.getElementById("orderNumber");
    if (cashInput) {
        cashInput.value = "";
    }
    if (paymentError) {
        paymentError.textContent = "";
    }
    if (paymentBalance) {
        paymentBalance.textContent = formatCurrency(0);
    }
    if (confirmPaymentBtn) {
        confirmPaymentBtn.disabled = true;
    }
    if (orderNumber) {
        orderNumber.textContent = "New Order";
    }
    resetDiscount();
    resetCustomer();
    displayCart();

    // Refresh Product Inventory
    filterProducts();

    // Refresh Customer Data
    try {
        loadCustomerData();
    } catch (error) {
        console.error("Unable to refresh customer data!", error);
    }
}

// Get Saved Orders

function getSavedOrders() {
    try {
        const savedOrders = localStorage.getItem("grillMasterOrders");
        if (savedOrders === null) return [];
        const orders = JSON.parse(savedOrders);
        if (!Array.isArray(orders)) {
            throw new Error("Invalid saved order data!");
        }
        return orders;
    } catch (error) {
        console.error("Unable to load saved orders!", error);
        throw error;
    }
}

// Generate Order ID

function generateOrderId(orders) {
    const lastNumber = orders.reduce((highest, order) => {
        const match = String(order?.id || "").match(/^ORD-(\d+)$/);
        if (!match) return highest;
        const number = Number(match[1]);
        return Number.isSafeInteger(number)
            ? Math.max(highest, number)
            : highest;
    }, 0);
    return "ORD-" + String(lastNumber + 1).padStart(4, "0");
}

// Save Completed Order

function saveCompletedOrder() {
    const orders = getSavedOrders();
    const currentProducts = getProducts();

    // Validate Selected Customer
    validateSelectedCustomer();

    // Validate and Prepare Inventory
    const updatedProducts = prepareUpdatedInventory(currentProducts);

    // Calculate Order Details
    const subtotal = calculateSubtotal();
    const discount = calculateDiscount(subtotal);
    const cashReceived = selectedPaymentMethod === "cash"
        ? Number(document.getElementById("cashReceived").value)
        : payableAmount;

    // Create Order Object
    const order = {
        id: generateOrderId(orders),
        date: new Date().toISOString(),
        cashier: "Admin",
        customer: selectedCustomer
            ? { ...selectedCustomer }
            : {
                id: null,
                name: "Walk-in Customer"
            },
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity
        })),
        subtotal: subtotal,
        discount: discount,
        total: payableAmount,
        paymentMethod: selectedPaymentMethod,
        cashReceived: cashReceived,
        balance: selectedPaymentMethod === "cash"
            ? Math.round((cashReceived - payableAmount) * 100) / 100
            : 0,
        status: "Completed"
    };

    // Prepare Updated Order Data
    const updatedOrders = [...orders, order];
    const orderData = JSON.stringify(updatedOrders);

    // Save Updated Product Inventory
    saveProducts(updatedProducts);

    // Save Completed Order
    try {
        localStorage.setItem(
            "grillMasterOrders",
            orderData
        );
    } catch (error) {

        // Restore Inventory if Order Saving Fails
        try {
            saveProducts(currentProducts);
        } catch (rollbackError) {
            console.error("Inventory restoration failed!", rollbackError);
            throw new Error(
                "Inventory restoration failed. Check inventory before retrying."
            );
        }
        throw error;
    }

    // Update Global Product Data
    products = updatedProducts;
    lastCompletedOrder = order;

    console.log("Order saved successfully:", order.id);
    console.log("Product inventory updated successfully!");
    console.log("Customer information saved successfully!");

    return order;
}

// Escape HTML

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Generate Receipt

function generateReceipt(order) {
    const receiptContent = document.getElementById("receiptContent");
    if (!receiptContent || !order) return;

    // Generate Receipt Items
    let receiptItems = "";
    order.items.forEach(item => {
        receiptItems += `
            <tr>
                <td>
                    <strong>${escapeHTML(item.name)}</strong>
                    <small>
                        ${item.quantity} x ${formatCurrency(item.price)}
                    </small>
                </td>
                <td>${formatCurrency(item.total)}</td>
            </tr>
        `;
    });
    const orderDate = new Date(order.date).toLocaleString("en-LK");

    // Generate Receipt Content
    receiptContent.innerHTML = `
        <div class="receipt-header">
            <h1>Grill<span>Master</span></h1>
            <p>BURGER SHOP</p>
            <h4>SALES RECEIPT</h4>
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-information">
            <p>
                <span>Order ID:</span>
                <strong>${escapeHTML(order.id)}</strong>
            </p>
            <p>
                <span>Date:</span>
                <strong>${escapeHTML(orderDate)}</strong>
            </p>
            <p>
                <span>Cashier:</span>
                <strong>${escapeHTML(order.cashier)}</strong>
            </p>
            <p>
                <span>Customer:</span>
                <strong>${escapeHTML(order.customer.name)}</strong>
            </p>
        </div>
        <div class="receipt-divider"></div>
        <table class="receipt-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                ${receiptItems}
            </tbody>
        </table>
        <div class="receipt-divider"></div>
        <div class="receipt-information">
            <p>
                <span>Subtotal</span>
                <strong>${formatCurrency(order.subtotal)}</strong>
            </p>
            <p>
                <span>Discount</span>
                <strong>${formatCurrency(order.discount)}</strong>
            </p>
        </div>
        <div class="receipt-total">
            <span>TOTAL</span>
            <strong>${formatCurrency(order.total)}</strong>
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-information">
            <p>
                <span>Payment Method</span>
                <strong>
                    ${order.paymentMethod === "cash" ? "Cash" : "Card"}
                </strong>
            </p>
            ${order.paymentMethod === "cash" ? `
                <p>
                    <span>Cash Received</span>
                    <strong>${formatCurrency(order.cashReceived)}</strong>
                </p>
                <p>
                    <span>Balance</span>
                    <strong>${formatCurrency(order.balance)}</strong>
                </p>
            ` : ""}
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-footer">
            <h4>Thank you for your order!</h4>
            <p>Visit us again</p>
            <small>Powered by GrillMaster POS</small>
        </div>
    `;
}

// Open Receipt Modal

function openReceiptModal() {
    if (!lastCompletedOrder) {
        alert("No completed order found!");
        return;
    }
    const successModalElement = document.getElementById("paymentSuccessModal");
    const receiptModalElement = document.getElementById("receiptModal");
    const receiptContent = document.getElementById("receiptContent");
    if (!successModalElement || !receiptModalElement || !receiptContent) {
        console.error("Receipt modal elements not found!");
        alert("Receipt modal elements not found!");
        return;
    }
    if (typeof bootstrap === "undefined" || !bootstrap.Modal) {
        console.error("Bootstrap JavaScript is not loaded!");
        return;
    }
    generateReceipt(lastCompletedOrder);
    const successModal = bootstrap.Modal.getOrCreateInstance(
        successModalElement
    );
    const receiptModal = bootstrap.Modal.getOrCreateInstance(
        receiptModalElement
    );
    if (successModalElement.classList.contains("show")) {
        successModalElement.addEventListener("hidden.bs.modal", function () {
            receiptModal.show();
        }, { once: true });
        successModal.hide();
    } else {
        receiptModal.show();
    }
}

// Print Receipt

function printReceipt() {
    if (!lastCompletedOrder) {
        alert("No receipt available to print!");
        return;
    }
    const receiptModal = document.getElementById("receiptModal");
    if (!receiptModal || !receiptModal.classList.contains("show")) return;
    generateReceipt(lastCompletedOrder);
    window.print();
}

// Initialize POS Terminal

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const productSearch = document.getElementById("productSearch");
    const categoryButtons = document.querySelectorAll(".category-btn");
    const productGrid = document.getElementById("productGrid");
    const clearOrderBtn = document.getElementById("clearOrderBtn");
    const cartItems = document.getElementById("cartItems");
    const discountType = document.getElementById("discountType");
    const discountValue = document.getElementById("discountValue");
    const customerSelect = document.getElementById("customerSelect");

    // Payment Controls
    const checkoutBtn = document.getElementById("checkoutBtn");
    const cashReceived = document.getElementById("cashReceived");
    const confirmPaymentBtn = document.getElementById("confirmPaymentBtn");
    const paymentMethods = document.querySelectorAll(".payment-method");
    const quickCashButtons = document.querySelectorAll(".quick-cash-btn");

    // Receipt Controls
    const viewReceiptBtn = document.getElementById("viewReceiptBtn");
    const printReceiptBtn = document.getElementById("printReceiptBtn");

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

    // Real-time Product Search
    if (productSearch) {
        productSearch.addEventListener("input", filterProducts);
    }

    // Category Filtering
    categoryButtons.forEach(button => {
        button.addEventListener("click", function () {
            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
            });
            this.classList.add("active");
            selectedCategory = this.dataset.category;
            filterProducts();
        });
    });

    // Add to Order Buttons
    if (productGrid) {
        productGrid.addEventListener("click", function (event) {
            const button = event.target.closest(".add-to-cart-btn");
            if (!button || button.disabled) return;
            const productId = Number(button.dataset.id);
            addToCart(productId);
        });
    }

    // Clear Order Button
    if (clearOrderBtn) {
        clearOrderBtn.addEventListener("click", clearOrder);
    }

    // Cart Button Events
    if (cartItems) {
        cartItems.addEventListener("click", function (event) {
            const button = event.target.closest("button[data-id]");
            if (!button || button.disabled) return;
            const productId = Number(button.dataset.id);
            if (button.classList.contains("increase-btn")) {
                increaseQuantity(productId);
            } else if (button.classList.contains("decrease-btn")) {
                decreaseQuantity(productId);
            } else if (button.classList.contains("remove-item-btn")) {
                removeFromCart(productId);
            }
        });
    }

    // Discount Controls
    if (discountType && discountValue) {
        discountType.addEventListener("change", function () {
            discountValue.value = "";
            discountValue.disabled = this.value === "none";
            if (this.value === "percentage") {
                discountValue.max = 100;
                discountValue.placeholder = "Enter %";
            } else if (this.value === "fixed") {
                discountValue.removeAttribute("max");
                discountValue.placeholder = "Enter amount";
            } else {
                discountValue.removeAttribute("max");
                discountValue.placeholder = "0";
            }
            updateOrderSummary();
        });
        discountValue.addEventListener("input", function () {
            if (Number(this.value) < 0) {
                this.value = 0;
            }
            if (discountType.value === "percentage" &&
                Number(this.value) > 100) {
                this.value = 100;
            }
            if (discountType.value === "fixed" &&
                Number(this.value) > calculateSubtotal()) {
                this.value = calculateSubtotal();
            }
            updateOrderSummary();
        });
    }

    // Customer Selection Event
    if (customerSelect) {
        customerSelect.addEventListener("change", function () {
            selectCustomer(this.value);
        });
    }

    // Open Payment Modal Event
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", openPaymentModal);
    }

    // Payment Method Events
    paymentMethods.forEach(button => {
        button.addEventListener("click", function () {
            selectPaymentMethod(this.dataset.method);
        });
    });

    // Cash Received Event
    if (cashReceived) {
        cashReceived.addEventListener("input", function () {
            if (Number(this.value) < 0) {
                this.value = 0;
            }
            calculatePaymentBalance();
        });
    }

    // Quick Cash Button Events
    quickCashButtons.forEach(button => {
        button.addEventListener("click", function () {
            setQuickCash(this.dataset.amount);
        });
    });

    // Confirm Payment Event
    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener("click", confirmPayment);
    }

    // View Receipt Event
    if (viewReceiptBtn) {
        viewReceiptBtn.addEventListener("click", openReceiptModal);
    }

    // Print Receipt Event
    if (printReceiptBtn) {
        printReceiptBtn.addEventListener("click", printReceipt);
    }

    // Initialize Products, Customers and Cart
    try {
        loadProductData();
        displayCart();
        loadCustomerData();
        console.log("GrillMaster POS initialized successfully!");
    } catch (error) {
        console.error("Unable to initialize POS Terminal!", error);
        alert("Unable to load saved product or customer data.");
    }

    // Synchronize Product Inventory
    window.addEventListener("storage", function (event) {
        if (event.key !== PRODUCT_STORAGE_KEY || paymentProcessing) {
            return;
        }
        const paymentModal = document.getElementById("paymentModal");
        if (paymentModal && paymentModal.classList.contains("show")) {
            return;
        }
        try {
            synchronizeCartInventory();
            console.log("Product inventory synchronized!");
        } catch (error) {
            console.error("Unable to synchronize inventory!", error);
        }
    });

    // Synchronize Customer Data
    window.addEventListener("storage", function (event) {
        if (event.key !== CUSTOMER_STORAGE_KEY || paymentProcessing) {
            return;
        }
        const paymentModal = document.getElementById("paymentModal");
        if (paymentModal && paymentModal.classList.contains("show")) {
            return;
        }
        try {
            loadCustomerData();
            console.log("Customer data synchronized successfully!");
        } catch (error) {
            console.error("Unable to synchronize customer data!", error);
        }
    });

    // Refresh Customer Data After Closing Payment Modal
    const paymentModalElement = document.getElementById("paymentModal");
    if (paymentModalElement) {
        paymentModalElement.addEventListener("hidden.bs.modal", function () {
            if (paymentProcessing) return;
            try {
                loadCustomerData();
            } catch (error) {
                console.error("Unable to refresh customer data!", error);
            }
        });
    }
});