<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Listeners;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Sunrice\Admin\Resources\Tables\ActionFailed;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Orders\OrderStatus;

/**
 * What happens to the store's records when a user is deleted outright
 * (Administration → Users, `$user->delete()`, a script):
 *
 * - a customer with an order still open (pending, on hold, processing) can't
 *   be deleted: the order would lose who to ship to and who to tell. Finish or
 *   cancel it first (the delete stops with that message, nothing is removed);
 * - otherwise the customer record and their orders are unlinked from the user
 *   id and kept as they are (for the books, and for the same person: a verified
 *   account with the same email joins the record again, Customer::forUser()). A
 *   later user given the same id (SQLite, a restored backup) never inherits them.
 *   Removing the person's data is a separate, explicit step: Anonymize
 *   (Shop → Customers, or Administration → Accounts), never a side effect.
 *
 * A soft-deleting user model keeps its row (and can come back): nothing changes then.
 *
 * @internal
 */
final class ForgetDeletedUser
{
    /** The order statuses that still need the customer. */
    public const OPEN = [OrderStatus::PENDING, OrderStatus::ON_HOLD, OrderStatus::PROCESSING];

    /**
     * Listens to the app's user model (`auth.providers.users.model`). Registered while the provider boots, so it
     * runs before Sunrice Account's own clean-up (added once the app has booted): a refused delete removes nothing.
     */
    public static function register(): void
    {
        $model = config('auth.providers.users.model');
        if (is_string($model) && is_subclass_of($model, Model::class)) {
            Event::listen("eloquent.deleting: {$model}", [self::class, 'handle']);
        }
    }

    public static function handle(Model $user): void
    {
        if (method_exists($user, 'isForceDeleting') && ! $user->isForceDeleting()) {
            return;
        }
        $id = $user->getKey();
        if (! is_int($id) && ! (is_string($id) && ctype_digit($id))) {
            return;
        }
        $id = (int) $id;
        $customer = Customer::query()->where('user_id', $id)->first();
        $open = DB::table('commerce_orders')->whereNull('deleted_at')->where('type', 'order')->whereIn('status', self::OPEN)
            ->where(fn ($q) => $q->where('user_id', $id)->when($customer !== null, fn ($w) => $w->orWhere('customer_id', $customer->id)))
            ->count();
        if ($open > 0) {
            throw new ActionFailed(trans_choice(
                'This user has :count open order. Complete or cancel it first, or anonymize the customer in Shop → Customers.|This user has :count open orders. Complete or cancel them first, or anonymize the customer in Shop → Customers.',
                $open, ['count' => $open],
            ));
        }

        Customer::query()->where('user_id', $id)->update(['user_id' => null]);
        DB::table('commerce_orders')->where('user_id', $id)->update(['user_id' => null]);
    }
}
