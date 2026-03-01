import { test } from "@playwright/test";
import {MainPage} from "../../pages/mainPage/mainPage";

test("Поиск по несуществующему имени объявления", async ({ page }) => {
    //arrange
    const mainPage = new MainPage(page);

    //act
    await mainPage.openMainPage();
    await mainPage.fillSearchInputWithNonExistingItemName();
    
    //assert
    await mainPage.assertNonExistingItemSearchResultStubIsShown();
});
