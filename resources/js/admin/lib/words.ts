/** A label inside a sentence: "Bank transfer" → "bank transfer", while names in capitals keep theirs ("QRIS"). */
export function midSentence(label: string): string {
    return /^\p{Lu}(?!\p{Lu})/u.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label;
}
