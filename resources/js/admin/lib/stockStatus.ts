import { t } from './sunrice';

/** A variant's stock status (in_stock, out_of_stock, backorder) in the panel's language. */
export function stockStatusLabel(status: string): string {
    return ({ in_stock: t('In stock'), out_of_stock: t('Out of stock'), backorder: t('On backorder') } as Record<string, string>)[status] ?? status.replace(/_/g, ' ');
}
