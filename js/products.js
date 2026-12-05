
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


    // Initialize Product Statistics

    const testProducts = [
        { stock: 25 },
        { stock: 30 },
        { stock: 18 },
        { stock: 40 },
        { stock: 20 },
        { stock: 50 },
        { stock: 50 },
        { stock: 50 },
        { stock: 15 },
        { stock: 20 },
        { stock: 25 },
        { stock: 25 },
        { stock: 25 }
    ];

    updateProductStatistics(testProducts);


    console.log("Product Management initialized successfully!");
});
