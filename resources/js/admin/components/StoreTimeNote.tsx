import { t } from '../lib/sunrice';
import { otherStoreTime } from '../lib/dates';
import { useCommerceShared } from '../lib/store';

/** "Times are in Jakarta time (WIB).", once on a page with times, for a person whose own clock reads another zone. */
export function StoreTimeNote({ className = '' }: { className?: string }) {
    useCommerceShared();
    const zone = otherStoreTime();
    if (!zone) return null;

    return (
        <p className={`cm:text-sm cm:text-muted-foreground ${className}`} data-store-time>
            {zone.city ? t('Times are in :city time (:zone).', { city: zone.city, zone: zone.label }) : t('Times are in :zone.', { zone: zone.label })}
        </p>
    );
}
