
document.addEventListener("DOMContentLoaded", function () {
    // Current Date
    const currentDate = document.getElementById("currentDate");
    if (currentDate) {
        currentDate.textContent = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }

    // Sidebar Toggle
    // Responsive Sidebar Toggle
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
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
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", function () {
            document.body.classList.remove("sidebar-open");
        });
    }
    window.addEventListener("resize", function () {
        document.body.classList.remove("sidebar-open");
        document.body.classList.remove("sidebar-collapsed");
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            document.body.classList.remove("sidebar-open");
        }
    });

    // Animated Statistics Counters
    const counters = document.querySelectorAll(".counter");
    counters.forEach(counter => {
        const target = Number(counter.dataset.target);
        const duration = 1500;
        const startTime = performance.now();
        function updateCounter(currentTime) {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const value = Math.floor(progress * target);
            counter.textContent = value.toLocaleString("en-US");
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        }
        requestAnimationFrame(updateCounter);
    });

    // Check Chart.js Connection
    if (typeof Chart === "undefined") {
        console.error("Chart.js failed to load.");
        return;
    }

    // Weekly Sales Chart
    const salesCanvas = document.getElementById("salesChart");
    if (salesCanvas) {
        new Chart(salesCanvas, {
            type: "bar",
            data: {
                labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                datasets: [{
                    label: "Sales Revenue (Rs.)",
                    data: [28000, 37000, 32000, 48000, 42000, 58000, 48500],
                    backgroundColor: "rgba(132, 204, 22, 0.75)",
                    hoverBackgroundColor: "#a3e635",
                    borderRadius: 6,
                    borderSkipped: false,
                    maxBarThickness: 38
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 1800,
                    easing: "easeOutQuart"
                },
                plugins: {
                    legend: {
                        display: false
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
                            callback: value => "Rs. " + value.toLocaleString()
                        },
                        grid: {
                            color: "rgba(148, 163, 184, 0.1)"
                        }
                    }
                }
            }
        });
    } else {
        console.error("Sales chart canvas not found.");
    }

    // Sales by Category Chart
    const categoryCanvas = document.getElementById("categoryChart");
    if (categoryCanvas) {
        new Chart(categoryCanvas, {
            type: "doughnut",
            data: {
                labels: ["Burgers", "Fries", "Drinks", "Combos"],
                datasets: [{
                    data: [45, 25, 18, 12],
                    backgroundColor: [
                        "#84cc16",
                        "#60a5fa",
                        "#f59e0b",
                        "#c084fc"
                    ],
                    borderWidth: 0,
                    spacing: 4,
                    borderRadius: 5,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "72%",
                animation: {
                    duration: 1800,
                    animateRotate: true,
                    animateScale: true
                },
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#94a3b8",
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: "circle"
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: context => context.label + ": " + context.raw + "%"
                        }
                    }
                }
            }
        });
    } else {
        console.error("Category chart canvas not found.");
    }
});
// Temporary Recent Orders Data
const recentOrders = [
    {
        id: "GM1001",
        customer: "Kasun Perera",
        date: "2026-12-04",
        amount: 2450,
        payment: "Cash",
        status: "Completed"
    },
    {
        id: "GM1002",
        customer: "Amaya Silva",
        date: "2026-12-04",
        amount: 1850,
        payment: "Card",
        status: "Pending"
    },
    {
        id: "GM1003",
        customer: "Nimal Fernando",
        date: "2026-12-04",
        amount: 3200,
        payment: "Card",
        status: "Completed"
    },
    {
        id: "GM1004",
        customer: "Walk-in Customer",
        date: "2026-12-04",
        amount: 950,
        payment: "Cash",
        status: "Cancelled"
    },
    {
        id: "GM1005",
        customer: "Dinithi Silva",
        date: "2026-12-04",
        amount: 4500,
        payment: "Card",
        status: "Completed"
    }
];
// Display Recent Orders
function displayRecentOrders() {
    const tableBody = document.getElementById("recentOrdersBody");
    const ordersCount = document.getElementById("ordersCount");
    if (!tableBody || !ordersCount) return;
    let tableRows = "";
    recentOrders.forEach(order => {
        tableRows += `
            <tr>
                <td class="order-id">#${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.date}</td>
                <td class="order-amount">
                    Rs. ${order.amount.toLocaleString("en-US")}
                </td>
                <td class="payment-method">
                    ${order.payment}
                </td>
                <td>
                    <span class="order-status ${order.status.toLowerCase()}">
                        <i class="bi bi-circle-fill" style="font-size:6px"></i>
                        ${order.status}
                    </span>
                </td>
            </tr>
        `;
    });
    tableBody.innerHTML = tableRows;
    ordersCount.textContent = `Showing ${recentOrders.length} recent orders`;
}
displayRecentOrders();