import { React, adminUrl, fetchJson, inertia, toast, ui, useBreadcrumbs, t } from '../../lib/sunrice';
import { InputError } from '../../components/InputError';
import { FieldRenderer } from '../../components/FieldRenderer';
import { StoreTimeNote } from '../../components/StoreTimeNote';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useCommerceShared } from '../../lib/store';
import { useFollowing } from '../../lib/following';
import { audienceComplete, defaultValue, groupRules, insertTag, statusLabel, unknownTags, type AudienceValue, type RuleDef } from '../../lib/marketing';
import TargetsField from '../../fields/TargetsField';
import { formatDateTime, fromLocal } from '../../lib/dates';
import { formatNumber } from '../../lib/numbers';
import { MissedNotice } from '../../components/MissedNotice';
import { useConfirm } from '../../components/ConfirmDialog';
import { useVersion } from '../../components/VersionConflict';
import { SmartTagsPanel, useFitsViewport, type SmartTagResult } from '../../components/SmartTagsPanel';
import { RemoveButton } from '../../components/RemoveButton';

type Content = Record<string, { subject: string; preheader: string; body: string; button_label: string; button_url: string }>;
type QuietHours = { enabled: boolean; start: string; end: string; timezone: string };
type FrequencyCap = { emails: number | string; days: number | string };

interface TriggerDef {
    key: string;
    label: string;
    description: string;
    delay: { unit: 'hours' | 'days' | 'percent'; label: string; default: number };
    content: Content;
}

interface Template {
    key: string;
    label: string;
    description: string;
    audience: AudienceValue;
    content: Content;
}

interface Props {
    campaign: {
        id: number | null; version: string | null; type: 'campaign' | 'automation'; name: string; status: string; trigger: string | null; delay: number | null;
        voucher_code: string; audience: AudienceValue; content: Content; scheduled_at: string | null; sent_count: number;
        missed_at?: string | null; grace_minutes?: number | null;
        quiet_hours?: QuietHours; frequency_cap?: FrequencyCap;
    };
    locales: Array<{ code: string; name: string }>;
    mainLocale: string;
    rules: Record<string, RuleDef>;
    tags: Record<string, string>;
    triggers: TriggerDef[];
    templates: Template[];
    reachable: number;
    bodyFields: Array<Record<string, unknown>>;
    currency: string;
    timezones?: string[];
}

type TextPart = 'subject' | 'preheader' | 'button_label' | 'button_url';

/** The side column's gap to the top of the window while it sticks (below the panel's top bar). */
const SIDE_TOP = 80;

const statusTone: Record<string, string> = { active: 'ok', paused: 'warning', scheduled: 'info', draft: 'neutral', missed: 'warning' };

/** Commerce/Marketing/Editor: a campaign or automation, its audience, its email in each language, a preview. */
export default function Editor({ campaign, locales, mainLocale, rules, tags, triggers, templates, reachable, bodyFields, currency, timezones = [] }: Props) {
    const { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Label, Switch, Tabs, TabsList, TabsTrigger, TabsContent,
        Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } = ui;
    const { router } = inertia;
    const automation = campaign.type === 'automation';
    const listPath = automation ? 'commerce/marketing/automations' : 'commerce/marketing/campaigns';
    const { timezone_label: storeZone } = useCommerceShared();
    useBreadcrumbs([
        { label: t('Shop'), href: adminUrl('commerce') },
        { label: t('Marketing'), href: adminUrl('commerce/marketing') },
        { label: automation ? t('Automations') : t('Campaigns'), href: adminUrl(listPath) },
        { label: campaign.id ? campaign.name : t('New') },
    ]);

    const useUnsavedChanges = (ui as unknown as { useUnsavedChanges: (dirty: boolean, save?: () => void) => void }).useUnsavedChanges;
    const values = {
        name: campaign.name,
        trigger: campaign.trigger ?? '',
        delay: campaign.delay ?? '',
        voucher_code: campaign.voucher_code,
        audience: campaign.audience,
        content: campaign.content,
        quiet_hours: campaign.quiet_hours ?? { enabled: true, start: '21:00', end: '08:00', timezone: timezones[0] ?? t('UTC') },
        frequency_cap: campaign.frequency_cap ?? { emails: 3, days: 7 },
    };
    const form = inertia.useForm(values);
    const edit = useVersion(form, values, campaign.version, (props) => props.campaign?.version);
    const { data, setData, errors, processing, isDirty } = form;
    const [locale, setLocale] = React.useState(mainLocale);
    const [count, setCount] = React.useState<{ count: number; sample: Array<{ name: string | null; email: string }> } | null>(null);
    const [counting, setCounting] = React.useState(false);
    const [preview, setPreview] = React.useState<{ subject: string; html: string; to: string } | null>(null);
    const [previewing, setPreviewing] = React.useState(false);
    const [previewOpen, setPreviewOpen] = React.useState(false);
    const [sendOpen, setSendOpen] = React.useState(false);
    const [sendAt, setSendAt] = React.useState('');
    const [confirm, confirmDialog] = useConfirm();
    const lastText = React.useRef<{ part: TextPart; el: HTMLInputElement } | null>(null);
    const trigger = triggers.find((t) => t.key === data.trigger);
    const canSend = campaign.id !== null && !isDirty;

    // The live count, once every rule has its value.
    const beforeCount = useFollowing(JSON.stringify(data.audience), processing, 400, async () => {
        if (!audienceComplete(data.audience, rules)) return;
        setCounting(true);
        await fetchJson<{ count: number; sample: Array<{ name: string | null; email: string }> }>(adminUrl('commerce/marketing/audience'), {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audience: data.audience }),
        }).then(setCount).catch(() => setCount(null)).finally(() => setCounting(false));
    });

    const setAudience = (audience: AudienceValue) => setData('audience', audience);
    const setRule = (i: number, patch: { rule?: string; value?: unknown }) => setAudience({
        ...data.audience,
        rules: data.audience.rules.map((r, j) => (j === i ? (patch.rule !== undefined ? { rule: patch.rule, value: defaultValue(rules[patch.rule]) } : { ...r, ...patch }) : r)),
    });
    const setPart = (part: keyof Content[string], value: string) => setData('content', { ...data.content, [locale]: { ...data.content[locale], [part]: value } });

    const insertSmartTag = (tag: string): Promise<SmartTagResult> => {
        const target = lastText.current;
        if (target && document.body.contains(target.el)) {
            const { text, cursor } = insertTag(target.el.value, tag, target.el.selectionStart, target.el.selectionEnd);
            setPart(target.part, text);
            requestAnimationFrame(() => { target.el.focus(); target.el.setSelectionRange(cursor, cursor); });

            return Promise.resolve('inserted');
        }
        const failed = (): SmartTagResult => { toast.error(t('Type :tag into the text.', { tag: `{${tag}}` })); return 'failed'; };
        if (!navigator.clipboard) return Promise.resolve(failed());

        return navigator.clipboard.writeText(`{${tag}}`).then((): SmartTagResult => 'copied', failed);
    };
    const side = React.useRef<HTMLDivElement>(null);
    const sideSticks = useFitsViewport(side, SIDE_TOP);

    // Set at once (processing follows only when the request starts), so two quick saves make one campaign.
    const sending = React.useRef(false);
    const save = () => {
        if (sending.current) return;
        sending.current = true;
        form.transform((sent: typeof values) => ({ ...sent, version: edit.version() }));
        const options = { preserveScroll: true, onSuccess: edit.saved, onError: (failed: Record<string, string>) => {
            edit.refused(failed);
            if (!failed.version) toast.error(t('Check the highlighted fields.'));
        }, onFinish: () => { sending.current = false; } };
        beforeCount(() => campaign.id
            ? form.put(adminUrl(`commerce/marketing/${campaign.id}`), options)
            : form.post(adminUrl(automation ? 'commerce/marketing/automations' : 'commerce/marketing/campaigns'), options));
    };
    useUnsavedChanges(isDirty, save);

    const draftPayload = () => ({ content: data.content, audience: data.audience, voucher_code: data.voucher_code, locale, trigger: automation ? data.trigger : undefined });
    const loadPreview = () => {
        setPreviewing(true);
        fetchJson<{ subject: string; html: string; to: string }>(adminUrl('commerce/marketing/preview'), {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draftPayload()),
        }).then(setPreview).catch(() => toast.error(t('The preview couldn\'t be made.'))).finally(() => setPreviewing(false));
    };
    const sendTest = () => router.post(adminUrl('commerce/marketing/test'), draftPayload(), { preserveScroll: true });

    const applyTemplate = async (key: string) => {
        const template = templates.find((t) => t.key === key);
        if (!template) return;
        if (isDirty && !await confirm({ title: t('Replace the audience and texts with this template?'), description: t('What you wrote here is replaced.'), confirmLabel: t('Replace') })) return;
        setData({ ...data, audience: template.audience, content: { ...data.content, ...template.content }, name: data.name || template.label });
    };

    const changeTrigger = async (key: string) => {
        const next = triggers.find((t) => t.key === key);
        if (!next) return;
        // The trigger changes either way; the answer only decides the texts.
        const keepTexts = isDirty && !await confirm({ title: t('Start from the ":name" texts?', { name: next.label }), description: t('Your texts are replaced with its texts.'), confirmLabel: t('Use its texts'), cancelLabel: t('Keep my texts') });
        setData({ ...data, trigger: key, delay: next.delay.default, content: keepTexts ? data.content : { ...data.content, ...next.content } });
    };

    const content = data.content[locale] ?? { subject: '', preheader: '', body: '', button_label: '', button_url: '' };
    const allText = Object.values(data.content).map((c) => `${c.subject} ${c.preheader} ${c.body} ${c.button_label} ${c.button_url}`).join(' ');
    const typos = unknownTags(allText, Object.keys(tags));
    const err = (key: string) => errors[key];
    const textInput = (part: TextPart, label: string, placeholder?: string, hint?: string) => {
        const key = `content.${locale}.${part}`;

        return (
            <div className="cm:grid cm:gap-1.5">
                <Label htmlFor={key}>{label}</Label>
                <Input id={key} value={content[part]} placeholder={placeholder} aria-invalid={err(key) ? true : undefined}
                    onFocus={(e: React.FocusEvent<HTMLInputElement>) => { lastText.current = { part, el: e.target }; }}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPart(part, e.target.value)} />
                {hint && <p className="cm:text-xs cm:text-muted-foreground">{hint}</p>}
                <InputError message={err(key)} />
            </div>
        );
    };

    return (
        <div className="cm:flex cm:min-w-0 cm:flex-col cm:gap-6 cm:max-w-5xl">
            <PageHeader
                title={campaign.id ? campaign.name : automation ? t('New automation') : t('New campaign')}
                description={automation
                    ? t('Sent by itself to each customer the trigger finds, while it is on.')
                    : t('Sent once, to the customers who match the audience and accept marketing.')}
                actions={<>
                    {campaign.id && <StatusBadge tone={statusTone[campaign.status] ?? 'neutral'}>{statusLabel(campaign.status)}</StatusBadge>}
                    {campaign.id && automation && (
                        <label className="cm:flex cm:items-center cm:gap-2 cm:text-sm">
                            <Switch checked={campaign.status === 'active'} disabled={isDirty} aria-label={t('Automation on')}
                                onCheckedChange={(on: boolean) => router.post(adminUrl(`commerce/marketing/${campaign.id}/status`), { active: on }, { preserveScroll: true })} />
                            {campaign.status === 'active' ? t('Switched on') : t('Switched off')}
                        </label>
                    )}
                    {campaign.id && campaign.sent_count > 0 && <Button variant="outline" asChild><inertia.Link href={adminUrl(`commerce/marketing/${campaign.id}`)}>{t('Results')}</inertia.Link></Button>}
                    <Button variant="outline" onClick={sendTest}>{t('Send me a test')}</Button>
                    <Button onClick={save} disabled={processing}>{processing ? t('Saving…') : t('Save')}</Button>
                    {!automation && (
                        <Button variant="default" disabled={!canSend} title={canSend ? undefined : t('Save first')} onClick={() => setSendOpen(true)}>{t('Send…')}</Button>
                    )}
                </>}
            >
                {['scheduled', 'missed'].includes(campaign.status) && <StoreTimeNote className="cm:mt-1.5" />}
            </PageHeader>

            {edit.notice(save)}
            {campaign.status === 'scheduled' && campaign.scheduled_at && (
                <div role="status" className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-2 cm:rounded-md cm:border cm:border-sky-500/30 cm:bg-sky-500/5 cm:px-4 cm:py-3 cm:text-sm">
                    <span>{t('Scheduled for :date. Changes you save go out with it.', { date: formatDateTime(campaign.scheduled_at) })}</span>
                    <Button size="sm" variant="outline" onClick={() => router.post(adminUrl(`commerce/marketing/${campaign.id}/unschedule`), {}, { preserveScroll: true })}>{t('Back to draft')}</Button>
                </div>
            )}
            {campaign.status === 'missed' && (
                <MissedNotice id={campaign.id} name={campaign.name} due={campaign.scheduled_at} graceMinutes={campaign.grace_minutes ?? null} disabled={isDirty}
                    onReschedule={() => { setSendAt(''); setSendOpen(true); }} />
            )}
            {errors.campaign && <div role="alert" className="cm:rounded-md cm:border cm:border-destructive/40 cm:bg-destructive/5 cm:px-4 cm:py-3 cm:text-sm cm:text-destructive">{errors.campaign}</div>}

            <div className="cm:grid cm:gap-6 cm:lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="cm:grid cm:content-start cm:gap-6">
                    {templates.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('Start from')}</CardTitle>
                                <CardDescription>{t('A template fills in the audience and the texts. You can change everything.')}</CardDescription>
                            </CardHeader>
                            <CardContent className="cm:grid cm:gap-2 cm:sm:grid-cols-2">
                                {templates.map((t) => (
                                    <button key={t.key} type="button" onClick={() => applyTemplate(t.key)}
                                        className="cm:rounded-md cm:border cm:p-3 cm:text-left cm:transition-colors cm:hover:bg-muted">
                                        <span className="cm:block cm:text-sm cm:font-medium">{t.label}</span>
                                        <span className="cm:block cm:text-xs cm:text-muted-foreground">{t.description}</span>
                                    </button>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader><CardTitle>{t('Details')}</CardTitle></CardHeader>
                        <CardContent className="cm:grid cm:gap-4">
                            <div className="cm:grid cm:gap-1.5">
                                <Label htmlFor="name">{t('Name')}</Label>
                                <Input id="name" value={data.name} placeholder={automation ? t('Abandoned cart reminder') : t('May newsletter')}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('name', e.target.value)} />
                                <p className="cm:text-xs cm:text-muted-foreground">{t('Only staff see it.')}</p>
                                <InputError message={err('name')} />
                            </div>
                            {automation && (
                                <div className="cm:grid cm:gap-4 cm:sm:grid-cols-2">
                                    <div className="cm:grid cm:gap-1.5">
                                        <Label htmlFor="trigger">{t('When')}</Label>
                                        <Select value={data.trigger} onValueChange={changeTrigger}>
                                            <SelectTrigger id="trigger"><SelectValue placeholder={t('Choose a trigger')} /></SelectTrigger>
                                            <SelectContent>{triggers.map((t) => <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>)}</SelectContent>
                                        </Select>
                                        {trigger && <p className="cm:text-xs cm:text-muted-foreground">{trigger.description}</p>}
                                        <InputError message={err('trigger')} />
                                    </div>
                                    <div className="cm:grid cm:gap-1.5">
                                        <Label htmlFor="delay">{trigger?.delay.label ?? t('Delay')}</Label>
                                        <Input id="delay" type="number" min={0} max={trigger?.delay.unit === 'percent' ? 90 : undefined} value={data.delay} className="cm:max-w-32"
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('delay', e.target.value)} />
                                        <InputError message={err('delay')} />
                                    </div>
                                </div>
                            )}
                            <div className="cm:grid cm:gap-1.5">
                                <Label htmlFor="voucher_code">{t('Voucher code (optional)')}</Label>
                                <Input id="voucher_code" value={data.voucher_code} className="cm:max-w-60" placeholder="WELCOME10"
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('voucher_code', e.target.value)} />
                                <p className="cm:text-xs cm:text-muted-foreground">{t('Shown where the text has :tag. Create the voucher in Shop → Vouchers.', { tag: '{voucher_code}' })}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {automation && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('Sending rules')}</CardTitle>
                                <CardDescription>{t('Good manners for emails that go out by themselves. Each email also stops by itself once it no longer fits (the cart was ordered, they ordered again, the sale ended).')}</CardDescription>
                            </CardHeader>
                            <CardContent className="cm:grid cm:gap-4">
                                <div className="cm:grid cm:gap-2">
                                    <label className="cm:flex cm:items-center cm:gap-2 cm:text-sm">
                                        <Switch checked={data.quiet_hours.enabled} aria-label={t('Quiet hours')}
                                            onCheckedChange={(on: boolean) => setData('quiet_hours', { ...data.quiet_hours, enabled: on })} />
                                        {t('Don\'t send at night')}
                                    </label>
                                    {data.quiet_hours.enabled && (
                                        <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm">
                                            <span>{t('No emails from')}</span>
                                            <Input type="time" aria-label={t('Quiet from')} className="cm:w-36" value={data.quiet_hours.start}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('quiet_hours', { ...data.quiet_hours, start: e.target.value })} />
                                            <span>{t('to')}</span>
                                            <Input type="time" aria-label={t('Quiet until')} className="cm:w-36" value={data.quiet_hours.end}
                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('quiet_hours', { ...data.quiet_hours, end: e.target.value })} />
                                            <Select value={data.quiet_hours.timezone} onValueChange={(v: string) => setData('quiet_hours', { ...data.quiet_hours, timezone: v })}>
                                                <SelectTrigger className="cm:w-48" aria-label={t('Timezone')}><SelectValue /></SelectTrigger>
                                                <SelectContent>{Array.from(new Set([data.quiet_hours.timezone, ...timezones])).map((z) => <SelectItem key={z} value={z}>{z.replace('_', ' ')}</SelectItem>)}</SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                    <p className="cm:text-xs cm:text-muted-foreground">{t('Emails due at night wait until the morning.')}</p>
                                    <InputError message={err('quiet_hours.start') ?? err('quiet_hours.end') ?? err('quiet_hours.timezone')} />
                                </div>
                                <div className="cm:grid cm:gap-2">
                                    <Label>{t('Frequency cap')}</Label>
                                    <div className="cm:flex cm:flex-wrap cm:items-center cm:gap-2 cm:text-sm">
                                        <span>{t('Skip customers who got')}</span>
                                        <Input type="number" min={0} aria-label={t('Emails')} className="cm:w-20" value={data.frequency_cap.emails}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('frequency_cap', { ...data.frequency_cap, emails: e.target.value })} />
                                        <span>{t('marketing emails in the last')}</span>
                                        <Input type="number" min={0} aria-label={t('Days')} className="cm:w-20" value={data.frequency_cap.days}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setData('frequency_cap', { ...data.frequency_cap, days: e.target.value })} />
                                        <span>{t('days')}</span>
                                    </div>
                                    <p className="cm:text-xs cm:text-muted-foreground">{t('Counts every campaign and automation. 0 turns it off.')}</p>
                                    <InputError message={err('frequency_cap.emails') ?? err('frequency_cap.days')} />
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Audience')}</CardTitle>
                            <CardDescription>
                                {automation
                                    ? t('Optional: only customers who also match these rules get it.')
                                    : t('Customers who accept marketing (:count), narrowed by these rules.', { count: formatNumber(reachable) })}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="cm:grid cm:gap-3">
                            {data.audience.rules.length > 1 && (
                                <div className="cm:flex cm:items-center cm:gap-2 cm:text-sm">
                                    {t('Match')}
                                    <Select value={data.audience.match} onValueChange={(v: 'all' | 'any') => setAudience({ ...data.audience, match: v })}>
                                        <SelectTrigger className="cm:w-28" aria-label={t('Match')}><SelectValue /></SelectTrigger>
                                        <SelectContent><SelectItem value="all">{t('all rules')}</SelectItem><SelectItem value="any">{t('any rule')}</SelectItem></SelectContent>
                                    </Select>
                                </div>
                            )}
                            {data.audience.rules.length === 0 && (
                                <p className="cm:text-sm cm:text-muted-foreground">{automation ? t('No extra rules: everyone the trigger finds.') : t('No rules: everyone who accepts marketing.')}</p>
                            )}
                            {data.audience.rules.map((r, i) => {
                                const def = rules[r.rule];

                                return (
                                    <div key={i} className="cm:grid cm:gap-2 cm:rounded-md cm:border cm:p-3 cm:sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] cm:sm:items-start">
                                        <Select value={r.rule} onValueChange={(v: string) => setRule(i, { rule: v })}>
                                            <SelectTrigger aria-label={t('Rule')}><SelectValue placeholder={t('Choose a rule')} /></SelectTrigger>
                                            <SelectContent>
                                                {groupRules(rules).map(([group, items]) => (
                                                    <React.Fragment key={group}>
                                                        <div className="cm:px-2 cm:pt-2 cm:pb-1 cm:text-xs cm:font-medium cm:text-muted-foreground">{group}</div>
                                                        {items.map(([key, d]) => <SelectItem key={key} value={key}>{d.label}</SelectItem>)}
                                                    </React.Fragment>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <div className="cm:grid cm:gap-1">
                                            <RuleValue def={def} value={r.value} currency={currency} path={`audience.rules.${i}.value`} onChange={(value) => setRule(i, { value })} />
                                            <InputError message={err(`audience.rules.${i}.value`) ?? err(`audience.rules.${i}.rule`)} />
                                        </div>
                                        <RemoveButton name={def?.label ?? r.rule}
                                            onClick={() => setAudience({ ...data.audience, rules: data.audience.rules.filter((_, j) => j !== i) })} />
                                    </div>
                                );
                            })}
                            <div className="cm:flex cm:flex-wrap cm:items-center cm:justify-between cm:gap-3">
                                <Button type="button" variant="outline" size="sm"
                                    onClick={() => setAudience({ ...data.audience, rules: [...data.audience.rules, { rule: 'no_order_for_days', value: defaultValue(rules.no_order_for_days) }] })}>
                                    {t('Add rule')}
                                </Button>
                                <p className="cm:text-sm" aria-live="polite">
                                    {automation && data.audience.rules.length === 0 ? null : !audienceComplete(data.audience, rules)
                                        ? <span className="cm:text-muted-foreground">{t('Fill in the rules to see who matches.')}</span>
                                        : counting || count === null
                                            ? <span className="cm:text-muted-foreground">{t('Counting…')}</span>
                                            : count.count === 1 ? t('1 customer matches these rules now.') : t(':count customers match these rules now.', { count: formatNumber(count.count) })}
                                </p>
                            </div>
                            {count && count.sample.length > 0 && audienceComplete(data.audience, rules) && !(automation && data.audience.rules.length === 0) && (
                                <p className="cm:text-xs cm:text-muted-foreground">{t('For example: :names', { names: count.sample.map((s) => s.name || s.email).join(', ') })}</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Email')}</CardTitle>
                            <CardDescription>{t('Each customer gets it in their language; empty parts use :language.', { language: locales.find((l) => l.code === mainLocale)?.name ?? mainLocale })}</CardDescription>
                        </CardHeader>
                        <CardContent className="cm:grid cm:gap-4">
                            <Tabs value={locale} onValueChange={setLocale}>
                                {locales.length > 1 && (
                                    <TabsList>{locales.map((l) => <TabsTrigger key={l.code} value={l.code}>{l.name}{l.code === mainLocale ? ' ' + t('(main)') : ''}</TabsTrigger>)}</TabsList>
                                )}
                                {locales.map((l) => (
                                    <TabsContent key={l.code} value={l.code} className="cm:grid cm:gap-4 cm:pt-2">
                                        {l.code === locale && <>
                                            {textInput('subject', t('Subject'), t('Hi {first_name|there}, something new for you'))}
                                            {textInput('preheader', t('Preview text'), t('Shown after the subject in the inbox'), t('Optional. Most inboxes show it next to the subject.'))}
                                            <div className="cm:grid cm:gap-1.5">
                                                <FieldRenderer fields={bodyFields} values={{ body: content.body }} errors={errors} pathPrefix={`content.${locale}`}
                                                    onChange={(values: Record<string, unknown>) => setPart('body', String(values.body ?? ''))} />
                                            </div>
                                            <div className="cm:grid cm:gap-4 cm:sm:grid-cols-2">
                                                {textInput('button_label', t('Button text'), t('Shop now'), t('Optional. Leave empty for no button.'))}
                                                {textInput('button_url', t('Button link'), '{store_url}', t('https://…, /a-page, or a smart tag like {cart_url}.'))}
                                            </div>
                                        </>}
                                    </TabsContent>
                                ))}
                            </Tabs>
                            {typos.length > 0 && (
                                <p role="alert" className="cm:text-sm cm:text-amber-700 cm:dark:text-amber-400">
                                    {t(typos.length === 1 ? 'Unknown smart tag: :tags. They will be sent as typed.' : 'Unknown smart tags: :tags. They will be sent as typed.', { tags: typos.map((tag) => `{${tag}}`).join(', ') })}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div ref={side} data-editor-side className={`cm:grid cm:content-start cm:gap-6 cm:lg:self-start${sideSticks ? ' cm:lg:sticky' : ''}`} style={sideSticks ? { top: SIDE_TOP } : undefined}>
                    <SmartTagsPanel tags={tags} onPick={insertSmartTag} />

                    <Card>
                        <CardHeader>
                            <CardTitle>{t('Preview')}</CardTitle>
                            <CardDescription>{preview ? t('With the first matching customer (:name), in the language you are editing.', { name: preview.to }) : t('With the first matching customer, in the language you are editing.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="cm:grid cm:gap-3">
                            <Button type="button" variant="outline" onClick={loadPreview} disabled={previewing}>{previewing ? t('Rendering…') : preview ? t('Refresh preview') : t('Show preview')}</Button>
                            {preview && <>
                                <p className="cm:text-sm"><span className="cm:text-muted-foreground">{t('Subject:')}</span> {preview.subject}</p>
                                <Button type="button" variant="link" size="sm" className="cm:justify-self-start cm:h-auto cm:p-0 cm:text-xs"
                                    onClick={() => setPreviewOpen(true)}>{t('Open full size')}</Button>
                                <ScaledPreview html={preview.html} />
                            </>}
                        </CardContent>
                    </Card>

                    {campaign.id && (
                        <div className="cm:flex cm:flex-wrap cm:gap-2">
                            <Button type="button" variant="ghost" size="sm" disabled={isDirty} title={isDirty ? t('Save first') : undefined} onClick={() => router.post(adminUrl(`commerce/marketing/${campaign.id}/duplicate`))}>{t('Duplicate')}</Button>
                            <Button type="button" variant="ghost" size="sm" className="cm:text-destructive"
                                onClick={async () => {
                                    if (await confirm({ title: t('Delete ":name"?', { name: campaign.name }), description: t('Its results go too. This can\'t be undone.'), confirmLabel: t('Delete'), destructive: true })) router.delete(adminUrl(`commerce/marketing/${campaign.id}`));
                                }}>{t('Delete')}</Button>
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={sendOpen} onOpenChange={setSendOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('Send ":name"', { name: campaign.name })}</DialogTitle>
                        <DialogDescription>
                            {count ? (count.count === 1 ? t('1 customer matches now.') : t(':count customers match now.', { count: formatNumber(count.count) })) + ' ' : ''}{t('The audience is counted again when sending starts; each customer gets it once.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="cm:grid cm:gap-1.5">
                        <Label htmlFor="send_at">{t('Send at (optional)')}{storeZone ? ` · ${storeZone}` : ''}</Label>
                        <Input id="send_at" type="datetime-local" value={sendAt} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSendAt(e.target.value)} />
                        <p className="cm:text-xs cm:text-muted-foreground">{t('Empty: now. Emails go out in the background, in batches.')}</p>
                        <InputError message={err('at')} />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSendOpen(false)}>{t('Not yet')}</Button>
                        <Button onClick={() => router.post(adminUrl(`commerce/marketing/${campaign.id}/send`), sendAt ? { at: fromLocal(sendAt) } : {}, {
                            preserveScroll: true, onSuccess: () => setSendOpen(false),
                        })}>{sendAt ? t('Schedule') : t('Send now')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                <DialogContent className="cm:max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>{t('Email preview')}{preview ? `: ${preview.subject}` : ''}</DialogTitle>
                        <DialogDescription>{preview ? t('Rendered for :name.', { name: preview.to }) : ''}</DialogDescription>
                    </DialogHeader>
                    {preview && <iframe title={t('Email preview (full size)')} srcDoc={preview.html} sandbox="" className="cm:h-[75vh] cm:w-full cm:rounded-md cm:border cm:bg-white" />}
                </DialogContent>
            </Dialog>
            {confirmDialog}
        </div>
    );
}

/** The value control of one audience rule, by its input. */
function RuleValue({ def, value, currency, path, onChange }: { def: RuleDef | undefined; value: unknown; currency: string; path: string; onChange: (value: unknown) => void }) {
    const { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } = ui;
    if (!def || def.input === 'none') return <span className="cm:self-center cm:text-sm cm:text-muted-foreground">—</span>;
    if (def.input === 'select') {
        return (
            <Select value={String(value ?? '')} onValueChange={onChange}>
                <SelectTrigger aria-label={def.label}><SelectValue placeholder={t('Choose')} /></SelectTrigger>
                <SelectContent>{(def.options ?? []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
        );
    }
    if (def.input === 'products' || def.input === 'categories') {
        const field = { handle: path, type: 'commerce_targets', config: { api: adminUrl('commerce/api/targets'), types: def.input === 'products' ? ['product'] : ['term'] } };
        const targets = (Array.isArray(value) ? value : []).map((v: { id: number; label: string }) => ({ ...v, type: def.input === 'products' ? 'product' as const : 'term' as const }));

        return <TargetsField field={field} value={targets} id={path.replace(/\W+/g, '-')} onChange={(list) => onChange((list ?? []).map((t) => ({ id: t.id, label: t.label })))} />;
    }
    const numeric = def.input === 'days' || def.input === 'number' || def.input === 'money';

    return (
        <div className="cm:flex cm:items-center cm:gap-2">
            {def.input === 'money' && <span className="cm:text-sm cm:text-muted-foreground">{currency}</span>}
            <Input aria-label={def.label} type={numeric ? 'number' : 'text'} min={numeric ? 0 : undefined} value={String(value ?? '')}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(numeric && e.target.value !== '' ? Number(e.target.value) : e.target.value)} />
            {def.input === 'days' && <span className="cm:text-sm cm:text-muted-foreground">{t('days')}</span>}
        </div>
    );
}

/** The email at its real width (~600px), scaled down to fit the side column, so nothing is cut off. */
function ScaledPreview({ html }: { html: string }) {
    const WIDTH = 640;
    const HEIGHT = 900;
    const box = React.useRef<HTMLDivElement>(null);
    const [scale, setScale] = React.useState(0.45);
    React.useEffect(() => {
        const element = box.current;
        if (!element) return;
        const measure = () => setScale(Math.min(1, element.clientWidth / WIDTH) || 0.45);
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(element);

        return () => observer?.disconnect();
    }, []);

    return (
        <div ref={box} data-email-preview className="cm:w-full cm:overflow-hidden cm:rounded-md cm:border cm:bg-white" style={{ height: HEIGHT * scale }}>
            <iframe title={t('Email preview')} srcDoc={html} sandbox="" style={{ width: WIDTH, height: HEIGHT, border: 0, transform: `scale(${scale})`, transformOrigin: '0 0' }} />
        </div>
    );
}
