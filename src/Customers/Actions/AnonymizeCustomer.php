<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Actions;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Payments\Models\PaymentConfirmation;
use Sunrice\Commerce\Payments\ProofFiles;
use Sunrice\Commerce\Storefront\PageCache;
use Sunrice\Commerce\Support\ActivityRecorder;
use Sunrice\Commerce\Wishlist\Wishlist;

/**
 * Removes a customer's personal data (a deletion request, or the right
 * to be forgotten): name, email and phone become placeholders on the
 * customer, the user (who can no longer sign in) and order snapshots;
 * addresses, wishlists, sign-in codes and social links are deleted. Money
 * columns and order items are kept.
 */
class AnonymizeCustomer
{
    /**
     * Order snapshot columns cleared by later modules (orders add theirs).
     *
     * @var array<int, \Closure(Customer, string): void>
     */
    protected static array $orderScrubbers = [];

    /** @param  \Closure(Customer, string): void  $scrubber */
    public static function scrubOrdersUsing(\Closure $scrubber): void
    {
        static::$orderScrubbers[] = $scrubber;
    }

    public function handle(Customer $customer): void
    {
        $placeholder = 'deleted-'.$customer->id.'-'.Str::lower(Str::random(6)).'@invalid.local';
        $proofs = collect();
        DB::transaction(function () use ($customer, $placeholder, &$proofs): void {
            $user = $customer->user();
            $userId = $user?->getAuthIdentifier() ?? $customer->user_id;
            $email = $customer->email !== '' ? mb_strtolower(trim($customer->email)) : null;

            $customer->addresses()->delete();
            Wishlist::query()->where('customer_id', $customer->id)->delete();
            if ($userId !== null || $email !== null) {
                DB::table('commerce_voucher_customers')
                    ->where(fn ($q) => $q
                        ->when($userId !== null, fn ($w) => $w->orWhere('customer_id', $userId))
                        ->when($email !== null, fn ($w) => $w->orWhereRaw('lower(email) = ?', [$email])))
                    ->delete();
            }

            $orderIds = DB::table('commerce_orders')->where('customer_id', $customer->id)
                ->when($userId !== null, fn ($q) => $q->orWhere('user_id', $userId))
                ->pluck('id')->all();

            // Orders keep their amounts for the books, without the person.
            $scrubbed = ['customer_name' => 'Deleted customer', 'email' => $placeholder, 'phone' => null, 'shipping_address' => null, 'billing_address' => null,
                'dropship' => null, 'fields' => null, 'customer_note' => null, 'ip_address' => null, 'user_agent' => null];
            DB::table('commerce_orders')->where('customer_id', $customer->id)
                ->when($userId !== null, fn ($q) => $q->orWhere('user_id', $userId))
                ->update([...$scrubbed, 'updated_at' => now()]);

            $proofs = PaymentConfirmation::query()
                ->where(fn ($q) => $q->where('customer_id', $customer->id)
                    ->when($orderIds !== [], fn ($w) => $w->orWhereIn('order_id', $orderIds)))
                ->whereNotNull('proof_path')
                ->get(['proof_disk', 'proof_path']);
            DB::table('commerce_payment_confirmations')
                ->where(fn ($q) => $q->where('customer_id', $customer->id)
                    ->when($orderIds !== [], fn ($w) => $w->orWhereIn('order_id', $orderIds)))
                ->update([
                    'sender_name' => 'Deleted customer', 'sender_bank' => null, 'destination' => null,
                    'proof_disk' => null, 'proof_path' => null, 'note' => null, 'ip_address' => null,
                ]);

            DB::table('commerce_carts')->where('customer_id', $customer->id)
                ->when($orderIds !== [], fn ($q) => $q->orWhereIn('order_id', $orderIds))
                ->update(['checkout' => null, 'updated_at' => now()]);

            if ($orderIds !== [] || $email !== null) {
                DB::table('commerce_gift_cards')
                    ->where(fn ($q) => $q
                        ->when($orderIds !== [], fn ($w) => $w->orWhereIn('order_id', $orderIds))
                        ->when($email !== null, fn ($w) => $w->orWhereRaw('lower(recipient_email) = ?', [$email])))
                    ->update(['recipient_name' => null, 'recipient_email' => null, 'message' => null]);
            }

            $grantIds = DB::table('commerce_download_grants')
                ->where(fn ($q) => $q
                    ->where('customer_id', $customer->id)
                    ->when($orderIds !== [], fn ($w) => $w->orWhereIn('order_id', $orderIds))
                    ->when($email !== null, fn ($w) => $w->orWhereRaw('lower(email) = ?', [$email])))
                ->pluck('id')->all();
            if ($grantIds !== []) {
                DB::table('commerce_download_grants')->whereIn('id', $grantIds)->update(['email' => $placeholder]);
                DB::table('commerce_download_logs')->whereIn('grant_id', $grantIds)->update(['ip_address' => null, 'user_agent' => null]);
            }

            // What they wrote on their returns, and staff's notes back, can hold an address or a phone number.
            DB::table('commerce_returns')->where('customer_id', $customer->id)->update(['details' => null, 'note' => null]);
            // The wallet goes with the account; the ledger keeps its amounts for the books, without notes.
            DB::table('commerce_customers')->where('id', $customer->id)->update(['loyalty_points' => 0]);
            DB::table('commerce_loyalty_transactions')->where('customer_id', $customer->id)->update(['remaining' => 0, 'note' => null]);
            DB::table('commerce_stock_alerts')->where(fn ($q) => $q->where('customer_id', $customer->id)->when($email, fn ($q, $e) => $q->orWhere('email', $e)))->delete();
            DB::table('commerce_flash_sale_reminders')->where(fn ($q) => $q->where('customer_id', $customer->id)->when($email, fn ($q, $e) => $q->orWhere('email', $e)))->delete();
            // Reviews stay (they're about the product), without who wrote them.
            $reviews = DB::table('commerce_reviews')->where(fn ($q) => $q->where('customer_id', $customer->id)->when($email, fn ($q, $e) => $q->orWhereRaw('lower(email) = ?', [$e])))->update(['name' => 'Deleted customer', 'email' => null, 'ip_address' => null, 'customer_id' => null]);
            if ($reviews > 0) {
                PageCache::forget('reviews_changed');   // product pages show the names
            }
            // Marketing emails sent to them (the campaigns keep their totals).
            DB::table('commerce_campaign_sends')->where('customer_id', $customer->id)->when($email, fn ($q, $e) => $q->orWhere('email', $e))->delete();
            foreach (static::$orderScrubbers as $scrub) {
                $scrub($customer, $placeholder);
            }
            $customer->forceFill(['name' => null, 'email' => $placeholder, 'phone' => null, 'note' => null, 'meta' => null,
                'accepts_marketing' => false, 'marketing_consent_at' => null, 'anonymized_at' => now()])->save();
        });
        if ($proofs->isNotEmpty()) {
            $proofFiles = app(ProofFiles::class);
            DB::afterCommit(function () use ($proofs, $proofFiles): void {
                foreach ($proofs as $proof) {
                    $proofFiles->delete($proof->proof_disk, $proof->proof_path);
                }
            });
        }
        app(ActivityRecorder::class)->record('anonymized', "Customer #{$customer->id}", [], 'customer');
    }
}
