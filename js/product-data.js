
// Grillmaster POS - Default Product Data

const defaultProducts = [
    {
        id: 1,
        name: "Classic Beef Burger",
        category: "Burgers",
        price: 1250,
        image: "assets/img/Classic Beef  Burger.png",
        stock: 25
    },
    {
        id: 2,
        name: "Crispy Chicken Burger",
        category: "Burgers",
        price: 950,
        image: "assets/img/Crispy Chicken Burger.png",
        stock: 30
    },
    {
        id: 3,
        name: "Double Cheese Burger",
        category: "Burgers",
        price: 1650,
        image: "assets/img/Double Cheese Burger.png",
        stock: 18
    },
    {
        id: 4,
        name: "French Fries",
        category: "Fries",
        price: 450,
        image: "assets/img/French fries.png",
        stock: 40
    },
    {
        id: 5,
        name: "Loaded Cheese Fries",
        category: "Fries",
        price: 750,
        image: "assets/img/Loaded Cheese Fries with Bacon and Herbs.png",
        stock: 20
    },
    {
        id: 6,
        name: "Classic Cola",
        category: "Drinks",
        price: 250,
        image: "assets/img/Coca Cola.png",
        stock: 50
    },
    {
        id: 7,
        name: "Fanta",
        category: "Drinks",
        price: 250,
        image: "assets/img/Fanta.png",
        stock: 50
    },
    {
        id: 8,
        name: "Sprite",
        category: "Drinks",
        price: 250,
        image: "assets/img/Sprite.png",
        stock: 50
    },
    {
        id: 9,
        name: "Chocolate Milkshake",
        category: "Drinks",
        price: 850,
        image: "assets/img/Chocolate Milkshake.png",
        stock: 15
    },
    {
        id: 10,
        name: "Vanilla Milkshake",
        category: "Drinks",
        price: 650,
        image: "assets/img/Vanilla Milkshake.png",
        stock: 20
    },
    {
        id: 11,
        name: "Strawberry Milkshake",
        category: "Drinks",
        price: 950,
        image: "assets/img/Strawberry Milkshake with Whipped Cream.png",
        stock: 25
    },
    {
        id: 12,
        name: "Classic Beef Burger Combo Feast",
        category: "Combos",
        price: 2000,
        image: "assets/img/Classic Beef Burger Combo Feast.png",
        stock: 25
    },
    {
        id: 13,
        name: "Crispy Chicken Burger Combo Feast",
        category: "Combos",
        price: 1700,
        image: "assets/img/Crispy Chicken Burger Combo.png",
        stock: 25
    }
];

// Product Storage Key

const PRODUCT_STORAGE_KEY = "grillMasterProducts";

// Save Products

function saveProducts(productList) {
    localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(productList)
    );
}

// Get Saved Products

function getProducts() {
    const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);
    if (savedProducts === null) {
        saveProducts(defaultProducts);
        return JSON.parse(JSON.stringify(defaultProducts));
    }
    const productList = JSON.parse(savedProducts);
    if (!Array.isArray(productList)) {
        throw new Error("Invalid product storage data!");
    }
    return productList;
}
