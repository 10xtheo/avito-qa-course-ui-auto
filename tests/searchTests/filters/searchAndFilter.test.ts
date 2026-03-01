import { test } from "../../../fixtures/items.fixture";
import {MainPage} from "../../../pages/mainPage/mainPage";

test("Поиск и фильтрация в порядке возростания", async ({ page, createdItems }) => {
    //arrange
    const mainPage = new MainPage(page);
    const prefix = createdItems[0].title.slice(0, 7);

    //act
    await mainPage.openMainPage();
    await mainPage.fillSearchInput(prefix);
    await mainPage.clickSortButton();
    await mainPage.clickSortOptionCheapest();

    //assert
    await mainPage.assertFilteredSearchResultIsShownInChosenOrder();
});
