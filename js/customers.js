// GrillMaster POS - Customer Management

let customers = [];
let customerOrders = [];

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

// Format Customer ID

function formatCustomerId(id) {
    return "CUS-" + String(id).padStart(3, "0");
}

// Get Customer Initials

function getCustomerInitials(name) {
    return name.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}

// Format Registered Date

function formatDate(date) {
    if (!date) return "Not available";
    const registeredDate = new Date(date);
    if (Number.isNaN(registeredDate.getTime())) {
        return "Not available";
    }
    return registeredDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Get Saved Customer Orders

function getCustomerOrders() {
    const savedOrders = localStorage.getItem("grillMasterOrders");
    if (savedOrders === null) {
        return [];
    }
    const orders = JSON.parse(savedOrders);
    if (!Array.isArray(orders)) {
        throw new Error("Invalid saved order data!");
    }
    return orders;
}

// Get Customer Order Statistics

function getCustomerOrderStatistics(customerId) {
    const orders = customerOrders.filter(order => {
        return order.customer &&
            order.customer.id !== null &&
            Number(order.customer.id) === Number(customerId) &&
            order.status === "Completed";
    });
    const totalSpent = orders.reduce((total, order) => {
        return total + (Number(order.total) || 0);
    }, 0);
    return {
        totalOrders: orders.length,
        totalSpent: totalSpent
    };
}

// Update Customer Statistics

function updateCustomerStatistics() {
    const currentDate = new Date();
    const totalCustomers = customers.length;
    const newCustomers = customers.filter(customer => {
        const registeredDate = new Date(customer.registeredDate);
        return registeredDate.getMonth() === currentDate.getMonth() &&
            registeredDate.getFullYear() === currentDate.getFullYear();
    }).length;
    const returningCustomers = customers.filter(customer => {
        const statistics = getCustomerOrderStatistics(customer.id);
        return statistics.totalOrders > 1;
    }).length;
    document.getElementById("totalCustomers").textContent =
        totalCustomers;
    document.getElementById("newCustomers").textContent =
        newCustomers;
    document.getElementById("returningCustomers").textContent =
        returningCustomers;
}

// Display Customers

function displayCustomers(customerList = customers) {
    const customersTableBody =
        document.getElementById("customersTableBody");
    const customersCount =
        document.getElementById("customersCount");
    if (!customersTableBody || !customersCount) return;

    // Empty Customer Table
    if (customerList.length === 0) {
        customersTableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-products">
                        <i class="bi bi-people"></i>
                        <h4>No customers found</h4>
                        <p>Add a customer or try another search.</p>
                    </div>
                </td>
            </tr>
        `;
        customersCount.textContent =
            "Showing 0 of " + customers.length + " customers";
        return;
    }

    // Generate Customer Table Rows
    let customerRows = "";
    customerList.forEach(customer => {
        const customerId = formatCustomerId(customer.id);
        const initials = getCustomerInitials(customer.name);
        const statistics = getCustomerOrderStatistics(customer.id);
        customerRows += `
            <tr>
                <td>
                    <span class="product-id">
                        ${escapeHTML(customerId)}
                    </span>
                </td>
                <td>
                    <div class="table-customer-info">
                        <div class="table-customer-avatar">
                            ${escapeHTML(initials)}
                        </div>
                        <div>
                            <h4>${escapeHTML(customer.name)}</h4>
                            <span>
                                ${escapeHTML(customer.email || "No email")}
                            </span>
                        </div>
                    </div>
                </td>
                <td>${escapeHTML(customer.phone)}</td>
                <td>${statistics.totalOrders}</td>
                <td>
                    <span class="customer-total-spent">
                        ${formatCurrency(statistics.totalSpent)}
                    </span>
                </td>
                <td>
                    <div class="product-actions">
                        <button type="button"
                            class="product-action-btn view-customer-btn"
                            data-id="${Number(customer.id)}"
                            title="View Customer"
                            aria-label="View Customer">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button type="button"
                            class="product-action-btn edit-customer-btn"
                            data-id="${Number(customer.id)}"
                            title="Edit Customer"
                            aria-label="Edit Customer">
                            <i class="bi bi-pencil-square"></i>
                        </button>
                        <button type="button"
                            class="product-action-btn delete-customer-btn"
                            data-id="${Number(customer.id)}"
                            title="Delete Customer"
                            aria-label="Delete Customer">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    customersTableBody.innerHTML = customerRows;
    customersCount.textContent =
        "Showing " + customerList.length +
        " of " + customers.length + " customers";
}

// Search Customers

function filterCustomers() {
    const searchText = document.getElementById("customerSearch")
        .value.toLowerCase().trim();
    const filteredCustomers = customers.filter(customer => {
        return customer.name.toLowerCase().includes(searchText) ||
            customer.phone.includes(searchText) ||
            (customer.email || "").toLowerCase().includes(searchText) ||
            formatCustomerId(customer.id)
                .toLowerCase().includes(searchText);
    });
    displayCustomers(filteredCustomers);
}

// Reset Customer Search

function resetCustomerSearch() {
    document.getElementById("customerSearch").value = "";
    displayCustomers();
}

// Refresh Customer Data

function refreshCustomerData() {
    customers = getCustomers();
    customerOrders = getCustomerOrders();
    filterCustomers();
    updateCustomerStatistics();
}

// Open Add Customer Modal

function openAddCustomerModal() {
    const customerForm = document.getElementById("customerForm");
    customerForm.reset();
    document.getElementById("customerId").value = "";
    document.getElementById("customerFormTitle").innerHTML = `
        <i class="bi bi-person-plus"></i> Add Customer
    `;
    document.getElementById("saveCustomerBtn").innerHTML = `
        <i class="bi bi-check-lg"></i> Save Customer
    `;
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("customerFormModal")
    );
    modal.show();
}

// Open Edit Customer Modal

function openEditCustomerModal(customerId) {
    const customer = customers.find(customer =>
        Number(customer.id) === Number(customerId)
    );
    if (!customer) {
        alert("Customer not found!");
        return;
    }

    // Populate Customer Form
    document.getElementById("customerForm").reset();
    document.getElementById("customerId").value = customer.id;
    document.getElementById("customerName").value = customer.name;
    document.getElementById("customerPhone").value = customer.phone;
    document.getElementById("customerEmail").value = customer.email || "";
    document.getElementById("customerAddress").value = customer.address || "";

    // Update Modal Title
    document.getElementById("customerFormTitle").innerHTML = `
        <i class="bi bi-pencil-square"></i> Edit Customer
    `;
    document.getElementById("saveCustomerBtn").innerHTML = `
        <i class="bi bi-check-lg"></i> Update Customer
    `;
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("customerFormModal")
    );
    modal.show();
}

// Validate Customer Information

function validateCustomer(name, phone, email, address) {
    if (name.length < 2 || name.length > 100) {
        alert("Enter a valid customer name!");
        return false;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Phone number must contain exactly 10 digits!");
        return false;
    }
    if (email && (
        email.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )) {
        alert("Enter a valid email address!");
        return false;
    }
    if (address.length > 250) {
        alert("Address cannot exceed 250 characters!");
        return false;
    }
    return true;
}

// Save Customer - Add and Edit

function saveCustomer(event) {
    event.preventDefault();

    // Get Form Values
    const customerId = document.getElementById("customerId").value;
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const email = document.getElementById("customerEmail")
        .value.trim().toLowerCase();
    const address = document.getElementById("customerAddress")
        .value.trim();
    const saveCustomerBtn = document.getElementById("saveCustomerBtn");
    if (saveCustomerBtn.disabled) return;

    // Validate Customer Information
    if (!validateCustomer(name, phone, email, address)) {
        return;
    }
    saveCustomerBtn.disabled = true;
    try {
        const currentCustomers = getCustomers();

        // Check Duplicate Phone Number
        const duplicatePhone = currentCustomers.some(customer => {
            return customer.phone === phone &&
                Number(customer.id) !== Number(customerId);
        });
        if (duplicatePhone) {
            alert("A customer with this phone number already exists!");
            return;
        }

        // Check Duplicate Email Address
        const duplicateEmail = email && currentCustomers.some(customer => {
            return (customer.email || "").toLowerCase() === email &&
                Number(customer.id) !== Number(customerId);
        });
        if (duplicateEmail) {
            alert("A customer with this email address already exists!");
            return;
        }

        // Edit Existing Customer
        if (customerId !== "") {
            const customerIndex = currentCustomers.findIndex(customer =>
                Number(customer.id) === Number(customerId)
            );
            if (customerIndex === -1) {
                alert("Customer not found!");
                return;
            }
            currentCustomers[customerIndex] = {
                ...currentCustomers[customerIndex],
                name: name,
                phone: phone,
                email: email,
                address: address
            };
        } else {

            // Create New Customer
            const newCustomer = {
                id: generateCustomerId(currentCustomers),
                name: name,
                phone: phone,
                email: email,
                address: address,
                registeredDate: new Date().toISOString()
            };
            currentCustomers.push(newCustomer);
        }

        // Save Updated Customer Data
        saveCustomers(currentCustomers);
        customers = currentCustomers;

        // Refresh Customer Interface
        resetCustomerSearch();
        updateCustomerStatistics();

        // Close Customer Modal
        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("customerFormModal")
        );
        modal.hide();
        document.getElementById("customerForm").reset();
        if (customerId !== "") {
            console.log("Customer updated successfully!");
            alert("Customer updated successfully!");
        } else {
            console.log("Customer added successfully!");
            alert("Customer added successfully!");
        }
    } catch (error) {
        console.error("Unable to save customer!", error);
        alert("Unable to finish saving. Refresh and check the customer list.");
    } finally {
        saveCustomerBtn.disabled = false;
    }
}

// View Customer Details

function viewCustomer(customerId) {
    const customer = customers.find(customer =>
        Number(customer.id) === Number(customerId)
    );
    if (!customer) {
        alert("Customer not found!");
        return;
    }
    try {
        customerOrders = getCustomerOrders();
        const statistics = getCustomerOrderStatistics(customer.id);

        // Customer Profile
        document.getElementById("viewCustomerAvatar").textContent =
            getCustomerInitials(customer.name);
        document.getElementById("viewCustomerName").textContent =
            customer.name;
        document.getElementById("viewCustomerId").textContent =
            formatCustomerId(customer.id);

        // Customer Information
        document.getElementById("viewCustomerPhone").textContent =
            customer.phone;
        document.getElementById("viewCustomerEmail").textContent =
            customer.email || "Not provided";
        document.getElementById("viewCustomerAddress").textContent =
            customer.address || "Not provided";
        document.getElementById("viewCustomerDate").textContent =
            formatDate(customer.registeredDate);

        // Customer Order Statistics
        document.getElementById("viewCustomerOrders").textContent =
            statistics.totalOrders;
        document.getElementById("viewCustomerSpent").textContent =
            formatCurrency(statistics.totalSpent);

        // Display Customer Details Modal
        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("viewCustomerModal")
        );
        modal.show();
    } catch (error) {
        console.error("Unable to load customer details!", error);
        alert("Unable to load customer details.");
    }
}

// Open Delete Customer Modal

function openDeleteCustomerModal(customerId) {
    const customer = customers.find(customer =>
        Number(customer.id) === Number(customerId)
    );
    if (!customer) {
        alert("Customer not found!");
        return;
    }

    // Selected Customer Information
    document.getElementById("deleteCustomerId").value =
        customer.id;
    document.getElementById("deleteCustomerAvatar").textContent =
        getCustomerInitials(customer.name);
    document.getElementById("deleteCustomerName").textContent =
        customer.name;
    document.getElementById("deleteCustomerIdDisplay").textContent =
        formatCustomerId(customer.id) + " · " + customer.phone;
    document.getElementById("confirmDeleteCustomerBtn").disabled =
        false;

    // Display Delete Confirmation Modal
    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("deleteCustomerModal")
    );
    modal.show();
}

// Delete Customer

function deleteCustomer() {
    const customerId = Number(
        document.getElementById("deleteCustomerId").value
    );
    const confirmDeleteBtn =
        document.getElementById("confirmDeleteCustomerBtn");
    if (confirmDeleteBtn.disabled) return;
    if (!Number.isSafeInteger(customerId) || customerId <= 0) {
        alert("Invalid customer ID!");
        return;
    }
    confirmDeleteBtn.disabled = true;
    try {
        const currentCustomers = getCustomers();
        const selectedCustomer = currentCustomers.find(customer =>
            Number(customer.id) === customerId
        );
        if (!selectedCustomer) {
            alert("Customer not found!");
            return;
        }

        // Preserve Customer ID Sequence
        const highestId = currentCustomers.reduce((highest, customer) => {
            return Math.max(highest, Number(customer.id) || 0);
        }, 0);
        const lastId = Number(
            localStorage.getItem("grillMasterLastCustomerId")
        ) || 0;
        localStorage.setItem(
            "grillMasterLastCustomerId",
            Math.max(highestId, lastId)
        );

        // Remove Selected Customer
        const updatedCustomers = currentCustomers.filter(customer =>
            Number(customer.id) !== customerId
        );

        // Save Updated Customers
        saveCustomers(updatedCustomers);
        customers = updatedCustomers;

        // Refresh Customer Interface
        resetCustomerSearch();
        updateCustomerStatistics();

        // Close Delete Customer Modal
        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("deleteCustomerModal")
        );
        modal.hide();
        document.getElementById("deleteCustomerId").value = "";
        console.log("Customer deleted successfully!");
        alert("Customer deleted successfully!");
    } catch (error) {
        console.error("Unable to delete customer!", error);
        alert("Unable to finish deletion. Refresh and check the customer list.");
    } finally {
        confirmDeleteBtn.disabled = false;
    }
}

// Initialize Customer Management

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const customerSearch = document.getElementById("customerSearch");
    const resetSearchBtn = document.getElementById("resetCustomerSearch");
    const addCustomerBtn = document.getElementById("addCustomerBtn");
    const customerForm = document.getElementById("customerForm");
    const customersTableBody = document.getElementById("customersTableBody");
    const confirmDeleteBtn = document.getElementById("confirmDeleteCustomerBtn");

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

    // Customer Search Event
    if (customerSearch) {
        customerSearch.addEventListener("input", filterCustomers);
    }

    // Reset Customer Search Event
    if (resetSearchBtn) {
        resetSearchBtn.addEventListener("click", resetCustomerSearch);
    }

    // Add Customer Button Event
    if (addCustomerBtn) {
        addCustomerBtn.addEventListener("click", openAddCustomerModal);
    }

    // Customer Form Submission
    if (customerForm) {
        customerForm.addEventListener("submit", saveCustomer);
    }

    // Customer Table Action Events
    if (customersTableBody) {
        customersTableBody.addEventListener("click", function (event) {
            const button = event.target.closest("button[data-id]");
            if (!button || button.disabled) return;
            const customerId = Number(button.dataset.id);
            if (button.classList.contains("view-customer-btn")) {
                viewCustomer(customerId);
            } else if (button.classList.contains("edit-customer-btn")) {
                openEditCustomerModal(customerId);
            } else if (button.classList.contains("delete-customer-btn")) {
                openDeleteCustomerModal(customerId);
            }
        });
    }

    // Delete Customer Confirmation Event
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener("click", deleteCustomer);
    }

    // Synchronize Customer and Order Data
    window.addEventListener("storage", function (event) {
        if (
            event.key === CUSTOMER_STORAGE_KEY ||
            event.key === "grillMasterOrders"
        ) {
            try {
                refreshCustomerData();
            } catch (error) {
                console.error("Unable to synchronize customer data!", error);
            }
        }
    });

    // Initialize Customer Data
    try {
        refreshCustomerData();
        console.log("Customer Management initialized successfully!");
    } catch (error) {
        console.error("Unable to initialize Customer Management!", error);
        alert("Unable to load customer data.");
    }
});