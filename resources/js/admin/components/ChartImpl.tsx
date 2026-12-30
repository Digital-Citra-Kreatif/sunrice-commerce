import type { ChartProps } from './Chart';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// The panel's own colours (its accent and greys), so charts follow light, dark and the branding.
const palette = ['var(--primary)', 'var(--muted-foreground)', 'color-mix(in oklab, var(--primary) 55%, var(--card))', 'color-mix(in oklab, var(--muted-foreground) 50%, var(--card))'];

/** The recharts implementation behind Chart, loaded on first use. */
export default function ChartImpl({ data, xKey, series, kind = 'line', height = 260, format, formatAxis, formatX, interpolation = 'monotone', label }: ChartProps) {
    const axis = { stroke: 'var(--muted-foreground)', fontSize: 12, tickLine: false, axisLine: false } as const;
    const tooltip = (
        <Tooltip
            formatter={(value) => (format && typeof value === 'number' ? format(value) : String(value))}
            labelFormatter={(value) => (formatX ? formatX(String(value)) : String(value))}
            contentStyle={{ background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--popover-foreground)' }}
        />
    );
    const common = (
        <>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey={xKey} {...axis} tickFormatter={formatX} minTickGap={16} />
            <YAxis {...axis} width={72} tickFormatter={formatAxis ?? format} />
            {tooltip}
            {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        </>
    );

    return (
        <div role="img" aria-label={label} style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
                {kind === 'bar' ? (
                    <BarChart data={data}>
                        {common}
                        {series.map((s, i) => (
                            <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color ?? palette[i % palette.length]} radius={[4, 4, 0, 0]} maxBarSize={data.length === 1 ? 48 : undefined} isAnimationActive={false} />
                        ))}
                    </BarChart>
                ) : (
                    <LineChart data={data}>
                        {common}
                        {series.map((s, i) => (
                            <Line key={s.key} type={interpolation} dataKey={s.key} name={s.label} stroke={s.color ?? palette[i % palette.length]}
                                strokeWidth={2} strokeDasharray={s.dashed ? '4 4' : undefined} dot={false} isAnimationActive={false} />
                        ))}
                    </LineChart>
                )}
            </ResponsiveContainer>
        </div>
    );
}
