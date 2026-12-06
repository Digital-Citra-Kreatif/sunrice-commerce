import { inertia, panelLocale } from './sunrice';
import { setMoneyFormat, type MoneyFormat } from './money';
import { setUnits } from './units';
import { setStoreTimeZone } from './dates';

/** The `commerce` shared prop (CommerceServiceProvider, Inertia::share). */
export interface CommerceShared {
    currency?: Partial<MoneyFormat>;
    units?: { weight?: string; dimension?: string };
    /** The store's time zone (commerce.timezone): date-time fields are typed and times shown in it. */
    timezone?: string;
    /** Its name for people: "WIB" for Asia/Jakarta. */
    timezone_label?: string;
}

/** Keep the money format and units in step with the page props. */
export function useCommerceShared(): CommerceShared {
    const { props } = inertia.usePage<{ commerce?: CommerceShared }>();
    const shared = props.commerce ?? {};
    setMoneyFormat(shared.currency);
    setUnits(shared.units);
    setStoreTimeZone(shared.timezone, shared.timezone_label, panelLocale());

    return shared;
}

export interface MenuItem {
    key: string;
    label: string;
    href: string;
}
