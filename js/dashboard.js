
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
    const menuToggle = document.getElementById("menuToggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            document.body.classList.toggle("sidebar-collapsed");
            console.log("Sidebar toggled");
        });
    }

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
