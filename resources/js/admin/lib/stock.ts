/** What was typed as a whole number: "5", "-5", "+5" or "−5"; null while it isn't one ("", "-", "1.5", "5 pcs"). */
export function wholeNumber(text: string): number | null {
    const clean = text.trim().replace(/^[−–]/, '-');

    return /^[+-]?\d+$/.test(clean) ? Number(clean) : null;
}

/** The stock an adjustment leaves; null while the number isn't complete. An empty box changes nothing yet. */
export function stockAfter(text: string, mode: string, now: number): number | null {
    if (mode !== 'set' && text.trim() === '') return now;
    const quantity = wholeNumber(text);

    return quantity === null ? null : mode === 'set' ? quantity : now + quantity;
}
