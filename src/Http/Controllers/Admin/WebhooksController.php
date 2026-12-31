<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Response;
use Sunrice\Commerce\Admin\FormVersion;
use Sunrice\Commerce\Admin\SchemaForm;
use Sunrice\Commerce\Admin\Tables\Column;
use Sunrice\Commerce\Admin\Tables\TableQuery;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Support\StoreTime;
use Sunrice\Commerce\Webhooks\Actions\RenewWebhookSecret;
use Sunrice\Commerce\Webhooks\Actions\SaveWebhook;
use Sunrice\Commerce\Webhooks\Models\Webhook;
use Sunrice\Commerce\Webhooks\Models\WebhookDelivery;
use Sunrice\Commerce\Webhooks\Webhooks;

/** Settings → Webhooks: endpoints that receive the store's events, their signing secrets and recent deliveries. */
class WebhooksController extends Controller
{
    public function index(Request $request): Response
    {
        $this->guard();
        $table = TableQuery::for(Webhook::query())->searchable(['name', 'url'])->sortable(['name', 'created_at'])->apply($request);
        if ($table->meta()['sort'] === null) {
            $table->builder()->orderBy('name')->orderBy('id');
        }
        $rows = $table->defaultPerPage(25)->paginate($request);

        return $this->page('Commerce/Shared/ResourceIndex', [
            'settingsNavigation' => ['sections' => SettingsController::menu(request()->user()), 'current' => 'webhooks'],
            'title' => 'Webhooks',
            'description' => 'Send orders, shipments and stock changes to other systems as they happen. See the developer docs for the format and signature.',
            'createUrl' => 'commerce/settings/webhooks/create',
            'createLabel' => 'New webhook',
            ...$this->tableProps('commerce-webhooks', $table, [
                new Column('name', 'Name', sortable: true),
                new Column('url', 'URL'),
                new Column('events', 'Events'),
                new Column('status', 'Status', type: 'badge'),
            ], $rows->through(fn (Model $w) => $w instanceof Webhook ? [
                'id' => $w->id, 'href' => "commerce/settings/webhooks/{$w->id}/edit", 'name' => $w->name, 'url' => $w->url,
                'events' => implode(', ', array_map(fn (string $event) => isset(Webhooks::EVENTS[$event]) ? __(Webhooks::EVENTS[$event]) : $event, $w->events)),
                'status' => __($this->status($w)),
                'status_tone' => match ($this->status($w)) {
                    'Active' => 'ok', 'Switched off after failures' => 'danger', default => 'neutral'
                },
            ] : []), [], []),
        ]);
    }

    public function create(): Response
    {
        $this->guard();

        return $this->form(new Webhook(['active' => true, 'events' => []]));
    }

    public function edit(Webhook $webhook): Response
    {
        $this->guard();

        return $this->form($webhook);
    }

    public function store(Request $request, SaveWebhook $save): RedirectResponse
    {
        $this->guard();
        $webhook = $save->handle(new Webhook, (array) $request->input('values', []));

        // Its page may ask for the secret once (secret()); the secret itself is kept nowhere but encrypted with the webhook.
        $request->session()->put(self::unseen($webhook), now()->addMinutes(10)->getTimestamp());

        return redirect()->route('sunrice.admin.commerce.settings.webhooks.edit', $webhook)->with('success', 'Webhook created. Copy its signing secret to the receiving end.');
    }

    public function update(Request $request, Webhook $webhook, SaveWebhook $save): RedirectResponse
    {
        $this->guard();
        FormVersion::guard($request, "webhook:{$webhook->id}", fn (): array => $save->values($webhook->fresh() ?? abort(404)),
            fn (): Webhook => $save->handle($webhook, (array) $request->input('values', [])));

        return back()->with('success', 'Webhook saved.');
    }

    /** A new webhook's secret, once: to the person who just made it. An answer to a request, never a prop, so it isn't kept in the browser's history. */
    public function secret(Request $request, Webhook $webhook): JsonResponse
    {
        $this->guard();
        abort_unless((int) $request->session()->pull(self::unseen($webhook), 0) >= now()->getTimestamp(), 410);

        return $this->once($webhook->secret);
    }

    public function renewSecret(Request $request, Webhook $webhook, RenewWebhookSecret $renew): JsonResponse
    {
        $this->guard();
        $request->session()->forget(self::unseen($webhook));

        return $this->once($renew->handle($webhook));
    }

    public function destroy(Webhook $webhook): RedirectResponse
    {
        $this->guard();
        $webhook->delete();
        app(Webhooks::class)->flush();
        app(ActivityRecorder::class)->record('deleted', "Webhook: {$webhook->name}", [], 'webhook');

        return redirect()->route('sunrice.admin.commerce.settings.webhooks')->with('success', 'Webhook deleted.');
    }

    protected function form(Webhook $webhook): Response
    {
        $save = app(SaveWebhook::class);
        $form = SchemaForm::make($save->fields(), $save->values($webhook))->action(
            $webhook->exists ? route('sunrice.admin.commerce.settings.webhooks.update', $webhook, false) : route('sunrice.admin.commerce.settings.webhooks.store', [], false),
            $webhook->exists ? 'put' : 'post',
        );

        return $this->page('Commerce/Shared/SchemaForm', [
            'settingsNavigation' => ['sections' => SettingsController::menu(request()->user()), 'current' => 'webhooks'],
            'title' => $webhook->exists ? $webhook->name : __('New webhook'),
            'description' => $webhook->exists ? __('Each delivery is a signed JSON POST.')
                : __('Each delivery is a signed JSON POST. The signing secret is shown once, after saving.'),
            'form' => $form,
            'webhook' => $webhook->exists ? $this->details($webhook) : null,
            'breadcrumbs' => [['label' => 'Shop', 'href' => 'commerce'], ['label' => 'Store settings', 'href' => 'commerce/settings'], ['label' => 'Webhooks', 'href' => 'commerce/settings/webhooks']],
            'deleteUrl' => $webhook->exists ? "commerce/settings/webhooks/{$webhook->id}" : null,
        ]);
    }

    /**
     * What the page shows besides the form: the secret's last characters
     * and the latest deliveries.
     *
     * @return array<string, mixed>
     */
    protected function details(Webhook $webhook): array
    {
        $path = "commerce/settings/webhooks/{$webhook->id}/secret";

        return [
            'secret' => [
                'ending' => Str::substr($webhook->secret, -4),
                'unseen' => (int) session(self::unseen($webhook), 0) >= now()->getTimestamp(),
                'url' => $path,
                'renew_url' => "{$path}/renew",
            ],
            'switched_off' => $webhook->disabled_at
                ? __('Switched off after failed deliveries on :date; switch it back on once the endpoint works.', ['date' => StoreTime::panel($webhook->disabled_at, false)]) : null,
            'deliveries' => $webhook->deliveries()->latest('id')->limit(10)->get()->map(fn (WebhookDelivery $d) => [
                'id' => $d->id,
                'event' => __(Webhooks::EVENTS[$d->event] ?? $d->event),
                'at' => $d->created_at?->toIso8601String(),
                'status' => match ($d->status) {
                    'delivered' => __('Delivered'), 'failed' => __('Failed'), default => __('Waiting')
                },
                'tone' => match ($d->status) {
                    'delivered' => 'ok', 'failed' => 'error', default => 'neutral'
                },
                'detail' => match (true) {
                    $d->response_status !== null => __('The endpoint answered :status.', ['status' => $d->response_status]),
                    default => $d->error !== null ? __($d->error) : null,
                },
                'attempts' => $d->attempts,
            ])->all(),
        ];
    }

    /** The session key that says this webhook's new secret wasn't shown yet (a time it holds until). */
    private static function unseen(Webhook $webhook): string
    {
        return "commerce.webhook_secret_unseen.{$webhook->id}";
    }

    private function once(string $secret): JsonResponse
    {
        return response()->json(['secret' => $secret])->header('Cache-Control', 'no-store, private');
    }

    protected function status(Webhook $webhook): string
    {
        return match (true) {
            $webhook->active => 'Active',
            $webhook->disabled_at !== null => 'Switched off after failures',
            default => 'Off',
        };
    }

    protected function guard(): void
    {
        $this->authorizeFeature('webhooks');
        $this->authorize('commerce.settings.webhooks');
    }
}
