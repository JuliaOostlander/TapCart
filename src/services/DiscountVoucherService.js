export class DiscountVoucherService {
    constructor(productService) {
        this.productService = productService;
        this.pendingDiscountVoucher = null;
    }

    isVoucher(product) {
        return product?.specialEffect === "discountVoucher";
    }

    activate(voucherProduct) {
        this.pendingDiscountVoucher = voucherProduct;

        return {
            voucher: voucherProduct,
            targetProduct: this.getMatchingTargetProduct(voucherProduct)
        };
    }

    checkVoucherProductMatch(scannedProduct) {
        console.log('in consume for product, product: ', scannedProduct);
        if (!this.pendingDiscountVoucher) {
            console.log('no pending discount voucher');
            return {
                status: "none",
                voucher: null,
                targetProduct: null
            };
        }

        const voucher = this.pendingDiscountVoucher;
        const targetProduct = this.getMatchingTargetProduct(voucher);

        this.pendingDiscountVoucher = null;

        if (voucher.appliesToProductId !== scannedProduct.id) {
            return {
                status: "mismatch",
                voucher,
                targetProduct
            };
        }
        return {
            status: "matched",
            voucher,
            targetProduct
        };
    }

    hasPendingVoucher() {
        return Boolean(this.pendingDiscountVoucher);
    }

    resetPendingVoucher() {
        this.pendingDiscountVoucher = null;
    }

    getMatchingTargetProduct(voucherProduct) {
        if (!voucherProduct?.appliesToProductId) {
            return null;
        }

        return this.productService.findById(voucherProduct.appliesToProductId);
    }
}