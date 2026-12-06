import { ui, t } from '../lib/sunrice';
import { useCommerceShared } from '../lib/store';
import type { FieldProps } from '../sunrice';
import { fromLocal, toLocal } from '../lib/dates';

type Range = { start: string | null; end: string | null };

/** commerce_datetime_range: {start, end}, typed in the store's time zone. */
export default function DateTimeRangeField({ value, onChange, id }: FieldProps<Range | null>) {
    const { Input, Label } = ui;
    const { timezone, timezone_label: zone } = useCommerceShared();
    const suffix = zone ? ` (${zone})` : '';
    const range: Range = { start: value?.start ?? null, end: value?.end ?? null };

    return (
        <div className="cm:grid cm:gap-1.5">
            <div className="cm:grid cm:gap-3 cm:sm:grid-cols-2">
                <div className="cm:grid cm:gap-1">
                    <Label htmlFor={`${id}-start`}>{t('Starts')}{suffix}</Label>
                    <Input id={`${id}-start`} type="datetime-local" value={toLocal(range.start, timezone)}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...range, start: fromLocal(e.target.value) })} />
                </div>
                <div className="cm:grid cm:gap-1">
                    <Label htmlFor={`${id}-end`}>{t('Ends')}{suffix}</Label>
                    <Input id={`${id}-end`} type="datetime-local" value={toLocal(range.end, timezone)}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...range, end: fromLocal(e.target.value) })} />
                </div>
            </div>
            {timezone && <p className="cm:text-xs cm:text-muted-foreground" data-store-timezone>{t('Store time: :zone, as the shop shows it.', { zone: zone && zone !== timezone ? `${zone} (${timezone.replace(/_/g, ' ')})` : timezone.replace(/_/g, ' ') })}</p>}
        </div>
    );
}
