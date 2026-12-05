
// GrillMaster POS - System Settings

const SETTINGS_STORAGE_KEY = "grillMasterSettings";

// Default Settings

const defaultSettings = {
    businessName: "GrillMaster Burger Shop",
    businessPhone: "",
    businessEmail: "",
    businessAddress: "",
    cashierName: "Admin",
    receiptFooter: "Thank you for your order! Visit us again.",
    showBusinessContact: true,
    showCashierName: true,
    showReceiptFooter: true,
    updatedAt: null
};

// Global Variables

let settingsToastTimer = null;

// Get Saved Settings

function getSettings() {
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (savedSettings === null) {
        return { ...defaultSettings };
    }
    const settings = JSON.parse(savedSettings);
    if (!settings || typeof settings !== "object" ||
        Array.isArray(settings)) {
        throw new Error("Invalid saved settings!");
    }
    return {
        ...defaultSettings,
        ...settings
    };
}

// Save Settings Data

function saveSettings(settings) {
    localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
    );
}

// Escape Settings HTML

function escapeSettingsHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Generate Receipt Business Header

function getReceiptBusinessHeader(settings) {
    const contactDetails = [
        settings.businessAddress,
        settings.businessPhone,
        settings.businessEmail
    ].filter(value => String(value ?? "").trim() !== "");

    return `
        <div class="receipt-header">
            <h1>${escapeSettingsHTML(settings.businessName)}</h1>
            ${settings.showBusinessContact
                ? contactDetails.map(value =>
                    `<p>${escapeSettingsHTML(value)}</p>`
                ).join("")
                : ""}
            <h4>SALES RECEIPT</h4>
        </div>
    `;
}

// Generate Receipt Cashier Information

function getReceiptCashierHTML(order, settings) {
    if (!settings.showCashierName) return "";
    return `
        <p>
            <span>Cashier:</span>
            <strong>${escapeSettingsHTML(order.cashier || "Admin")}</strong>
        </p>
    `;
}

// Generate Receipt Footer

function getReceiptFooterHTML(settings) {
    if (!settings.showReceiptFooter) return "";
    return `
        <div class="receipt-footer">
            <h4>${escapeSettingsHTML(settings.receiptFooter)}</h4>
            <small>Powered by GrillMaster POS</small>
        </div>
    `;
}

// Display Saved Settings

function displaySettings() {
    const settings = getSettings();
    document.getElementById("businessName").value =
        settings.businessName;
    document.getElementById("businessPhone").value =
        settings.businessPhone;
    document.getElementById("businessEmail").value =
        settings.businessEmail;
    document.getElementById("businessAddress").value =
        settings.businessAddress;
    document.getElementById("cashierName").value =
        settings.cashierName;
    document.getElementById("receiptFooter").value =
        settings.receiptFooter;
    document.getElementById("showBusinessContact").checked =
        settings.showBusinessContact === true;
    document.getElementById("showCashierName").checked =
        settings.showCashierName === true;
    document.getElementById("showReceiptFooter").checked =
        settings.showReceiptFooter === true;

    // Display Last Update
    const lastUpdate = document.getElementById("lastSettingsUpdate");
    const updateDate = new Date(settings.updatedAt);

    lastUpdate.textContent = settings.updatedAt &&
        !Number.isNaN(updateDate.getTime())
        ? updateDate.toLocaleString("en-LK")
        : "Not updated yet";
}

// Display Notification

function showSettingsToast(message, type = "success") {
    const toast = document.getElementById("settingsToast");
    const toastIcon = document.getElementById("settingsToastIcon");
    const toastTitle = document.getElementById("settingsToastTitle");
    const toastMessage = document.getElementById("settingsToastMessage");

    if (!toast || !toastIcon || !toastTitle || !toastMessage) return;

    clearTimeout(settingsToastTimer);

    toast.classList.toggle("error", type === "error");
    toastIcon.className = type === "error"
        ? "bi bi-exclamation-circle-fill"
        : "bi bi-check-circle-fill";

    toastTitle.textContent = type === "error"
        ? "Error"
        : "Success";

    toastMessage.textContent = message;
    toast.classList.add("show");

    settingsToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}

// Update Settings

function updateSettings(event) {
    event.preventDefault();

    const businessName = document.getElementById("businessName")
        .value.trim();
    const businessPhone = document.getElementById("businessPhone")
        .value.trim();
    const businessEmail = document.getElementById("businessEmail")
        .value.trim();
    const businessAddress = document.getElementById("businessAddress")
        .value.trim();
    const cashierName = document.getElementById("cashierName")
        .value.trim();
    const receiptFooter = document.getElementById("receiptFooter")
        .value.trim();

    // Validate Business Information
    if (!businessName || !cashierName) {
        showSettingsToast(
            "Business name and cashier name are required!",
            "error"
        );
        return;
    }

    // Validate Contact Number
    if (businessPhone &&
        (!/^\+?[0-9\s()-]+$/.test(businessPhone) ||
            businessPhone.replace(/\D/g, "").length < 7 ||
            businessPhone.replace(/\D/g, "").length > 15)) {
        showSettingsToast(
            "Please enter a valid contact number!",
            "error"
        );
        return;
    }

    // Create Updated Settings Object
    const updatedSettings = {
        businessName: businessName,
        businessPhone: businessPhone,
        businessEmail: businessEmail,
        businessAddress: businessAddress,
        cashierName: cashierName,
        receiptFooter: receiptFooter,
        showBusinessContact:
            document.getElementById("showBusinessContact").checked,
        showCashierName:
            document.getElementById("showCashierName").checked,
        showReceiptFooter:
            document.getElementById("showReceiptFooter").checked,
        updatedAt: new Date().toISOString()
    };

    // Save Updated Settings
    try {
        saveSettings(updatedSettings);
        displaySettings();
        showSettingsToast("Settings saved successfully!");
        console.log("GrillMaster settings updated!");
    } catch (error) {
        console.error("Unable to save settings!", error);
        showSettingsToast("Unable to save settings!", "error");
    }
}

// Reset Default Settings

function resetSettings() {
    const confirmed = confirm(
        "Reset all settings to their default values? " +
        "Your products, customers and orders will not be affected."
    );

    if (!confirmed) return;

    try {
        saveSettings({
            ...defaultSettings,
            updatedAt: new Date().toISOString()
        });

        displaySettings();
        showSettingsToast("Default settings restored!");
    } catch (error) {
        console.error("Unable to reset settings!", error);
        showSettingsToast("Unable to reset settings!", "error");
    }
}

// Get Stored Array Data

function getSettingsStoredArray(key) {
    const savedData = localStorage.getItem(key);
    if (savedData === null) return [];

    const data = JSON.parse(savedData);

    if (!Array.isArray(data)) {
        throw new Error("Invalid data for " + key);
    }

    return data;
}

// Display Data Statistics

function displayDataStatistics() {
    const products = getProducts();
    const customers = getCustomers();
    const orders = getSettingsStoredArray("grillMasterOrders");

    document.getElementById("settingsProductCount").textContent =
        products.length;
    document.getElementById("settingsCustomerCount").textContent =
        customers.length;
    document.getElementById("settingsOrderCount").textContent =
        orders.length;
}

// Download System Backup

function downloadSystemBackup() {
    try {
        // Collect Saved Business Data
        const backup = {
            application: "GrillMaster POS",
            version: "1.0.0",
            exportedAt: new Date().toISOString(),
            data: {
                products: getProducts(),
                customers: getCustomers(),
                orders: getSettingsStoredArray("grillMasterOrders"),
                stockHistory: getSettingsStoredArray(
                    "grillMasterStockHistory"
                ),
                settings: getSettings(),
                counters: {
                    lastProductId: localStorage.getItem(
                        "grillMasterLastProductId"
                    ),
                    lastCustomerId: localStorage.getItem(
                        "grillMasterLastCustomerId"
                    ),
                    lastOrderId: localStorage.getItem(
                        "grillMasterLastOrderId"
                    )
                }
            }
        };

        // Generate JSON Backup
        const backupJSON = JSON.stringify(backup, null, 4);
        const blob = new Blob(
            [backupJSON],
            { type: "application/json" }
        );

        const fileURL = URL.createObjectURL(blob);
        const downloadLink = document.createElement("a");

        const date = new Date();
        const fileDate = date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0") + "-" +
            String(date.getDate()).padStart(2, "0");

        downloadLink.href = fileURL;
        downloadLink.download =
            "GrillMaster-Backup-" + fileDate + ".json";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        setTimeout(() => {
            URL.revokeObjectURL(fileURL);
        }, 1000);

        showSettingsToast("Backup download started!");
    } catch (error) {
        console.error("Unable to create backup!", error);
        showSettingsToast("Unable to create backup!", "error");
    }
}

// Initialize Settings Page

document.addEventListener("DOMContentLoaded", function () {
    const settingsForm = document.getElementById("settingsForm");

    // Run Page Events Only on Settings Page
    if (!settingsForm) return;

    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");
    const resetSettingsBtn = document.getElementById("resetSettingsBtn");
    const backupDataBtn = document.getElementById("backupDataBtn");
    const closeSettingsToast = document.getElementById("closeSettingsToast");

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

    // Save Settings Event
    settingsForm.addEventListener("submit", updateSettings);

    // Reset Settings Event
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener("click", resetSettings);
    }

    // Download Backup Event
    if (backupDataBtn) {
        backupDataBtn.addEventListener("click", downloadSystemBackup);
    }

    // Close Notification Event
    if (closeSettingsToast) {
        closeSettingsToast.addEventListener("click", function () {
            clearTimeout(settingsToastTimer);
            document.getElementById("settingsToast")
                .classList.remove("show");
        });
    }

    // Synchronize Data Statistics
    window.addEventListener("storage", function (event) {
        const dataKeys = [
            "grillMasterProducts",
            "grillMasterCustomers",
            "grillMasterOrders"
        ];

        if (dataKeys.includes(event.key) || event.key === null) {
            try {
                displayDataStatistics();
            } catch (error) {
                console.error("Unable to refresh data statistics!", error);
            }
        }
    });

    // Initialize Settings
    try {
        displaySettings();
        displayDataStatistics();
        console.log("GrillMaster settings initialized!");
    } catch (error) {
        console.error("Unable to initialize settings!", error);
        showSettingsToast("Unable to load saved data!", "error");
    }
});
