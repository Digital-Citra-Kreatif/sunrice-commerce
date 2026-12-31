import { ui } from '../lib/sunrice';

/** Encode even an empty value (e.g. Other courier) as a non-empty SelectItem. */
export function Choice<T extends string>({ id, value, onChange, options }: {
    id?: string;
    value: T;
    onChange: (value: T) => void;
    options: Array<[T, string]>;
}) {
    const { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } = ui;

    return (
        <Select value={`:${value}`} onValueChange={(key: string) => onChange(key.slice(1) as T)}>
            <SelectTrigger id={id} className="cm:w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
                {options.map(([key, label]) => <SelectItem key={key} value={`:${key}`}>{label}</SelectItem>)}
            </SelectContent>
        </Select>
    );
}
