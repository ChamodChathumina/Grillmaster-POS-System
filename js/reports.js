
// GrillMaster POS - Reports

const REPORT_ORDER_STORAGE_KEY = "grillMasterOrders";

// Global Variables

let reportOrders = [];
let filteredOrders = [];
let completedReportOrders = [];
let salesReportChart = null;
let categoryReportChart = null;
let currentReportRange = null;
let reportLoaded = false;

// Get Saved Orders

function getReportOrders() {
    const savedOrders = localStorage.getItem(REPORT_ORDER_STORAGE_KEY);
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

// Convert to Valid Number

function validNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : 0;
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

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// Format Local Date

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Parse Local Date

function parseLocalDate(value) {
    if (!value) return null;
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return null;
    return date;
}

// Format Report Date

function formatReportDate(date) {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Get Report Date Range

function getReportDateRange() {
    const period = document.getElementById("reportPeriod").value;
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);
    let label = "";

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    if (period === "today") {
        label = "Today";
    } else if (period === "week") {
        start.setDate(start.getDate() - 6);
        label = "Last 7 Days";
    } else if (period === "month") {
        start.setDate(1);
        label = "This Month";
    } else if (period === "all") {
        start = null;
        end = null;
        label = "All Time";
    } else if (period === "custom") {
        const startValue = document.getElementById("startDate").value;
        const endValue = document.getElementById("endDate").value;
        start = parseLocalDate(startValue);
        end = parseLocalDate(endValue);

        if (!start || !end) {
            throw new Error("Please select both start and end dates.");
        }

        end.setHours(23, 59, 59, 999);

        if (start > end) {
            throw new Error("Start date cannot be after end date.");
        }

        label = formatReportDate(start) + " - " + formatReportDate(end);
    }

    return { period, start, end, label };
}

// Filter Orders by Date

function filterReportOrders(orders, range) {
    return orders.filter(order => {
        const orderDate = new Date(order.date);

        if (Number.isNaN(orderDate.getTime())) {
            return false;
        }

        if (range.start && orderDate < range.start) {
            return false;
        }

        if (range.end && orderDate > range.end) {
            return false;
        }

        return true;
    });
}

// Calculate Report Statistics

function calculateReportStatistics() {
    const completedOrders = completedReportOrders.length;
    const cancelledOrders = filteredOrders.filter(order =>
        order.status === "Cancelled"
    ).length;

    const revenue = completedReportOrders.reduce((total, order) =>
        total + validNumber(order.total), 0
    );

    const grossSales = completedReportOrders.reduce((total, order) =>
        total + validNumber(order.subtotal), 0
    );

    const discounts = completedReportOrders.reduce((total, order) =>
        total + validNumber(order.discount), 0
    );

    const itemsSold = completedReportOrders.reduce((total, order) => {
        const items = Array.isArray(order.items) ? order.items : [];
        return total + items.reduce((quantity, item) =>
            quantity + validNumber(item.quantity), 0
        );
    }, 0);

    const averageOrder = completedOrders > 0
        ? revenue / completedOrders
        : 0;

    return {
        completedOrders,
        cancelledOrders,
        revenue,
        grossSales,
        discounts,
        itemsSold,
        averageOrder
    };
}

// Display Report Statistics

function displayReportStatistics() {
    const stats = calculateReportStatistics();

    setText("reportRevenue", formatCurrency(stats.revenue));
    setText("reportCompletedOrders", stats.completedOrders);
    setText("reportAverageOrder", formatCurrency(stats.averageOrder));
    setText("reportDiscounts", formatCurrency(stats.discounts));

    // Sales Summary
    setText("grossSales", formatCurrency(stats.grossSales));
    setText("summaryDiscounts", formatCurrency(stats.discounts));
    setText("itemsSold", stats.itemsSold);
    setText("reportCancelledOrders", stats.cancelledOrders);
    setText("netRevenue", formatCurrency(stats.revenue));
}

// Display Payment Methods

function displayPaymentMethods() {
    const cashOrders = completedReportOrders.filter(order =>
        order.paymentMethod === "cash"
    );

    const cardOrders = completedReportOrders.filter(order =>
        order.paymentMethod === "card"
    );

    const cashRevenue = cashOrders.reduce((total, order) =>
        total + validNumber(order.total), 0
    );

    const cardRevenue = cardOrders.reduce((total, order) =>
        total + validNumber(order.total), 0
    );

    const totalRevenue = calculateReportStatistics().revenue;

    const cashPercentage = totalRevenue > 0
        ? cashRevenue / totalRevenue * 100
        : 0;

    const cardPercentage = totalRevenue > 0
        ? cardRevenue / totalRevenue * 100
        : 0;

    setText("cashOrderCount", cashOrders.length + " orders");
    setText("cardOrderCount", cardOrders.length + " orders");
    setText("cashRevenue", formatCurrency(cashRevenue));
    setText("cardRevenue", formatCurrency(cardRevenue));
    setText("cashPercentage", cashPercentage.toFixed(1) + "%");
    setText("cardPercentage", cardPercentage.toFixed(1) + "%");

    document.getElementById("cashProgress").style.width =
        cashPercentage + "%";

    document.getElementById("cardProgress").style.width =
        cardPercentage + "%";
}

// Prepare Sales Chart Data

function getSalesChartData() {
    const salesMap = new Map();
    const range = currentReportRange;
    let start = range.start ? new Date(range.start) : null;
    let end = range.end ? new Date(range.end) : null;

    // Determine Date Range for All Time
    if (!start || !end) {
        const dates = completedReportOrders
            .map(order => new Date(order.date))
            .filter(date => !Number.isNaN(date.getTime()))
            .sort((a, b) => a - b);

        start = dates.length > 0
            ? new Date(dates[0])
            : new Date();

        end = dates.length > 0
            ? new Date(dates[dates.length - 1])
            : new Date();
    }

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    // Use Monthly Data for Longer Periods
    const days = Math.round((end - start) / 86400000);
    const useMonthly = days > 62;

    function getChartKey(date) {
        const key = getLocalDateKey(date);
        return useMonthly ? key.slice(0, 7) : key;
    }

    // Initialize Empty Dates
    const currentDate = new Date(start);

    if (useMonthly) {
        currentDate.setDate(1);
    }

    while (currentDate <= end) {
        salesMap.set(getChartKey(currentDate), 0);

        if (useMonthly) {
            currentDate.setMonth(currentDate.getMonth() + 1);
        } else {
            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    // Calculate Revenue by Date
    completedReportOrders.forEach(order => {
        const date = new Date(order.date);
        const key = getChartKey(date);

        salesMap.set(
            key,
            (salesMap.get(key) || 0) + validNumber(order.total)
        );
    });

    const sortedKeys = [...salesMap.keys()].sort();

    const labels = sortedKeys.map(key => {
        const date = parseLocalDate(
            useMonthly ? key + "-01" : key
        );

        return date.toLocaleDateString("en-GB", useMonthly
            ? { month: "short", year: "numeric" }
            : { day: "numeric", month: "short" }
        );
    });

    const values = sortedKeys.map(key => salesMap.get(key));

    return { labels, values };
}

// Display Sales Chart

function displaySalesChart() {
    const canvas = document.getElementById("salesReportChart");
    if (!canvas || typeof Chart === "undefined") return;

    const chartData = getSalesChartData();

    if (salesReportChart) {
        salesReportChart.destroy();
    }

    salesReportChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels: chartData.labels,
            datasets: [{
                label: "Revenue",
                data: chartData.values,
                backgroundColor: "rgba(132, 204, 22, 0.8)",
                hoverBackgroundColor: "#a3e635",
                borderRadius: 6,
                borderSkipped: false,
                maxBarThickness: 45
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 700
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: "#202934",
                    titleColor: "#ffffff",
                    bodyColor: "#ffffff",
                    padding: 12,
                    callbacks: {
                        label: function (context) {
                            return "Revenue: " +
                                formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: "#94a3b8",
                        maxRotation: 45,
                        autoSkip: true
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "rgba(148, 163, 184, 0.1)"
                    },
                    ticks: {
                        color: "#94a3b8",
                        callback: function (value) {
                            return "Rs. " + Number(value).toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Prepare Category Chart Data

function getCategoryChartData() {
    const categories = new Map();

    completedReportOrders.forEach(order => {
        const items = Array.isArray(order.items) ? order.items : [];

        items.forEach(item => {
            const category = item.category || "Other";
            const itemTotal = validNumber(
                item.total ?? validNumber(item.price) * validNumber(item.quantity)
            );

            categories.set(
                category,
                (categories.get(category) || 0) + itemTotal
            );
        });
    });

    return {
        labels: [...categories.keys()],
        values: [...categories.values()]
    };
}

// Display Category Chart

function displayCategoryChart() {
    const canvas = document.getElementById("categoryReportChart");
    if (!canvas || typeof Chart === "undefined") return;

    const chartData = getCategoryChartData();

    const categoryColors = {
        Burgers: "#84cc16",
        Fries: "#f59e0b",
        Drinks: "#60a5fa",
        Combos: "#a78bfa",
        Other: "#94a3b8"
    };

    const fallbackColors = [
        "#ec4899",
        "#14b8a6",
        "#f97316",
        "#6366f1"
    ];

    const hasSales = chartData.values.some(value => value > 0);

    const labels = hasSales
        ? chartData.labels
        : ["No Sales"];

    const values = hasSales
        ? chartData.values
        : [1];

    const colors = hasSales
        ? labels.map((label, index) =>
            categoryColors[label] ||
            fallbackColors[index % fallbackColors.length]
        )
        : ["#29323e"];

    if (categoryReportChart) {
        categoryReportChart.destroy();
    }

    categoryReportChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 0,
                hoverOffset: hasSales ? 6 : 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            animation: {
                duration: 700
            },
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#94a3b8",
                        padding: 18,
                        usePointStyle: true,
                        pointStyle: "circle"
                    }
                },
                tooltip: {
                    enabled: hasSales,
                    backgroundColor: "#202934",
                    callbacks: {
                        label: function (context) {
                            return context.label + ": " +
                                formatCurrency(context.parsed);
                        }
                    }
                }
            }
        }
    });
}

// Calculate Best Selling Products

function getBestSellingProducts() {
    const productMap = new Map();

    completedReportOrders.forEach(order => {
        const items = Array.isArray(order.items) ? order.items : [];

        items.forEach(item => {
            const productKey = item.id != null
                ? String(item.id)
                : String(item.name);

            const quantity = validNumber(item.quantity);
            const revenue = validNumber(
                item.total ?? validNumber(item.price) * quantity
            );

            if (productMap.has(productKey)) {
                const product = productMap.get(productKey);
                product.quantity += quantity;
                product.revenue += revenue;
            } else {
                productMap.set(productKey, {
                    id: item.id,
                    name: item.name || "Unknown Product",
                    category: item.category || "Other",
                    quantity: quantity,
                    revenue: revenue
                });
            }
        });
    });

    return [...productMap.values()].sort((a, b) =>
        b.quantity - a.quantity || b.revenue - a.revenue
    );
}

// Display Best Selling Products

function displayBestSellingProducts() {
    const tableBody = document.getElementById("bestProductsBody");
    if (!tableBody) return;

    const allProducts = getBestSellingProducts();
    const bestProducts = allProducts.slice(0, 10);

    if (bestProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-products">
                        <i class="bi bi-bar-chart"></i>
                        <h4>No sales data available</h4>
                        <p>Complete an order to view product performance.</p>
                    </div>
                </td>
            </tr>
        `;

        setText("reportProductsCount", "Showing 0 products");
        return;
    }

    const highestQuantity = bestProducts[0].quantity;
    let tableHTML = "";

    bestProducts.forEach((product, index) => {
        const performance = highestQuantity > 0
            ? Math.round(product.quantity / highestQuantity * 100)
            : 0;

        tableHTML += `
            <tr>
                <td>
                    <span class="report-product-rank ${index === 0 ? "first-rank" : ""}">
                        ${index === 0 ? '<i class="bi bi-trophy-fill"></i>' : index + 1}
                    </span>
                </td>
                <td>
                    <span class="report-product-name">
                        ${escapeHTML(product.name)}
                    </span>
                </td>
                <td>
                    <span class="report-category-badge">
                        ${escapeHTML(product.category)}
                    </span>
                </td>
                <td>
                    <span class="report-product-quantity">
                        ${product.quantity}
                    </span>
                </td>
                <td>
                    <span class="report-product-revenue">
                        ${formatCurrency(product.revenue)}
                    </span>
                </td>
                <td>
                    <div class="product-performance">
                        <div class="report-progress">
                            <div class="report-progress-fill"
                                style="width: ${performance}%">
                            </div>
                        </div>
                        <span>${performance}%</span>
                    </div>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = tableHTML;

    setText(
        "reportProductsCount",
        `Showing ${bestProducts.length} of ${allProducts.length} products`
    );
}

// Refresh Reports

function refreshReports() {
    const range = getReportDateRange();
    const orders = getReportOrders();

    currentReportRange = range;
    reportOrders = orders;
    filteredOrders = filterReportOrders(reportOrders, range);

    completedReportOrders = filteredOrders.filter(order =>
        order.status === "Completed"
    );

    setText("reportPeriodLabel", range.label);

    displayReportStatistics();
    displayPaymentMethods();
    displaySalesChart();
    displayCategoryChart();
    displayBestSellingProducts();

    reportLoaded = true;

    console.log("Sales reports updated successfully!");
}

// Handle Report Errors

function safeRefreshReports() {
    try {
        refreshReports();
    } catch (error) {
        console.error("Unable to load reports!", error);
        alert(error.message || "Unable to load reports.");
    }
}

// Handle Report Period Change

function changeReportPeriod() {
    const period = document.getElementById("reportPeriod").value;
    const customDateRange = document.getElementById("customDateRange");

    customDateRange.hidden = period !== "custom";

    if (period !== "custom") {
        safeRefreshReports();
    } else {
        const today = new Date();
        const start = new Date(today);
        start.setDate(start.getDate() - 6);

        document.getElementById("startDate").value =
            getLocalDateKey(start);

        document.getElementById("endDate").value =
            getLocalDateKey(today);

        safeRefreshReports();
    }
}

// Escape CSV Values

function escapeCSV(value) {
    let text = String(value ?? "");

    // Prevent Spreadsheet Formula Injection
    if (typeof value === "string" &&
        /^[\s]*[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}

// Export Sales Report

function exportSalesReport() {
    try {
        refreshReports();

        if (!reportLoaded || completedReportOrders.length === 0) {
            alert("No completed sales available to export!");
            return;
        }

        const stats = calculateReportStatistics();

        const rows = [
            ["GrillMaster POS - Sales Report"],
            ["Report Period", currentReportRange.label],
            ["Generated Date", new Date().toLocaleString()],
            [],
            ["Sales Summary", "Value"],
            ["Gross Sales", stats.grossSales.toFixed(2)],
            ["Total Discounts", stats.discounts.toFixed(2)],
            ["Net Revenue", stats.revenue.toFixed(2)],
            ["Completed Orders", stats.completedOrders],
            ["Cancelled Orders", stats.cancelledOrders],
            ["Items Sold", stats.itemsSold],
            ["Average Order Value", stats.averageOrder.toFixed(2)],
            [],
            [
                "Order ID",
                "Date",
                "Items",
                "Subtotal",
                "Discount",
                "Total",
                "Payment Method",
                "Status"
            ]
        ];

        // Export Completed Orders
        completedReportOrders.forEach(order => {
            const items = Array.isArray(order.items) ? order.items : [];

            const quantity = items.reduce((total, item) =>
                total + validNumber(item.quantity), 0
            );

            rows.push([
                order.id,
                new Date(order.date).toLocaleString("en-LK"),
                quantity,
                validNumber(order.subtotal).toFixed(2),
                validNumber(order.discount).toFixed(2),
                validNumber(order.total).toFixed(2),
                order.paymentMethod,
                order.status
            ]);
        });

        // Export Product Performance
        rows.push([]);
        rows.push(["Product Performance"]);
        rows.push([
            "Product Name",
            "Category",
            "Quantity Sold",
            "Gross Sales Before Discounts"
        ]);

        getBestSellingProducts().forEach(product => {
            rows.push([
                product.name,
                product.category,
                product.quantity,
                product.revenue.toFixed(2)
            ]);
        });

        // Generate CSV File
        const csvContent = rows.map(row =>
            row.map(escapeCSV).join(",")
        ).join("\r\n");

        const blob = new Blob(
            ["\uFEFF", csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const fileURL = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");

        downloadLink.href = fileURL;
        downloadLink.download =
            "GrillMaster-Sales-Report-" +
            getLocalDateKey(new Date()) +
            ".csv";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        setTimeout(() => {
            URL.revokeObjectURL(fileURL);
        }, 1000);

        console.log("Sales report exported successfully!");
    } catch (error) {
        console.error("Unable to export report!", error);
        alert(error.message || "Unable to export report.");
    }
}

// Initialize Reports Page

document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const reportPeriod = document.getElementById("reportPeriod");
    const refreshReportBtn = document.getElementById("refreshReportBtn");
    const exportReportBtn = document.getElementById("exportReportBtn");
    const startDate = document.getElementById("startDate");
    const endDate = document.getElementById("endDate");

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

    // Report Period Event
    if (reportPeriod) {
        reportPeriod.addEventListener("change", changeReportPeriod);
    }

    // Refresh Report Event
    if (refreshReportBtn) {
        refreshReportBtn.addEventListener("click", safeRefreshReports);
    }

    // Export Report Event
    if (exportReportBtn) {
        exportReportBtn.addEventListener("click", exportSalesReport);
    }

    // Custom Date Events
    if (startDate && endDate) {
        function handleCustomDateChange() {
            if (reportPeriod.value === "custom" &&
                startDate.value && endDate.value) {
                safeRefreshReports();
            }
        }

        startDate.addEventListener("change", handleCustomDateChange);
        endDate.addEventListener("change", handleCustomDateChange);
    }

    // Check Chart.js
    if (typeof Chart === "undefined") {
        document.querySelectorAll(
            ".sales-chart-container, .category-chart-container"
        ).forEach(container => {
            container.innerHTML = `
                <div class="chart-unavailable">
                    Charts unavailable. Check your internet connection.
                </div>
            `;
        });
    }

    // Synchronize Order Data
    window.addEventListener("storage", function (event) {
        if (event.key === REPORT_ORDER_STORAGE_KEY ||
            event.key === null) {
            safeRefreshReports();
        }
    });

    // Initialize Reports
    safeRefreshReports();
});
