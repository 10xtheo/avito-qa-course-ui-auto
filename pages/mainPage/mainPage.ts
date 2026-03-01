import { Locator, Page, expect } from "@playwright/test";
import {BasePage} from "../basePage";
import { nonExistingItemName } from "../../helpers/nonExistingItemNameHelper";
import { parsePrice } from "../../helpers/parsePriceHelper";

export class MainPage extends BasePage {
    protected pageName = "Главная страница";

    readonly header: Locator;
    readonly mobileMenuButton: Locator;
    readonly loginButtonDesktop: Locator;
    readonly loginButtonMobile: Locator;
    readonly myAdsBtn: Locator;
    readonly userMenuBtn: Locator;
    readonly loginModal: Locator;
    readonly searchInput: Locator;
    readonly nonExistingItemSearchResultStubButton: Locator;
    readonly sortButton: Locator;
    readonly sortOptionCheapest: Locator;
    readonly advertisementCards: Locator;
    readonly createNewAdvertisementButton: Locator;

    constructor(page: Page) {
        super(page);
        this.header = page.locator("header");
        this.mobileMenuButton = page.locator("[data-marker=\"mobile-menu-button\"]");
        this.loginButtonDesktop = page.locator("[data-marker=\"login-button-desktop\"]");
        this.loginButtonMobile = page.locator("[data-marker=\"login-button-mobile\"]");
        this.myAdsBtn = page.locator("[data-marker=\"my-ads-link\"]");
        this.userMenuBtn = page.locator("[data-marker=\"user-menu-button\"]");
        this.loginModal = page.locator("[data-marker=\"login-modal-content\"]");

        this.searchInput = page.locator("[data-marker=\"search-input\"]");
        // Внутри заглушки нет data-marker атрибутов, атрибутов доступности/семантики, устойчивых атрибутов name/type/уникальный id.  Заглушка обязательно содержит в себе кнопку "Создать объявление", более таких кнопок с таким текстом на странице нет. 
        // Заглушка ещё содержит картинку (может меняться) с атрибутами (которые тоже могут меняться), h3 и p (эти теги могут теоретически могут совпасть по тексту с заглушкой). В качестве локатора выбран текст кнопки, как наиболее стабильный из возможных вариантов.
        this.nonExistingItemSearchResultStubButton = page.locator("button", { hasText: "Создать объявление" });

        this.sortButton = page.locator("[data-marker=\"sort-button\"]");

        this.sortOptionCheapest = page.locator("[data-marker=\"sort-option-cheapest\"]");

        this.advertisementCards = page.locator("[data-marker=\"advertisement-card\"]");

        this.createNewAdvertisementButton = page.locator("[data-marker=\"create-ad-button-desktop\"]");
    }

    protected root(): Locator {
        return this.header;
    }

    async openMainPage() {
        await this.page.goto("/");
        await this.waitForOpen();
    }

    async openMyAdsPage() {
        await this.myAdsBtn.click();
    }

    async openAdvertisementCreationPage() {
        await this.createNewAdvertisementButton.click();
    }

    async openLoginDesktop() {
        await this.loginButtonDesktop.click();
    }
    async openLoginMobile() {
        await this.loginButtonMobile.click();
    }

    async fillSearchInput(str: string) {
        await this.searchInput.fill(str);
    }

    async clickSortButton() {
        expect(this.sortButton, 
            "Кнопка сортировки не отображается")
            .toBeVisible();
        await this.sortButton.click();
    }

    async clickSortOptionCheapest() {
        await this.sortOptionCheapest.click();
    }

    async fillSearchInputWithNonExistingItemName() {
        const itemName = await nonExistingItemName();
        await this.fillSearchInput(itemName);
    }

    async assertUserIsLoggedIn() {
        await expect(
            this.userMenuBtn,
            "Пользователь не авторизован")
            .toBeVisible();
    }

    async assertNonExistingItemSearchResultStubIsShown() {
        await expect(
            this.nonExistingItemSearchResultStubButton,
            "Заглушка отсутствия объявлений не отображается")
            .toBeVisible();
    }

    async assertSearchResultsMatchSearchInput() {
        const searchInputValue = await this.searchInput.inputValue();
        const searchResult = this.advertisementCards;

        const count = await searchResult.count();

        for (let i = 0; i < count; i++) {
            const title = searchResult.nth(i).locator("[data-marker=\"ad-card-title\"]");
            await expect(
                title, 
                "Текст объявления не соответствует поисковому запросу")
                .toContainText(searchInputValue!, { ignoreCase: true });
        }
    }

    async assertFilteredSearchResultIsShownInAscendingOrder() {
        const searchResult = this.advertisementCards;

        const count = await searchResult.count();

        for (let i = 0; i < count - 1; i++) {
            const price = searchResult.nth(i).locator("[data-marker=\"ad-card-price\"]");
            const nextPrice = searchResult.nth(i + 1).locator("[data-marker=\"ad-card-price\"]");

            const parsedPrice = await parsePrice((await price.textContent())!);
            const parsedNextPrice = await parsePrice((await nextPrice.textContent())!);
            
            expect(
                parsedPrice,
                "Цена объявления не соответствует порядку сортировки")
                .toBeLessThanOrEqual(parsedNextPrice);
        }
    }

    async assertFilteredSearchResultIsShownInChosenOrder() {
        await this.assertSearchResultsMatchSearchInput();
        await this.assertFilteredSearchResultIsShownInAscendingOrder();
    }

    async assertChosenItemIsDeletedFromMainPage(title: string) {
        await this.fillSearchInput(title);
        const adCardToDelete = this.advertisementCards.filter({has: this.page.locator("h3", { hasText: new RegExp(`^${title}$`) })});
        await expect(
            adCardToDelete,
            "Объявление отображается при поиске на Главной странице после удаления")
            .not.toBeVisible();
    }

}
