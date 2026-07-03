import {appSettings} from "../settings.js";

export class DiscountVoucherStatusBadgeView {
    constructor(elements, handlers = {}) {
        this.handlers = handlers;

        this.statusBadge = elements.discountVoucherStatusBadge;
        this.statusText = elements.discountVoucherStatusBadgeText;
        this.statusTitle = elements.discountVoucherStatusBadgeTitle;

        this.expiredVoucherFeedbackPopup = elements.expiredVoucherFeedbackPopup;
    }

    show(targetProduct) {
        console.log('showing discount voucher pill');
        const targetName = targetProduct?.name ?? "the matching product";
        console.log('targetName: ', targetName);

        this.statusText.textContent = `Scan ${targetName} next`;
        console.log('statusText.textContext: ', this.statusText.textContent);
        this.statusTitle.textContent = `${targetName} voucher active`;
        this.statusBadge.classList.remove("is-hidden");
        console.log('removed is-hidden');
    }

    hide() {
        this.statusBadge.classList.add("is-hidden");
    }

    showExpiredVoucherFeedbackPopup() {
        console.log('showing epxired voucher feedback popup');
        window.clearTimeout(this.timeoutId);

        if (!this.expiredVoucherFeedbackPopup.open) {
            this.expiredVoucherFeedbackPopup.showModal();
        }

        this.timeoutId = window.setTimeout(
            () => this.closeExpiredVoucherFeedbackPopup(),
            appSettings.animationDurationMs
        );
    }

    closeExpiredVoucherFeedbackPopup() {
        window.clearTimeout(this.timeoutId);

        if (this.expiredVoucherFeedbackPopup.open) {
            this.expiredVoucherFeedbackPopup.close();
        }

        this.handlers.onClose?.();
    }
}