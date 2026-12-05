// GrillMaster POS - Default Customer Data

const defaultCustomers = [
    {
        id: 1,
        name: "Kasun Perera",
        phone: "0771234567",
        email: "kasun@example.com",
        address: "",
        registeredDate: "2026-11-01T08:00:00.000Z"
    },
    {
        id: 2,
        name: "Amaya Silva",
        phone: "0712345678",
        email: "amaya@example.com",
        address: "",
        registeredDate: "2026-11-05T08:00:00.000Z"
    },
    {
        id: 3,
        name: "Nimal Fernando",
        phone: "0763456789",
        email: "nimal@example.com",
        address: "",
        registeredDate: "2026-11-10T08:00:00.000Z"
    },
    {
        id: 4,
        name: "Dinithi Jayasinghe",
        phone: "0754567890",
        email: "dinithi@example.com",
        address: "",
        registeredDate: "2026-11-15T08:00:00.000Z"
    }
];

// Customer Storage Key

const CUSTOMER_STORAGE_KEY = "grillMasterCustomers";

// Save Customers

function saveCustomers(customerList) {
    localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify(customerList)
    );
}

// Get Saved Customers

function getCustomers() {
    const savedCustomers = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (savedCustomers === null) {
        saveCustomers(defaultCustomers);
        return JSON.parse(JSON.stringify(defaultCustomers));
    }
    const customerList = JSON.parse(savedCustomers);
    if (!Array.isArray(customerList)) {
        throw new Error("Invalid customer storage data!");
    }
    return customerList;
}

// Generate Customer ID

function generateCustomerId(customerList) {
    const highestId = customerList.reduce((highest, customer) => {
        return Math.max(highest, Number(customer.id) || 0);
    }, 0);
    const lastId = Number(
        localStorage.getItem("grillMasterLastCustomerId")
    ) || 0;
    const newId = Math.max(highestId, lastId) + 1;
    localStorage.setItem("grillMasterLastCustomerId", newId);
    return newId;
}