export const ProductType = Object.freeze({
    PRODUCT: "product",
    DISCOUNT_VOUCHER: "discountVoucher"
});

export const specialEffect = {
    EASTER_EGG: "easterEgg",
    DISCOUNT_CARD: "discountCard",
    DISCOUNT_VOUCHER: "discountVoucher"
};

export const dataSources = {
    products: "./assets/data/products.json",
    miniGameFastScanProducts: "./assets/data/mini-game-fast-scan-products.json"
};

//TODO: check capitalisation rules, SpecialEffect or specialEffect? and EASTER_EGG Or easterEgg?

export const DiscountType = Object.freeze({
    PERCENT: "percent",
    AMOUNT: "amount"
});