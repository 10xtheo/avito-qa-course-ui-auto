import { Item } from "../helpers/types";
import { expect, type APIRequestContext } from "@playwright/test";
import { test as baseTest } from "../fixtures/auth.fixture";
import fs from "fs";
import path from "path";

type Fixtures = {
    createdItem: Item;
    createdItems: Item[];
};

const amountOfItemsToCreate = 5;

const PHOTO_PATH = path.resolve(__dirname, "../fixtures/assets/pic.png");
const photoBuffer = fs.readFileSync(PHOTO_PATH);

function buildMultipartBody(
    fields: Record<string, string>,
    files: { name: string; filename: string; type: string; buffer: Buffer }[],
    boundary: string
) {
    const parts: string[] = [];

    for (const [name, value] of Object.entries(fields)) {
        parts.push(`--${boundary}`);
        parts.push(`Content-Disposition: form-data; name="${name}"`);
        parts.push("");
        parts.push(value);
    }

    for (const file of files) {
        parts.push(`--${boundary}`);
        parts.push(`Content-Disposition: form-data; name="${file.name}"; filename="${file.filename}"`);
        parts.push(`Content-Type: ${file.type}`);
        parts.push("");
        parts.push(file.buffer.toString("binary"));
    }

    parts.push(`--${boundary}--`);
    parts.push("");

    return Buffer.from(parts.join("\r\n"), "binary");
}

async function createAd(api: APIRequestContext, token: string, title: string, description: string, price: string, buffer: Buffer): Promise<Item> {
    const boundary = `----WebKitFormBoundary${Math.random().toString(36).substring(2, 15)}`;
    const body = buildMultipartBody(
        { title, description, price },
        [{ name: "photos", filename: "pic.png", type: "image/png", buffer }],
        boundary
    );

    const response = await api.post("/api/v1/advertisement", {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": `multipart/form-data; boundary=${boundary}`,
        },
        data: body,
    });

    const responseBody = await response.json();

    console.log(`Created Ad "${responseBody.title}":`, response.status());
    expect(response.status(), `Failed to create ad "${title}"`).toBe(201);

    return response.json();
}

export const test = baseTest.extend<Fixtures>({
    createdItem: async ({ api, auth }, use) => {
        const title = `Test Ad ${Date.now()}`;
        const description = `Test Ad description ${Date.now()}`;
        const price = (Date.now() % 10000).toString();

        const item = await createAd(api, auth.token, title, description, price, photoBuffer);
        await use(item);
    },

    createdItems: async ({ api, auth }, use) => {
        const items: Item[] = [];
        
        for (let i = 0; i < amountOfItemsToCreate; i++) {
            const title = `Test Ad ${Date.now()}-${i}`;
            const description = `Test Ad description ${Date.now()}-${i}`;
            const price = ((Date.now() % 10000) + i).toString();

            const item = await createAd(api, auth.token, title, description, price, photoBuffer);
            items.push(item);
        }

        await use(items);

        for (const item of items) {
            const res = await api.delete(`/api/v1/advertisement/?id=${item.id}`, {
                headers: {
                    Authorization: `Bearer ${auth.token}`,
                },
            });

            console.log(`Deleted Ad ${item.title}:`, res.status(), await res.text());
            expect(res.status(), `Failed to delete item ${item.id}`).toBe(204);
        }
    },
});

export { expect };
