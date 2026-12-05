// GrillMaster POS - Dashboard Data

let dashboardOrders = [];
let dashboardProducts = [];
let dashboardCustomers = [];
let salesChart = null;
let categoryChart = null;

// Get Saved Orders

function getDashboardOrders() {
    const savedOrders = localStorage.getItem("grillMasterOrders");
    if (savedOrders === null) return [];
    const orders = JSON.parse(savedOrders);
    if (!Array.isArray(orders)) {
        throw new Error("Invalid saved order data!");
    }
    return orders;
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

// Update Element Text

function updateText(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// Get Local Date

function getDateKey(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Get Completed Orders

function getCompletedOrders() {
    return dashboardOrders.filter(order =>
        order.status === "Completed"
    );
}

// Load Dashboard Data

function loadDashboardData() {
    dashboardOrders = getDashboardOrders();
    dashboardProducts = getProducts();
    dashboardCustomers = getCustomers();
}

// Display Current Date

function displayCurrentDate() {
    updateText("currentDate", new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }));
}

// Display Dashboard Statistics

function displayDashboardStatistics() {
    const today = getDateKey(new Date());
    const completedOrders = getCompletedOrders();
    const todayOrders = completedOrders.filter(order =>
        getDateKey(order.date) === today
    );
    const todayRevenue = todayOrders.reduce((total, order) =>
        total + (Number(order.total) || 0), 0
    );
    updateText("totalRevenue", formatCurrency(todayRevenue));
    updateText("totalOrders", todayOrders.length);
    updateText("totalProducts", dashboardProducts.length);
    updateText("totalCustomers", dashboardCustomers.length);
}

// Generate Weekly Sales Data

function getWeeklySalesData() {
    const labels = [];
    const values = [];
    const completedOrders = getCompletedOrders();
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateKey = getDateKey(date);
        const dailyRevenue = completedOrders
            .filter(order => getDateKey(order.date) === dateKey)
            .reduce((total, order) =>
                total + (Number(order.total) || 0), 0
            );
        labels.push(date.toLocaleDateString("en-GB", {
            weekday: "short"
        }));
        values.push(dailyRevenue);
    }
    return { labels, values };
}

// Display Weekly Sales Chart

function displaySalesChart() {
    const canvas = document.getElementById("salesChart");
    if (!canvas || typeof Chart === "undefined") return;
    const salesData = getWeeklySalesData();
    if (salesChart) {
        salesChart.destroy();
    }
    salesChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: salesData.labels,
            datasets: [{
                label: "Sales Revenue",
                data: salesData.values,
                backgroundColor: "#84cc16",
                hoverBackgroundColor: "#a3e635",
                borderRadius: 7,
                borderSkipped: false,
                maxBarThickness: 45
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: context =>
                            formatCurrency(context.parsed.y)
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#94a3b8"
                    },
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#94a3b8",
                        callback: value =>
                            "Rs. " + Number(value).toLocaleString()
                    },
                    grid: {
                        color: "#29323e"
                    }
                }
            }
        }
    });
}

// Generate Category Sales Data

function getCategorySalesData() {
    const categoryTotals = new Map();
    getCompletedOrders().forEach(order => {
        (order.items || []).forEach(item => {
            const category = item.category || "Other";
            const quantity = Number(item.quantity) || 0;
            categoryTotals.set(
                category,
                (categoryTotals.get(category) || 0) + quantity
            );
        });
    });
    return {
        labels: Array.from(categoryTotals.keys()),
        values: Array.from(categoryTotals.values())
    };
}

// Display Category Chart

function displayCategoryChart() {
    const canvas = document.getElementById("categoryChart");
    if (!canvas || typeof Chart === "undefined") return;
    const categoryData = getCategorySalesData();
    const hasSales = categoryData.values.some(value => value > 0);
    const colors = {
        Burgers: "#84cc16",
        Fries: "#f59e0b",
        Drinks: "#60a5fa",
        Combos: "#a78bfa",
        Other: "#94a3b8"
    };
    if (categoryChart) {
        categoryChart.destroy();
    }
    categoryChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: hasSales
                ? categoryData.labels
                : ["No Sales"],
            datasets: [{
                data: hasSales
                    ? categoryData.values
                    : [1],
                backgroundColor: hasSales
                    ? categoryData.labels.map(category =>
                        colors[category] || "#64748b"
                    )
                    : ["#29323e"],
                borderWidth: 0,
                hoverOffset: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#94a3b8",
                        usePointStyle: true,
                        padding: 18
                    }
                },
                tooltip: {
                    enabled: hasSales,
                    callbacks: {
                        label: context =>
                            `${context.label}: ${context.raw} items`
                    }
                }
            }
        }
    });
}

// Display Recent Orders

function displayRecentOrders() {
    const tableBody = document.getElementById("recentOrdersBody");
    if (!tableBody) return;
    const recentOrders = [...dashboardOrders]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
    if (recentOrders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">
                    <i class="bi bi-receipt"></i>
                    No orders available.
                </td>
            </tr>
        `;
        updateText("ordersCount", "Showing 0 orders");
        return;
    }
    tableBody.innerHTML = recentOrders.map(order => {
        const customer = order.customer?.name || "Walk-in Customer";
        const date = new Date(order.date).toLocaleDateString("en-GB");
        const status = order.status || "Unknown";
        const payment = order.paymentMethod === "cash"
            ? "Cash"
            : order.paymentMethod === "card"
                ? "Card"
                : "Unknown";
        const statusClass = status === "Completed"
            ? "completed"
            : "cancelled";
        return `
            <tr>
                <td>${escapeHTML(order.id)}</td>
                <td>${escapeHTML(customer)}</td>
                <td>${escapeHTML(date)}</td>
                <td>${formatCurrency(order.total)}</td>
                <td>${payment}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(status)}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
    updateText(
        "ordersCount",
        `Showing ${recentOrders.length} of ${dashboardOrders.length} orders`
    );
}

// Display Cashier Name

function displayCashierName() {
    const settings = getSettings();
    const adminName = document.querySelector(".admin-info h6");
    if (adminName) {
        adminName.textContent = settings.cashierName;
    }
    updateText("welcomeName", settings.cashierName);
}

// Refresh Dashboard

function refreshDashboard() {
    try {
        loadDashboardData();
        displayCurrentDate();
        displayDashboardStatistics();
        displaySalesChart();
        displayCategoryChart();
        displayRecentOrders();
        displayCashierName();
        console.log("Dashboard updated successfully!");
    } catch (error) {
        console.error("Unable to update dashboard!", error);
    }
}

// Initialize Dashboard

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

    // Initialize Dashboard Data
    refreshDashboard();

    // Synchronize Dashboard Data
    window.addEventListener("storage", function (event) {
        const storageKeys = [
            "grillMasterProducts",
            "grillMasterCustomers",
            "grillMasterOrders",
            "grillMasterSettings"
        ];
        if (storageKeys.includes(event.key) || event.key === null) {
            refreshDashboard();
        }
    });

    // Refresh Dashboard When Returning
    window.addEventListener("focus", refreshDashboard);
    window.addEventListener("pageshow", refreshDashboard);
});