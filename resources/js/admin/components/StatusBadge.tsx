import * as Ui from '../shims/ui';

const variants: Record<string, string> = {
    ok: 'success', success: 'success',
    warning: 'warning',
    error: 'destructive', danger: 'destructive',
    outline: 'outline',
};

/**
 * The panel's Badge by tone: ok (success) for good, live or done; warning for
 * what staff should act on; error (danger) for what failed or is in the
 * trash; outline for a label that isn't a status; anything else (neutral,
 * info) for off, ended, or waiting for someone else.
 */
export function StatusBadge({ tone = 'neutral', children }: { tone?: string; children: React.ReactNode }) {
    const { Badge } = Ui as unknown as Record<string, React.ComponentType<{ variant: string; children: React.ReactNode }>>;

    return <Badge variant={variants[tone] ?? 'secondary'}>{children}</Badge>;
}
