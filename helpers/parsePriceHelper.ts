export async function parsePrice(text: string) : Promise<number> {
    const normalized = text.trim().toLowerCase();

    if (normalized === "бесплатно") {
        return 0;
    }

    const digits = normalized.replace(/[^\d]/g, "");

    if (!digits) {
        throw new Error(`Не удалось распарсить цену: "${text}"`);
    }

    return Number(digits);
};
