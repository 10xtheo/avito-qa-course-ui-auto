import { Locator, Page, expect } from "@playwright/test";
import {BasePage} from "../basePage";

export class MyAdsPage extends BasePage {
    protected pageName = "Мои объявления";

    readonly emptyStateTitle: Locator;
    readonly myAdsTitle: Locator;
    readonly myAdCard: Locator;

    constructor(page: Page) {
        super(page);
        this.myAdsTitle = page.locator( "[data-marker=\"my-ads-title\"]");
        this.emptyStateTitle = page.locator("[data-marker=\"empty-state-title\"]");
        this.myAdCard = page.locator("[data-marker=\"my-ad-card\"]");
    }

    protected root(): Locator {
        return this.myAdsTitle;
    }

    async openMainPage() {
        await this.page.goto("/");
        await this.waitForOpen();
    }

    async openItemPage(title: string) {
        const adCardToOpen = this.myAdCard.filter({has: this.page.locator("h3", { hasText: new RegExp(`^${title}$`) })});
        expect(adCardToOpen, "Искомое обхявление не отображается").toBeVisible();
        await adCardToOpen.click();
    }

    async assertEmptyStateTitleIsVisible() {
        await expect(
            this.emptyStateTitle,
            "Заголовок заглушки отсутствия объявлений не отображается")
            .toBeVisible();
    }

    async assertChosenItemIsDeletedFromMyAds(title: string) {
        const adCardToDelete = this.myAdCard.filter({has: this.page.locator("h3", { hasText: new RegExp(`^${title}$`) })});
        await expect(
            adCardToDelete,
            "Объявление отображается на странице Мои объявления после удаления")
            .not.toBeVisible();
    }
}
