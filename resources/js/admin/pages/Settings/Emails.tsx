import { adminUrl, inertia, ui, t } from '../../lib/sunrice';
import { SettingsLayout } from '../../components/SettingsLayout';
import { StatusBadge } from '../../components/StatusBadge';
import type { MenuItem } from '../../lib/store';

interface EmailRow { key: string; label: string; audience: 'customer' | 'staff'; description: string; enabled: boolean; locked: boolean; edit_url: string; preview_url: string | null }

export default function Emails({ sections, emails }: { sections: MenuItem[]; emails: EmailRow[] }) {
    const { CollapsibleCard, CollapsibleCardGroup, Switch, Button } = ui;
    const { Link, router } = inertia;
    const groups: Array<[string, EmailRow[]]> = [[t('To customers'), emails.filter((e) => e.audience === 'customer')], [t('To staff'), emails.filter((e) => e.audience === 'staff')]];

    return (
        <SettingsLayout sections={sections} current="emails" title={t('Emails')} description={t('What the store sends, and to whom. Open an email to change its texts, recipients and attachments.')}>
            <CollapsibleCardGroup className="cm:gap-6">
            {groups.map(([title, rows]) => rows.length > 0 && (
                // Folds away, remembered per browser; folded, it says how many are sent.
                <CollapsibleCard key={title} title={title} storageKey={`commerce:settings:emails:${title}`} contentClassName="cm:p-0"
                    summary={t(':count of :total sent', { count: rows.filter((e) => e.locked || e.enabled).length, total: rows.length })}>
                        <ul className="cm:divide-y cm:divide-border">
                            {rows.map((e) => (
                                <li key={e.key} className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-x-3 cm:gap-y-2 cm:px-6 cm:py-3 cm:sm:flex-nowrap">
                                    <div className="cm:w-full cm:min-w-0 cm:sm:w-auto">
                                        <Link href={adminUrl(e.edit_url)} className="cm:font-medium cm:hover:underline">{e.label}</Link>
                                        {e.description && <p className="cm:text-xs cm:text-muted-foreground">{e.description}</p>}
                                    </div>
                                    <div className="cm:flex cm:w-full cm:shrink-0 cm:items-center cm:gap-2 cm:max-sm:-ml-3 cm:sm:w-auto">
                                        {e.preview_url && (
                                            <>
                                                <Button size="sm" variant="ghost" asChild><a href={e.preview_url} target="_blank" rel="noreferrer">{t('Preview')}</a></Button>
                                                <Button size="sm" variant="ghost" onClick={() => router.post(adminUrl(`commerce/settings/emails/${e.key}/test`), {}, { preserveScroll: true })}>{t('Send test')}</Button>
                                            </>
                                        )}
                                        {e.locked ? <StatusBadge>{t('Always sent')}</StatusBadge> : (
                                            <Switch checked={e.enabled} aria-label={t('Send :email', { email: e.label })}
                                                onCheckedChange={(on: boolean) => router.put(adminUrl(`commerce/settings/emails/${e.key}/enabled`), { enabled: on }, { preserveScroll: true })} />
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                </CollapsibleCard>
            ))}
            </CollapsibleCardGroup>
        </SettingsLayout>
    );
}
