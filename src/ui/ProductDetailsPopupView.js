import {createCoinAmountHtml} from "../utils/formatters.js";

export class ProductDetailsPopupView {
    constructor(elements, handlers = {}) {
        this.handlers = handlers;

        this.closeButton = elements.closePopup;

        this.popup = elements.popup;

        this.category = elements.popupCategory;
        this.description = elements.popupDescription;
        this.image = elements.popupImage;
        this.name = elements.popupName;
        this.price = elements.popupPrice;

        this.nutriScoreItem = elements.popupNutriScoreItem;
        this.nutriScore = elements.popupNutriScore;
        this.nutriScoreImage = elements.popupNutriScoreImage;
        this.origin = elements.popupOrigin;
        this.allergens = elements.popupAllergens;
        this.tags = elements.popupTags;
        this.nutrition = elements.popupNutrition;
    }

    bindEvents() {
        this.closeButton.addEventListener("click", () => this.close());

        this.popup.addEventListener("click", event => {
            if (event.target === this.popup) this.close();
        });
    }

    open(product) {
        if (!product) return;

        this.render(product);

        this.popup.showModal();
    }

    render(product) {
        this.image.src = product.image;
        this.image.alt = product.name;

        this.category.textContent = product.category;
        this.name.textContent = product.name;
        this.description.textContent = product.description;

        this.price.innerHTML = createCoinAmountHtml(product.price);
        this.origin.textContent = product.countryOfOrigin ?? "Unknown";

        this.renderNutriScore(product);
        this.allergens.innerHTML = this.createAllergensHtml(product.allergens);
        this.tags.innerHTML = this.createTagsHtml(product.tags);

        this.renderNutrition(product);
    }

    renderNutriScore(product) {
        if (!product.nutriScore || product.nutriScore === "N/A") {
            this.nutriScoreItem.style.display = "none";
            this.nutriScoreImage.removeAttribute("src");
            this.nutriScoreImage.alt = "";
            return;
        }

        this.nutriScoreItem.style.display = "";
        this.nutriScoreImage.src = this.getNutriScoreImageSrc(product.nutriScore);
        this.nutriScoreImage.alt = `Nutri-Score ${product.nutriScore}`;
    }

    getNutriScoreImageSrc(nutriScore) {
        return `./assets/images/nutri-score-${nutriScore.toLowerCase()}.png`;
    }

    createAllergensHtml(allergens = []) {
        if (allergens.length === 0) {
            return `
                <span class="product-chip product-chip-safe">
                    <i class="cil-check-circle" aria-hidden="true"></i>
                    No listed allergens
                </span>
            `;
        }

        return allergens
            .map(allergen => `
                <span class="product-chip product-chip-warning">
                    <i class="cil-warning" aria-hidden="true"></i>
                    ${allergen}
                </span>
            `)
            .join("");
    }

    createTagsHtml(tags = []) {
        return tags
            .map(tag => this.getTagConfig(tag))
            .filter(Boolean)
            .map(tag => `
            <span
                class="product-feature-icon"
                title="${tag.label}"
                aria-label="${tag.label}"
            >
                <iconify-icon
                    icon="${tag.icon}"
                    aria-hidden="true"
                ></iconify-icon>
            </span>
        `)
            .join("");
    }

    getTagConfig(tag) {
        const tagMap = {
            vegan: {
                label: "Vegan",
                icon: "tabler:leaf"
            },

            vegetarian: {
                label: "Vegetarian",
                icon: "hugeicons:vegetarian-food"
            },

            "high-fiber": {
                label: "High fiber",
                icon: "game-icons:wheat"
            },

            fish: {
                label: "Contains fish",
                icon: "tabler:fish"
            },

            pork: {
                label: "Contains pork",
                icon: "tabler:pig"
            },

            "pork-free": {
                label: "Pork-free",
                icon: "tabler:pig-off"
            },

            "gluten-free": {
                label: "Gluten-free",
                icon: "healthicons:gluten-free"
            },

            "lactose-free": {
                label: "Lactose-free",
                icon: "tabler:milk-off"
            },

            "non-food": {
                label: "Non-food product",
                icon: "material-symbols:no-food"
            },

            "sugar-free": {
                label: "Sugar-free product",
                icon: "healthicons:sugar-free"
            }
        };

        return tagMap[tag] ?? null;
    }

    renderNutrition(product) {
        const nutrition = product.nutrition;

        this.nutrition.innerHTML = `
            ${this.createNutritionRow("Energy", `${nutrition.energyKcal} kcal`)}
            ${this.createNutritionRow("Fat", `${nutrition.fat} g`)}
            ${this.createNutritionRow("Saturated fat", `${nutrition.saturatedFat} g`)}
            ${this.createNutritionRow("Carbohydrates", `${nutrition.carbohydrates} g`)}
            ${this.createNutritionRow("Sugars", `${nutrition.sugars} g`)}
            ${this.createNutritionRow("Protein", `${nutrition.protein} g`)}
            ${this.createNutritionRow("Salt", `${nutrition.salt} g`)}
        `;
    }

    hasNutrition(product) {
        return product.nutriScore && product.nutriScore !== "N/A" && product.nutrition;
    }

    createNutritionRow(label, value) {
        return `
            <div class="nutrition-row">
                <dt>${label}</dt>
                <dd>${value}</dd>
            </div>
        `;
    }

    isOpen() {
        return this.popup.open;
    }

    close() {
        this.popup.close();

        this.handlers.onClose?.();
    }
}
