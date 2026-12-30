import { React, ui } from '../lib/sunrice';
import { formatMoney, moneyFormat, parseMoney } from '../lib/money';

/**
 * An amount in minor units, typed as the store writes it ("150.000");
 * shown formatted, without the symbol, when not focused. `symbol` shows the store's currency
 * ("Rp") inside the field, on the side the store writes it.
 */
export function MoneyInput({
    value,
    onChange,
    id,
    placeholder,
    allowNull = true,
    invalid,
    symbol = false,
    describedBy,
    label,
}: {
    value: number | null | undefined;
    onChange: (value: number | null) => void;
    id?: string;
    placeholder?: string;
    allowNull?: boolean;
    invalid?: boolean;
    symbol?: boolean;
    describedBy?: string;
    /** Its name for screen readers, where no visible label points at it (a table's cell). */
    label?: string;
}) {
    const { Input } = ui;
    const display = (v: number | null | undefined) => (v === null || v === undefined ? '' : formatMoney(v).replace(/^[^\d-]+|[^\d]+$/g, ''));
    const [text, setText] = React.useState(display(value));
    const [focused, setFocused] = React.useState(false);

    React.useEffect(() => {
        if (!focused) setText(display(value));
    }, [value, focused]); // eslint-disable-line react-hooks/exhaustive-deps

    const format = moneyFormat();
    const pad = { [format.position === 'left' ? 'paddingLeft' : 'paddingRight']: `calc(${format.symbol.length}ch + 1.25rem)` };
    const input = (
        <Input
            id={id}
            aria-label={label}
            inputMode="decimal"
            value={text}
            placeholder={placeholder}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={symbol ? 'cm:tabular-nums' : undefined}
            style={symbol ? pad : undefined}
            onFocus={() => setFocused(true)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setText(e.target.value);
                const parsed = e.target.value.trim() === '' ? (allowNull ? null : 0) : parseMoney(e.target.value);
                if (parsed !== null || e.target.value.trim() === '') onChange(parsed);
            }}
            onBlur={() => {
                setFocused(false);
                setText(display(value));
            }}
        />
    );

    if (!symbol) {
        return input;
    }

    return (
        <div className="cm:relative">
            <span aria-hidden="true" className={`cm:pointer-events-none cm:absolute cm:inset-y-0 cm:flex cm:items-center cm:text-sm cm:text-muted-foreground ${format.position === 'left' ? 'cm:left-3' : 'cm:right-3'}`}>{format.symbol}</span>
            {input}
        </div>
    );
}
