<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Storefront;

use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Route;
use Sunrice\Commerce\Digital\Models\DownloadGrant;
use Sunrice\Commerce\Documents\Documents;
use Sunrice\Commerce\Orders\Actions\CancelOrderByCustomer;
use Sunrice\Commerce\Orders\InvalidTransition;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Orders\OrderAccess;
use Sunrice\Commerce\Orders\OrderLines;
use Sunrice\Commerce\Orders\OrderProgress;
use Sunrice\Commerce\Orders\OrderStatus;
use Sunrice\Commerce\Orders\OrderThumbnails;
use Sunrice\Commerce\Orders\StaffPreview;
use Sunrice\Commerce\Payments\Actions\PayWithMethod;
use Sunrice\Commerce\Payments\PaymentManager;
use Sunrice\Commerce\Settings\StoreSettings;
use Sunrice\Commerce\Storefront\Layout;

/**
 * The customer's order page and the guest order lookup.
 */
class OrderController
{
    public function show(Request $request, string $key): View|RedirectResponse
    {
        $order = app(OrderAccess::class)->view($request, $key);
        if ($order->isQuote()) {
            return redirect($order->url());
        }

        return view(Layout::view('order'), $this->data($request, $order) + ['seoTitle' => __('commerce::checkout.order.title', ['number' => $order->displayNumber()])]);
    }

    public function cancel(Request $request, string $key, CancelOrderByCustomer $cancel): RedirectResponse
    {
        $order = $this->find($request, $key);
        try {
            $cancel->handle($order, $request->string('reason')->limit(250)->toString() ?: null);
        } catch (InvalidTransition $e) {
            return back()->with('commerce.error', $e->getMessage());
        }

        return back()->with('commerce.success', __('commerce::checkout.order.cancelled'));
    }

    public function invoice(Request $request, string $key, Documents $documents): Response
    {
        $access = app(OrderAccess::class);
        $order = $access->view($request, $key);
        abort_unless($this->invoiceAvailable($order) && (! $access->previewing($request) || app(StaffPreview::class)->invoices($request)), 404);

        return response($documents->pdf($order, 'invoice'), 200, ['Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.str_replace('/', '-', (string) $order->number).'.pdf"']);
    }

    /**
     * The customer can download the invoice: of a paid order, and (documents.customer_invoice_before_payment,
     * on by default) of an open order still to be paid, which shows "Unpaid" and the bank accounts to
     * transfer to. Not for quotes, nor for orders cancelled, failed or expired before any payment.
     */
    protected function invoiceAvailable(Order $order): bool
    {
        $settings = app(StoreSettings::class);
        if ($order->isQuote() || ! commerce_feature('documents') || ! (bool) $settings->get('documents.customer_invoice_download', true)) {
            return false;
        }
        if ($order->isPaid()) {
            return true;
        }

        return (bool) $settings->get('documents.customer_invoice_before_payment', true)
            && in_array($order->status, [OrderStatus::PENDING, OrderStatus::ON_HOLD, OrderStatus::PROCESSING], true)
            && in_array($order->payment_status, [OrderStatus::UNPAID, OrderStatus::AWAITING_CONFIRMATION, OrderStatus::PARTIALLY_PAID], true);
    }

    public function find(Request $request, string $key): Order
    {
        return app(OrderAccess::class)->find($request, $key);
    }

    /**
     * The page's data. A staff preview (OrderAccess::previewing()) shows what the customer sees,
     * without anything that acts for them: no pay, cancel or WhatsApp button, no download links
     * (a download counts), no Buy again, the invoice only with commerce.documents.view, and $staffPreview with the admin's page of the order.
     *
     * @return array<string, mixed>
     */
    public function data(Request $request, Order $order): array
    {
        $order->load(['items.children', 'adjustments', 'payments', 'shipments']);
        $payment = $order->payment();
        $method = $payment !== null ? app(PaymentManager::class)->get($payment->method) : null;
        $preview = app(OrderAccess::class)->previewing($request);

        return [
            'order' => $order,
            'payment' => $payment,
            'instructionsView' => $method?->instructionsView(),
            'whatsappUrl' => $preview ? null : $order->meta('whatsapp_url'),
            'openWhatsApp' => ! $preview && $request->boolean('whatsapp') && $order->meta('whatsapp_url') !== null,
            'payUrl' => ! $preview && commerce_feature('payments') && app(PayWithMethod::class)->payable($order) && $order->payment_method !== 'whatsapp'
                ? commerce_url('commerce.order.pay', ['key' => $order->order_key]) : null,
            'downloads' => DownloadGrant::query()->with('file')->where('order_id', $order->id)->whereNull('revoked_at')->get(),
            'invoiceUrl' => $this->invoiceAvailable($order) && (! $preview || app(StaffPreview::class)->invoices($request)) ? commerce_url('commerce.order.invoice', ['key' => $order->order_key]) : null,
            'canCancel' => ! $preview && app(CancelOrderByCustomer::class)->allowed($order),
            'staffPreview' => $preview ? ['admin_url' => app(StaffPreview::class)->adminUrl($order)] : null,
            // 0.6.111: the page's own parts. Lines as the cart and emails group them, their photos,
            // the step tracker, a thank-you only on the first view after checkout, and Buy again
            // (into the cart) for the account's finished orders.
            'lines' => app(OrderLines::class)->for($order),
            'thumbnails' => app(OrderThumbnails::class)->for([$order]),
            'progress' => OrderProgress::steps($order),
            'justPlaced' => ! $preview && $request->hasSession() && $request->session()->get(CheckoutController::JUST_PLACED) === $order->order_key,
            'buyAgainUrl' => ! $preview && ! $order->isQuote() && ! $order->isOpen() && commerce_feature('cart') && Route::has('commerce.account.orders.again')
                ? commerce_url('commerce.account.orders.again', ['order' => $order->id]) : null,
        ];
    }
}
