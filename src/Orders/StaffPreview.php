<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Orders;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Sunrice\Admin\Panel;
use Sunrice\Admin\Security\AccountGuard;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Orders\Models\Order;
use Sunrice\Commerce\Support\Staff;

/**
 * Staff preview of a customer's order page ("Preview as customer" on the
 * admin's order page): staff signed in to the admin (the panel's guard,
 * the same site session) who may see the order there (sunrice.access +
 * commerce.orders.view, and the order inside their AdminOrderScopes) see
 * /order/{key}, /quote/{key} and the invoice as its customer does, read-only.
 *
 * Only GET and HEAD: a preview never acts as the customer. The order's
 * pay, cancel, quote and payment confirmation routes stay the account's
 * (OrderAccess::find()), and the page hides their buttons. No customer
 * session is made, and the page is never kept by the full-page cache
 * (commerce.* routes, and signed-in staff, are never kept).
 */
final class StaffPreview
{
    /** Request attribute: the staff member may preview (set by Http\Middleware\OrderViewer). */
    public const ATTRIBUTE = 'commerce.staff_preview';

    /** The staff member signed in to the admin who may preview orders on this request, or null. */
    public function staff(Request $request): ?Authenticatable
    {
        if (! in_array($request->getMethod(), ['GET', 'HEAD'], true) || ! $request->hasSession() || ! commerce_feature('orders')) {
            return null;
        }
        $user = auth(Staff::guard())->user();
        if ($user === null || ! Gate::forUser($user)->allows(Panel::ACCESS) || ! Gate::forUser($user)->allows('commerce.orders.view')) {
            return null;
        }
        // A locked account, or a session from before "sign out everywhere", gets no panel pages: no preview either.
        if (! app(AccountGuard::class)->sessionAllowed($request, $user)) {
            return null;
        }

        return $user;
    }

    /** Whether someone is signed in to the admin (the panel's guard, when it isn't the shop's). */
    public function signedInStaff(): bool
    {
        return Staff::guard() !== CurrentCustomer::guard() && auth(Staff::guard())->check();
    }

    /** Whether the previewing staff member may open the customer's invoice (as in the admin: commerce.documents.view). */
    public function invoices(Request $request): bool
    {
        $user = $this->staff($request);

        return $user !== null && Gate::forUser($user)->allows('commerce.documents.view');
    }

    /** Whether this request previews the order: marked by the middleware, staff still allowed, order in their scope. */
    public function allows(Request $request, Order $order): bool
    {
        if ($request->attributes->get(self::ATTRIBUTE) !== true) {
            return false;
        }
        $user = $this->staff($request);

        return $user !== null && app(AdminOrderScopes::class)->allows($order, $user);
    }

    /** The admin's page of the order, for the preview's "Back to the order" link. */
    public function adminUrl(Order $order): ?string
    {
        return Route::has('sunrice.admin.commerce.orders.show') ? route('sunrice.admin.commerce.orders.show', ['order' => $order->id]) : null;
    }
}
