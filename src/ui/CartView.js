import {createCoinAmountHtml, createDiscountedCoinAmountHtml} from "../utils/formatters.js";
import {DiscountType, specialEffect} from "../utils/constants.js";

export class CartView {
    constructor(elements, handlers = {}) {
        this.handlers = handlers;

        this.clearCartButton = elements.clearCart;

        this.cartItems = elements.cartItems;
        this.cartCount = elements.cartCount;
        this.totalPrice = elements.cartTotalPrice;
    }

    bindEvents() {
        this.clearCartButton.addEventListener("click", () => {
            this.handlers.onClearCart?.();
        });
    }

    render(hydratedItems) {
        if (hydratedItems.length === 0) {
            this.cartItems.innerHTML = `<div class="empty-state">Your scanned products will appear here</div>`;
        } else {
            this.cartItems.innerHTML = hydratedItems.map(item => this.createCartItemHtml(item)).join("");
        }

        this.bindCartItemEvents();
        this.updateTotals(hydratedItems);
    }

    createCartItemHtml(item) {
        const isGiftItem = item.specialEffect === specialEffect.EASTER_EGG;
        const isDiscountCard = item.specialEffect === specialEffect.DISCOUNT_CARD;
        const isDiscountVoucher = item.specialEffect === specialEffect.DISCOUNT_VOUCHER;
        const hasVoucherDiscount = this.hasVoucherDiscount(item);

        const priceHtml = this.createCartItemPriceHtml(item);

        return `
            <article class="cart-item">
                <img src="${item.image}" alt="${item.name}" />
                <div class="cart-item-content">
                    <button type="button" data-open-product="${item.id}" class="cart-item-name">
                        <h3>${item.name}</h3>
                    </button>
                </div>
                
                <div class="cart-item-details">
                    <div class="cart-item-price-line">
                        <span class="cart-item-price">
                            ${priceHtml}
                        </span>
                
                        <span class="cart-item-meta">
                            each · ${item.category}
                        </span>
                    </div>
                
                    ${
            hasVoucherDiscount
                ?
                `<div class="cart-item-discount-label">
                                <i class="cil-tag" aria-hidden="true"></i>
                                Voucher applied
                            </div>`
                :
                ""
        }
                </div>
                
                <div class="quantity-controls ${isGiftItem || isDiscountCard || isDiscountVoucher ? "is-disabled" : ""}">
                    <button
                        class="button quantity-button-decrease"
                        data-action="decrease"
                        data-product-id="${item.id}"
                        ${isGiftItem || isDiscountCard ? "disabled" : ""}
                        type="button"
                        aria-label="Decrease quantity"
                    >
                        −
                    </button>
                    
                    <span>${item.quantity}</span>
                    
                    <button
                        class="button quantity-button-increase"
                        data-action="increase"
                        data-product-id="${item.id}"
                        ${isGiftItem || isDiscountCard || isDiscountVoucher ? "disabled" : ""}
                        type="button"
                        aria-label="Increase quantity"
                    >
                        +
                    </button>
                </div>
            
            </article>
            `;
    }

    bindCartItemEvents() {
        this.cartItems.querySelectorAll("[data-open-product]").forEach(button => {
            button.addEventListener("click", event => {
                if (event.target.matches("[data-remove-product]")) return;
                this.handlers.onOpenProduct(button.dataset.openProduct);
            });
        });

        this.cartItems.querySelectorAll("[data-remove-product]").forEach(button => {
            button.addEventListener("click", event => {
                if (button.dataset.disabled) {
                    return;
                }
                event.stopPropagation();
                this.handlers.onRemoveProduct(button.dataset.removeProduct);
            });
        });

        this.cartItems.querySelectorAll("[data-action]").forEach(button => {
            button.addEventListener("click", event => {
                if (button.dataset.disabled) {
                    return;
                }

                const action = button.dataset.action;
                const productId = button.dataset.productId;

                if (action === "increase") {
                    this.handlers.onChangeQuantity(productId, 1);
                }

                if (action === "decrease") {
                    this.handlers.onChangeQuantity(productId, -1);
                }
            });
        });
    }

    updateTotals(hydratedItems) {
        const count = hydratedItems.reduce((sum, item) => sum + item.quantity, 0);
        const total = hydratedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const hasDiscountCard = hydratedItems.some(item => item.specialEffect === specialEffect.DISCOUNT_CARD);
        const hasDiscountVoucher = hydratedItems.some(item => item.appliedVoucher != null);

        this.cartCount.textContent = `${count} ${count === 1 ? "product" : "products"}`;

        if (hasDiscountVoucher) {
            const discountedTotal = hydratedItems.reduce((sum, item) => sum + this.getUnitPrice(item) * item.quantity, 0);
            this.totalPrice.innerHTML = createDiscountedCoinAmountHtml(total, discountedTotal);
            if (hasDiscountCard) {
                const doubleDiscountedTotal = this.getDiscountedTotal(discountedTotal);
                this.totalPrice.innerHTML = createDiscountedCoinAmountHtml(total, doubleDiscountedTotal);
                return;
            }
            return;
        }
        if (hasDiscountCard) {
            const discountedTotal = this.getDiscountedTotal(total);
            this.totalPrice.innerHTML = createDiscountedCoinAmountHtml(total, discountedTotal);
            return;
        }

        this.totalPrice.innerHTML = createCoinAmountHtml(total);
    }

    getUnitPrice(item) {
        if (this.hasVoucherDiscount(item)) {
            return this.getDiscountedUnitPrice(item);
        } else {
            return item.price;
        }
    }

    getDiscountedTotal(total) {
        const discountRate = 0.05;

        return total * (1 - discountRate);
    }

    hasVoucherDiscount(item) {
        return Boolean(item.appliedVoucher);
    }

    getVoucherDiscountAmount(item) {
        if (!item.appliedVoucher?.discount) return 0;

        const discount = item.appliedVoucher.discount;

        if (discount.type === DiscountType.PERCENT) {
            return item.price * (discount.value / 100);
        }

        if (discount.type === DiscountType.AMOUNT) {
            return Math.min(item.price, discount.value);
        }

        return 0;
    }

    getDiscountedUnitPrice(item) {
        return Math.max(0, item.price - this.getVoucherDiscountAmount(item));
    }

    createCartItemPriceHtml(item) {
        if (!this.hasVoucherDiscount(item)) {
            return createCoinAmountHtml(item.price);
        }

        return createDiscountedCoinAmountHtml(
            item.price,
            this.getDiscountedUnitPrice(item)
        );
    }
}
