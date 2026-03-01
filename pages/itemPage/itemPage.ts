import { Locator, Page } from "@playwright/test";
import {BasePage} from "../basePage";

export class ItemPage extends BasePage {
    protected pageName = "Страница объявления";

    readonly adTitle: Locator;
    readonly deleteButton: Locator;

    constructor(page: Page) {
        super(page);
        this.adTitle = page.locator("[data-marker=\"ad-title\"]");
        this.deleteButton = page.locator("[data-marker=\"ad-actions-delete-button\"]");
    }

    protected root(): Locator {
        return this.adTitle;
    }

    async deleteItem() {
        await this.deleteButton.click();
        const deleteModalConfirm = this.page.locator("[data-marker=\"delete-modal-confirm\"]");
        await deleteModalConfirm.click();
    }

}
