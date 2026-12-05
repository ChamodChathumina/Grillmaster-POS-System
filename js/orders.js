// GrillMaster POS - Order Management

const ORDER_STORAGE_KEY = "grillMasterOrders";
const ORDER_ID_STORAGE_KEY = "grillMasterLastOrderId";

// Global Variables

let orders = [];
let selectedOrderId = null;

// Get Saved Orders

function getSavedOrders() {
    const savedOrders = localStorage.getItem(ORDER_STORAGE_KEY);
    if (savedOrders === null) return [];
    const orderList = JSON.parse(savedOrders);
    if (!Array.isArray(orderList)) {
        throw new Error("Invalid order storage data!");
    }
    return orderList;
}

// Save Orders

function saveOrders(orderList) {
    localStorage.setItem(
        ORDER_STORAGE_KEY,
        JSON.stringify(orderList)
    );
}

// Format Currency

function formatCurrency(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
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

// Format Order Date

function formatOrderDate(date) {
    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Format Order Time

function formatOrderTime(date) {
    return new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Get Customer Name

function getCustomerName(order) {
    return order.customer?.name || "Walk-in Customer";
}

// Get Payment Badge

function getPaymentBadge(method) {
    if (method === "cash") {
        return `
            <span class="payment-badge cash">
                <i class="bi bi-cash-stack"></i>
                Cash
            </span>
        `;
    }
    if (method === "card") {
        return `
            <span class="payment-badge card">
                <i class="bi bi-credit-card"></i>
                Card
            </span>
        `;
    }
    return escapeHTML(method || "Unknown");
}

// Get Order Status Badge

function getOrderStatusBadge(status) {
    const className = status === "Completed"
        ? "completed"
        : status === "Cancelled"
            ? "cancelled"
            : "";
    return `
        <span class="order-status-badge ${className}">
            <span class="order-status-dot"></span>
            ${escapeHTML(status)}
        </span>
    `;
}

// Update Order Statistics

function updateOrderStatistics() {
    const completedOrders = orders.filter(order =>
        order.status === "Completed"
    );
    const cancelledOrders = orders.filter(order =>
        order.status === "Cancelled"
    );
    const totalRevenue = completedOrders.reduce((total, order) => {
        return total + Number(order.total);
    }, 0);
    document.getElementById("totalOrders").textContent =
        orders.length;
    document.getElementById("completedOrders").textContent =
        completedOrders.length;
    document.getElementById("cancelledOrders").textContent =
        cancelledOrders.length;
    document.getElementById("totalRevenue").textContent =
        formatCurrency(totalRevenue);
}

// Display Orders

function displayOrders(orderList = orders) {
    const ordersTableBody = document.getElementById("ordersTableBody");
    const ordersCount = document.getElementById("ordersCount");
    ordersTableBody.innerHTML = "";

    // Empty Order Table
    if (orderList.length === 0) {
        ordersTableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="empty-products">
                        <i class="bi bi-receipt"></i>
                        <h4>No orders found</h4>
                        <p>Create a new order or change your filters.</p>
                    </div>
                </td>
            </tr>
        `;
        ordersCount.textContent =
            "Showing 0 of " + orders.length + " orders";
        return;
    }

    // Sort Orders By Date
    const sortedOrders = [...orderList].sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });

    // Generate Order Rows
    sortedOrders.forEach(order => {
        const itemCount = order.items.reduce((total, item) => {
            return total + Number(item.quantity);
        }, 0);
        const isCancelled = order.status === "Cancelled";
        const isCompleted = order.status === "Completed";
        const orderId = escapeHTML(order.id);
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>
                <span class="product-id">${orderId}</span>
            </td>
            <td>
                <div class="order-customer-info">
                    <h4>${escapeHTML(getCustomerName(order))}</h4>
                    <span>
                        ${escapeHTML(order.customer?.phone || "Walk-in / No phone")}
                    </span>
                </div>
            </td>
            <td>
                <div class="order-date">
                    <span>${formatOrderDate(order.date)}</span>
                    <small>${formatOrderTime(order.date)}</small>
                </div>
            </td>
            <td>
                <span class="order-item-count">
                    ${itemCount} items
                </span>
            </td>
            <td>
                <span class="order-total-price">
                    ${formatCurrency(order.total)}
                </span>
            </td>
            <td>
                ${getPaymentBadge(order.paymentMethod)}
            </td>
            <td>
                ${getOrderStatusBadge(order.status)}
            </td>
            <td>
                <div class="order-actions">
                    <button type="button"
                        class="product-action-btn view-order-btn"
                        data-id="${orderId}"
                        title="View Order"
                        aria-label="View Order">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button type="button"
                        class="product-action-btn edit-order-btn"
                        data-id="${orderId}"
                        title="Edit Order"
                        aria-label="Edit Order"
                        ${!isCompleted ? "disabled" : ""}>
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button type="button"
                        class="product-action-btn receipt-order-btn"
                        data-id="${orderId}"
                        title="View Receipt"
                        aria-label="View Receipt">
                        <i class="bi bi-receipt"></i>
                    </button>
                    <button type="button"
                        class="product-action-btn cancel-order-btn"
                        data-id="${orderId}"
                        title="Cancel Order"
                        aria-label="Cancel Order"
                        ${!isCompleted ? "disabled" : ""}>
                        <i class="bi bi-x-circle"></i>
                    </button>
                    <button type="button"
                        class="product-action-btn delete-order-btn"
                        data-id="${orderId}"
                        title="Delete Order"
                        aria-label="Delete Order"
                        ${!isCancelled ? "disabled" : ""}>
                        <i class="bi bi-trash3"></i>
                    </button>
                </div>
            </td>
        `;
        ordersTableBody.appendChild(row);
    });
    ordersCount.textContent =
        "Showing " + orderList.length +
        " of " + orders.length + " orders";
}

// Check Order Date Filter

function matchesOrderDate(orderDate, filter) {
    if (filter === "All") return true;
    const date = new Date(orderDate);
    const today = new Date();
    if (Number.isNaN(date.getTime())) return false;
    if (date > today) return false;
    if (filter === "today") {
        return date.toDateString() === today.toDateString();
    }
    if (filter === "week") {
        const startDate = new Date(today);
        startDate.setHours(0, 0, 0, 0);
        startDate.setDate(startDate.getDate() - 6);
        return date >= startDate;
    }
    if (filter === "month") {
        return date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    }
    return true;
}

// Filter Orders

function filterOrders() {
    const searchText = document.getElementById("orderSearch")
        .value.toLowerCase().trim();
    const statusFilter =
        document.getElementById("orderStatusFilter").value;
    const paymentFilter =
        document.getElementById("paymentMethodFilter").value;
    const dateFilter =
        document.getElementById("orderDateFilter").value;
    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order.id.toLowerCase().includes(searchText) ||
            getCustomerName(order).toLowerCase().includes(searchText) ||
            String(order.customer?.phone || "").includes(searchText);
        const matchesStatus =
            statusFilter === "All" ||
            order.status === statusFilter;
        const matchesPayment =
            paymentFilter === "All" ||
            order.paymentMethod === paymentFilter;
        const matchesDate =
            matchesOrderDate(order.date, dateFilter);
        return matchesSearch &&
            matchesStatus &&
            matchesPayment &&
            matchesDate;
    });
    displayOrders(filteredOrders);
}

// Reset Order Filters

function resetOrderFilters() {
    document.getElementById("orderSearch").value = "";
    document.getElementById("orderStatusFilter").value = "All";
    document.getElementById("paymentMethodFilter").value = "All";
    document.getElementById("orderDateFilter").value = "All";
    displayOrders();
}

// Refresh Order Data

function refreshOrders() {
    orders = getSavedOrders();
    updateOrderStatistics();
    filterOrders();
}

// Find Order

function findOrder(orderId) {
    return getSavedOrders().find(order =>
        order.id === orderId
    );
}

// View Order Details

function viewOrder(orderId) {
    const order = findOrder(orderId);
    if (!order) {
        alert("Order not found!");
        refreshOrders();
        return;
    }
    selectedOrderId = order.id;
    document.getElementById("viewOrderId").textContent =
        order.id;
    document.getElementById("viewOrderCustomer").textContent =
        getCustomerName(order);
    document.getElementById("viewOrderDate").textContent =
        formatOrderDate(order.date) + " " + formatOrderTime(order.date);
    document.getElementById("viewOrderCashier").textContent =
        order.cashier || "Admin";
    document.getElementById("viewOrderPayment").textContent =
        order.paymentMethod === "cash" ? "Cash" : "Card";
    document.getElementById("viewOrderStatus").innerHTML =
        getOrderStatusBadge(order.status);
    document.getElementById("viewOrderSubtotal").textContent =
        formatCurrency(order.subtotal);
    document.getElementById("viewOrderDiscount").textContent =
        formatCurrency(order.discount);
    document.getElementById("viewOrderCashReceived").textContent =
        formatCurrency(order.cashReceived || 0);
    document.getElementById("viewOrderBalance").textContent =
        formatCurrency(order.balance || 0);
    document.getElementById("viewOrderTotal").textContent =
        formatCurrency(order.total);

    // Display Order Notes
    let notes = order.notes || "No notes added.";
    if (order.status === "Cancelled") {
        notes += "\n\nCancellation Reason: " +
            (order.cancellationReason || "Not specified");
        notes += "\nStock Restored: " +
            (order.stockRestored ? "Yes" : "No");
    }
    document.getElementById("viewOrderNotes").textContent = notes;

    // Display Ordered Items
    const orderItems = document.getElementById("viewOrderItems");
    orderItems.innerHTML = order.items.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${formatCurrency(item.price)}</td>
            <td>${Number(item.quantity)}</td>
            <td>${formatCurrency(item.total)}</td>
        </tr>
    `).join("");

    // Open View Order Modal
    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("viewOrderModal")
    ).show();
}

// Open Edit Order Modal

function openEditOrderModal(orderId) {
    const order = findOrder(orderId);
    if (!order || order.status !== "Completed") {
        alert("This order cannot be edited!");
        return;
    }
    const customers = getCustomers();
    const customerSelect =
        document.getElementById("editOrderCustomer");
    customerSelect.innerHTML = `
        <option value="">Walk-in Customer</option>
    `;

    // Display Registered Customers
    customers.forEach(customer => {
        const option = document.createElement("option");
        option.value = customer.id;
        option.textContent = customer.name;
        customerSelect.appendChild(option);
    });

    // Preserve Deleted Customer Information
    if (order.customer?.id != null) {
        const existingCustomer = customers.find(customer =>
            Number(customer.id) === Number(order.customer.id)
        );
        if (!existingCustomer) {
            const option = document.createElement("option");
            option.value = "original";
            option.textContent =
                getCustomerName(order) + " (Deleted Customer)";
            customerSelect.appendChild(option);
            customerSelect.value = "original";
        } else {
            customerSelect.value = String(order.customer.id);
        }
    } else {
        customerSelect.value = "";
    }

    // Populate Order Information
    document.getElementById("editOrderId").value =
        order.id;
    document.getElementById("editOrderIdDisplay").textContent =
        "Order ID: " + order.id;
    document.getElementById("editOrderCashier").value =
        order.cashier || "Admin";
    document.getElementById("editOrderNotes").value =
        order.notes || "";
    document.getElementById("updateOrderBtn").disabled = false;

    // Open Edit Modal
    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("editOrderModal")
    ).show();
}

// Update Order

function updateOrder(event) {
    event.preventDefault();
    const orderId =
        document.getElementById("editOrderId").value;
    const customerId =
        document.getElementById("editOrderCustomer").value;
    const cashier =
        document.getElementById("editOrderCashier").value.trim();
    const notes =
        document.getElementById("editOrderNotes").value.trim();
    const updateBtn =
        document.getElementById("updateOrderBtn");
    if (updateBtn.disabled) return;
    if (!cashier || cashier.length > 100) {
        alert("Enter a valid cashier name!");
        return;
    }
    if (notes.length > 500) {
        alert("Order notes cannot exceed 500 characters!");
        return;
    }
    updateBtn.disabled = true;
    try {
        const currentOrders = getSavedOrders();
        const orderIndex = currentOrders.findIndex(order =>
            order.id === orderId
        );
        if (orderIndex === -1) {
            throw new Error("Order not found!");
        }
        const order = currentOrders[orderIndex];
        if (order.status !== "Completed") {
            throw new Error("This order cannot be edited!");
        }

        // Validate Selected Customer
        let customer;
        if (customerId === "original" ||
            (customerId !== "" &&
                Number(customerId) === Number(order.customer?.id))) {
            customer = { ...order.customer };
        } else if (customerId === "") {
            customer = {
                id: null,
                name: "Walk-in Customer"
            };
        } else {
            const selectedCustomer = getCustomers().find(customer =>
                Number(customer.id) === Number(customerId)
            );
            if (!selectedCustomer) {
                throw new Error("Selected customer no longer exists!");
            }
            customer = { ...selectedCustomer };
        }

        // Update Non-Payment Information
        currentOrders[orderIndex] = {
            ...order,
            customer: customer,
            cashier: cashier,
            notes: notes,
            updatedAt: new Date().toISOString()
        };
        saveOrders(currentOrders);
        refreshOrders();
        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("editOrderModal")
        ).hide();
        alert("Order updated successfully!");
        console.log("Order updated:", orderId);
    } catch (error) {
        console.error("Unable to update order!", error);
        alert(error.message);
    } finally {
        updateBtn.disabled = false;
    }
}

// Check Stock Restoration Eligibility

function canRestoreOrderStock(order) {
    return order.status === "Completed" &&
        order.inventoryDeducted === true &&
        order.stockRestored !== true;
}

// Open Cancel Order Modal

function openCancelOrderModal(orderId) {
    const order = findOrder(orderId);
    if (!order || order.status !== "Completed") {
        alert("This order cannot be cancelled!");
        return;
    }
    document.getElementById("cancelOrderForm").reset();
    document.getElementById("cancelOrderId").value =
        order.id;
    document.getElementById("cancelOrderIdDisplay").textContent =
        order.id;
    document.getElementById("cancelOrderCustomer").textContent =
        getCustomerName(order);
    document.getElementById("cancelOrderTotal").textContent =
        formatCurrency(order.total);

    // Configure Stock Restoration
    const restoreStock =
        document.getElementById("restoreOrderStock");
    restoreStock.checked = false;
    restoreStock.disabled = !canRestoreOrderStock(order);
    restoreStock.title = restoreStock.disabled
        ? "Inventory deduction cannot be verified for this order."
        : "Return eligible items to inventory.";
    document.getElementById("confirmCancelOrderBtn").disabled =
        false;

    // Open Cancel Modal
    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("cancelOrderModal")
    ).show();
}

// Prepare Restored Inventory

function prepareRestoredInventory(order, productList) {
    if (!canRestoreOrderStock(order)) {
        throw new Error("Stock restoration is not available for this order!");
    }
    const restoredQuantities = new Map();
    order.items.forEach(item => {
        const productId = Number(item.id);
        const quantity = Number(item.quantity);
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            throw new Error("Invalid order item quantity!");
        }
        const product = productList.find(product =>
            Number(product.id) === productId
        );
        if (!product) {
            throw new Error(
                item.name + " no longer exists in inventory. " +
                "Cancel without stock restoration if appropriate."
            );
        }
        const previousQuantity =
            restoredQuantities.get(productId) || 0;
        restoredQuantities.set(
            productId,
            previousQuantity + quantity
        );
    });

    // Restore Product Quantities
    return productList.map(product => {
        const quantity =
            restoredQuantities.get(Number(product.id)) || 0;
        if (quantity === 0) return product;
        const newStock = Number(product.stock) + quantity;
        if (!Number.isSafeInteger(newStock) || newStock < 0) {
            throw new Error("Invalid restored stock quantity!");
        }
        return {
            ...product,
            stock: newStock
        };
    });
}

// Cancel Order

function cancelOrder(event) {
    event.preventDefault();
    const orderId =
        document.getElementById("cancelOrderId").value;
    const reason =
        document.getElementById("cancelOrderReason").value;
    const restoreStock =
        document.getElementById("restoreOrderStock").checked;
    const refundConfirmed =
        document.getElementById("confirmOrderRefund").checked;
    const confirmBtn =
        document.getElementById("confirmCancelOrderBtn");
    if (confirmBtn.disabled) return;
    const validReasons = [
        "Customer Request",
        "Incorrect Order",
        "Payment Issue",
        "Duplicate Order",
        "Other"
    ];
    if (!validReasons.includes(reason)) {
        alert("Select a cancellation reason!");
        return;
    }
    if (!refundConfirmed) {
        alert("Confirm that any required refund has been handled!");
        return;
    }
    confirmBtn.disabled = true;
    try {
        const currentOrders = getSavedOrders();
        const orderIndex = currentOrders.findIndex(order =>
            order.id === orderId
        );
        if (orderIndex === -1) {
            throw new Error("Order not found!");
        }
        const order = currentOrders[orderIndex];
        if (order.status !== "Completed") {
            throw new Error("This order has already been cancelled or is not completed!");
        }

        // Prepare Inventory Restoration
        let currentProducts = null;
        let updatedProducts = null;
        if (restoreStock) {
            currentProducts = getProducts();
            updatedProducts = prepareRestoredInventory(
                order,
                currentProducts
            );
        }

        // Update Order Status
        currentOrders[orderIndex] = {
            ...order,
            status: "Cancelled",
            cancellationReason: reason,
            cancelledAt: new Date().toISOString(),
            stockRestored: restoreStock,
            refundHandledSeparately: true
        };

        // Save Updated Inventory
        if (restoreStock) {
            saveProducts(updatedProducts);
        }

        // Save Cancelled Order
        try {
            saveOrders(currentOrders);
        } catch (error) {
            if (restoreStock) {
                try {
                    saveProducts(currentProducts);
                } catch (rollbackError) {
                    console.error("Inventory rollback failed!", rollbackError);
                    throw new Error(
                        "Inventory restoration could not be reversed. " +
                        "Check inventory before retrying."
                    );
                }
            }
            throw error;
        }

        // Refresh Order Management
        refreshOrders();
        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("cancelOrderModal")
        ).hide();
        alert(
            restoreStock
                ? "Order cancelled and inventory restored successfully!"
                : "Order cancelled successfully!"
        );
        console.log("Order cancelled:", orderId);
    } catch (error) {
        console.error("Unable to cancel order!", error);
        alert(error.message);
    } finally {
        confirmBtn.disabled = false;
    }
}

// Open Delete Order Modal

function openDeleteOrderModal(orderId) {
    const order = findOrder(orderId);
    if (!order || order.status !== "Cancelled") {
        alert("Only cancelled orders can be deleted!");
        return;
    }
    document.getElementById("deleteOrderId").value =
        order.id;
    document.getElementById("deleteOrderIdDisplay").textContent =
        order.id;
    document.getElementById("deleteOrderCustomer").textContent =
        getCustomerName(order);
    document.getElementById("deleteOrderTotal").textContent =
        formatCurrency(order.total);
    document.getElementById("confirmDeleteOrderBtn").disabled =
        false;
    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("deleteOrderModal")
    ).show();
}

// Preserve Order ID Counter

function preserveOrderIdCounter(orderList) {
    const highestId = orderList.reduce((highest, order) => {
        const match = String(order.id).match(/^ORD-(\d+)$/);
        if (!match) return highest;
        const number = Number(match[1]);
        return Number.isSafeInteger(number)
            ? Math.max(highest, number)
            : highest;
    }, 0);
    const savedId =
        Number(localStorage.getItem(ORDER_ID_STORAGE_KEY)) || 0;
    localStorage.setItem(
        ORDER_ID_STORAGE_KEY,
        String(Math.max(highestId, savedId))
    );
}

// Delete Order

function deleteOrder() {
    const orderId =
        document.getElementById("deleteOrderId").value;
    const confirmBtn =
        document.getElementById("confirmDeleteOrderBtn");
    if (confirmBtn.disabled) return;
    confirmBtn.disabled = true;
    try {
        const currentOrders = getSavedOrders();
        const order = currentOrders.find(order =>
            order.id === orderId
        );
        if (!order) {
            throw new Error("Order not found!");
        }
        if (order.status !== "Cancelled") {
            throw new Error("Only cancelled orders can be deleted!");
        }

        // Preserve Previously Used Order IDs
        preserveOrderIdCounter(currentOrders);

        // Remove Cancelled Order
        const updatedOrders = currentOrders.filter(order =>
            order.id !== orderId
        );
        saveOrders(updatedOrders);
        refreshOrders();
        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("deleteOrderModal")
        ).hide();
        alert("Order deleted successfully!");
        console.log("Order deleted:", orderId);
    } catch (error) {
        console.error("Unable to delete order!", error);
        alert(error.message);
    } finally {
        confirmBtn.disabled = false;
    }
}

// Generate Order Receipt

function generateOrderReceipt(order) {
    const receiptContent =
        document.getElementById("orderReceiptContent");
    const receiptItems = order.items.map(item => `
        <tr>
            <td>
                <strong>${escapeHTML(item.name)}</strong>
                <small>
                    ${Number(item.quantity)} x
                    ${formatCurrency(item.price)}
                </small>
            </td>
            <td>${formatCurrency(item.total)}</td>
        </tr>
    `).join("");
    receiptContent.innerHTML = `
        <div class="receipt-header">
            <h1>Grill<span>Master</span></h1>
            <p>BURGER SHOP</p>
            <h4>SALES RECEIPT</h4>
        </div>
        ${order.status === "Cancelled" ? `
            <div class="receipt-cancelled-label">
                CANCELLED
            </div>
        ` : ""}
        <div class="receipt-divider"></div>
        <div class="receipt-information">
            <p>
                <span>Order ID:</span>
                <strong>${escapeHTML(order.id)}</strong>
            </p>
            <p>
                <span>Date:</span>
                <strong>
                    ${formatOrderDate(order.date)}
                    ${formatOrderTime(order.date)}
                </strong>
            </p>
            <p>
                <span>Cashier:</span>
                <strong>${escapeHTML(order.cashier)}</strong>
            </p>
            <p>
                <span>Customer:</span>
                <strong>${escapeHTML(getCustomerName(order))}</strong>
            </p>
            <p>
                <span>Status:</span>
                <strong>${escapeHTML(order.status)}</strong>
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
            ${order.status === "Cancelled" ? `
                <p>
                    <span>Reason</span>
                    <strong>
                        ${escapeHTML(order.cancellationReason)}
                    </strong>
                </p>
                <p>
                    <span>Refund</span>
                    <strong>Handled separately</strong>
                </p>
            ` : ""}
        </div>
        <div class="receipt-divider"></div>
        <div class="receipt-footer">
            ${order.status === "Completed" ? `
                <h4>Thank you for your order!</h4>
                <p>Visit us again</p>
            ` : `
                <h4>Cancelled Transaction</h4>
                <p>Not a valid completed sale</p>
            `}
            <small>Powered by GrillMaster POS</small>
        </div>
    `;
}

// Open Order Receipt Modal

function openOrderReceipt(orderId) {
    const order = findOrder(orderId);
    if (!order) {
        alert("Order not found!");
        return;
    }
    selectedOrderId = order.id;
    generateOrderReceipt(order);
    const viewModalElement =
        document.getElementById("viewOrderModal");
    const receiptModal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("orderReceiptModal")
    );

    // Close View Modal Before Opening Receipt
    if (viewModalElement.classList.contains("show")) {
        viewModalElement.addEventListener(
            "hidden.bs.modal",
            function () {
                receiptModal.show();
            },
            { once: true }
        );
        bootstrap.Modal.getOrCreateInstance(
            viewModalElement
        ).hide();
    } else {
        receiptModal.show();
    }
}

// Print Order Receipt

function printOrderReceipt() {
    if (!selectedOrderId) {
        alert("No order selected!");
        return;
    }
    const order = findOrder(selectedOrderId);
    if (!order) {
        alert("Order no longer exists!");
        return;
    }
    generateOrderReceipt(order);
    window.print();
}

// Handle Order Action Errors

function handleOrderAction(action) {
    try {
        action();
    } catch (error) {
        console.error("Order action failed!", error);
        alert(error.message || "Unable to complete order action!");
    }
}

// Initialize Order Management

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle =
        document.getElementById("menuToggle");
    const sidebarOverlay =
        document.getElementById("sidebarOverlay");
    const orderSearch =
        document.getElementById("orderSearch");
    const orderStatusFilter =
        document.getElementById("orderStatusFilter");
    const paymentMethodFilter =
        document.getElementById("paymentMethodFilter");
    const orderDateFilter =
        document.getElementById("orderDateFilter");
    const resetFiltersBtn =
        document.getElementById("resetOrderFilters");
    const ordersTableBody =
        document.getElementById("ordersTableBody");
    const editOrderForm =
        document.getElementById("editOrderForm");
    const cancelOrderForm =
        document.getElementById("cancelOrderForm");
    const confirmDeleteOrderBtn =
        document.getElementById("confirmDeleteOrderBtn");
    const viewOrderReceiptBtn =
        document.getElementById("viewOrderReceiptBtn");
    const printOrderReceiptBtn =
        document.getElementById("printOrderReceiptBtn");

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

    // Search and Filter Events
    orderSearch.addEventListener("input", filterOrders);
    orderStatusFilter.addEventListener("change", filterOrders);
    paymentMethodFilter.addEventListener("change", filterOrders);
    orderDateFilter.addEventListener("change", filterOrders);
    resetFiltersBtn.addEventListener("click", resetOrderFilters);

    // Order Action Button Events
    ordersTableBody.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-id]");
        if (!button || button.disabled) return;
        const orderId = button.dataset.id;
        handleOrderAction(function () {
            if (button.classList.contains("view-order-btn")) {
                viewOrder(orderId);
            } else if (button.classList.contains("edit-order-btn")) {
                openEditOrderModal(orderId);
            } else if (button.classList.contains("receipt-order-btn")) {
                openOrderReceipt(orderId);
            } else if (button.classList.contains("cancel-order-btn")) {
                openCancelOrderModal(orderId);
            } else if (button.classList.contains("delete-order-btn")) {
                openDeleteOrderModal(orderId);
            }
        });
    });

    // Update Order Event
    editOrderForm.addEventListener("submit", updateOrder);

    // Cancel Order Event
    cancelOrderForm.addEventListener("submit", cancelOrder);

    // Delete Order Event
    confirmDeleteOrderBtn.addEventListener("click", deleteOrder);

    // View Receipt Event
    viewOrderReceiptBtn.addEventListener("click", function () {
        if (selectedOrderId) {
            handleOrderAction(function () {
                openOrderReceipt(selectedOrderId);
            });
        }
    });

    // Print Receipt Event
    printOrderReceiptBtn.addEventListener("click", function () {
        handleOrderAction(printOrderReceipt);
    });

    // Synchronize Orders Between Browser Tabs
    window.addEventListener("storage", function (event) {
        if (event.key === ORDER_STORAGE_KEY || event.key === null) {
            handleOrderAction(refreshOrders);
        }
    });

    // Initialize Order Data
    try {
        refreshOrders();
        console.log("Order Management initialized successfully!");
    } catch (error) {
        console.error("Unable to initialize Order Management!", error);
        alert("Unable to load saved order data!");
    }
});