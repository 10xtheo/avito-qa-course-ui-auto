import { test } from "../../fixtures/items.fixture";
import {MyAdsPage} from "../../pages/myAdsPage/myAdsPage";
import {MainPage} from "../../pages/mainPage/mainPage";
import {ItemPage} from "../../pages/itemPage/itemPage";

test("Удаление объявления", async ({ authedPage, createdItem }) => {
    //arrange
    const mainPage = new MainPage(authedPage);
    const myAdsPage = new MyAdsPage(authedPage);
    const itemPage = new ItemPage(authedPage);

    //act
    await mainPage.openMainPage();
    await mainPage.openMyAdsPage();
    await myAdsPage.openItemPage(createdItem.title);
    await itemPage.deleteItem();
    
    //assert
    await myAdsPage.assertChosenItemIsDeletedFromMyAds(createdItem.title);
    await mainPage.openMainPage();
    await mainPage.assertChosenItemIsDeletedFromMainPage(createdItem.title);
});
