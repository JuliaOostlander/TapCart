import {appSettings} from "../settings.js";
import {specialEffect} from "../utils/constants.js";

export class DiscountCelebrationView {
    constructor(elements, handlers = {}) {
        this.handlers = handlers;

        this.popup = elements.discountCelebrationPopup;
        this.popupTitle = elements.discountCelebrationTitle;
        this.popupMessage = elements.discountCelebrationMessage;

        this.timeoutId = null;
    }

    bindEvents() {
        this.popup.addEventListener("close", () => {
            this.clearAutoHideTimer();
            this.handlers.onClose?.();
        });
    }

    show({targetProduct, discountCardOrVoucher} = {}) {
        this.clearAutoHideTimer();
        this.updateContent(targetProduct, discountCardOrVoucher);

        if (!this.popup.open) {
            this.popup.showModal();
        }

        this.restartAnimation();

        this.timeoutId = window.setTimeout(() => {
            this.hide();
        }, appSettings.easterEggCelebrationDurationMs);
    }

    updateContent(targetProduct, discountCardOrVoucher) {
        const productName = targetProduct?.name ?? "the product";

        if (discountCardOrVoucher === specialEffect.DISCOUNT_CARD) {
            this.popupTitle.textContent = `Discount added!`;
            this.popupMessage.textContent = `Your DiscountCard was added to your cart`;
        } else if (discountCardOrVoucher === specialEffect.DISCOUNT_VOUCHER) {
            this.popupTitle.textContent = `Discount applied to ${productName}!`;
            this.popupMessage.textContent = `Your voucher was used for ${productName}`;
        } else {
            console.error('Item should be either \'discountCard\' or \'discountVoucher\'');
            this.popupMessage.textContent = `Discount added`;
        }
    }

    hide() {
        this.clearAutoHideTimer();

        if (this.popup.open) {
            this.popup.close();
        }
    }

    restartAnimation() {
        this.popup.classList.remove("is-animating");

        void this.popup.offsetWidth;

        this.popup.classList.add("is-animating");
    }

    clearAutoHideTimer() {
        window.clearTimeout(this.timeoutId);
        this.timeoutId = null;
    }
}
