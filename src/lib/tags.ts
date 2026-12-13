/** "#Deep Work " -> "deep-work". Empty string means invalid. */
export const normalizeTag = (raw: string) =>
    raw 
        .trim()
        .toLowerCase()
        .replace(/^#+/, '')
        .replace(/[^a-z0-9\u00c0-\uffff]+/g,'-')
        .replace(/^-+|-+$/g, '');