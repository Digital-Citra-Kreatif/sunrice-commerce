<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin;

use Sunrice\Commerce\Inventory\Actions\AdjustStock;
use Sunrice\Commerce\Orders\OrderStatus;

/**
 * The states kept in the database ("submitted", "used_up", "manual") as staff
 * read them, in the panel's language. A state from an extension that has no
 * word here reads as its own name ("in_review" → "In review").
 */
final class StatusWords
{
    /** One payment of an order; the order's own payment status is OrderStatus::label(). */
    public static function payment(string $status): string
    {
        return match ($status) {
            'pending' => __('Waiting for payment'),
            'cancelled' => __('Cancelled'),
            'expired' => __('Expired'),
            default => OrderStatus::label($status, 'payment'),
        };
    }

    /** A customer's transfer confirmation. */
    public static function confirmation(string $status): string
    {
        return match ($status) {
            'submitted' => __('Waiting'),
            'approved' => __('Approved'),
            'rejected' => __('Rejected'),
            default => self::words($status),
        };
    }

    /** Whether a customer can still download a file: DownloadGrant::refusal(), or null for "yes". */
    public static function download(?string $refusal): string
    {
        return match ($refusal) {
            null => __('Active'),
            'revoked' => __('Revoked'),
            'expired' => __('Expired'),
            'used_up' => __('Used up'),
            default => self::words($refusal),
        };
    }

    /** Who made an order timeline entry, when it names no person. */
    public static function source(string $source): string
    {
        return match ($source) {
            'admin' => __('Staff'),
            'storefront' => __('Customer'),
            'system' => __('System'),
            'ai' => __('AI assistant'),
            'gateway' => __('Payment provider'),
            default => self::words($source),
        };
    }

    /** Why stock changed (a stock movement's reason). */
    public static function stockReason(string $reason): string
    {
        return match ($reason) {
            'manual' => __('Manual change'),
            'correction' => __('Correction'),
            'import' => __('Import'),
            'refund' => __('Refund'),
            'initial' => __('Starting stock'),
            'order' => __('Order placed'),
            'cancel' => __('Order cancelled'),
            default => self::words($reason),
        };
    }

    /** @return list<array{value: string, label: string}> the reasons staff can pick when they adjust stock */
    public static function stockReasons(): array
    {
        return array_map(fn (string $reason): array => ['value' => $reason, 'label' => self::stockReason($reason)], AdjustStock::REASONS);
    }

    public static function productState(string $state): string
    {
        return match ($state) {
            'published' => __('Published'),
            'draft' => __('Draft'),
            'scheduled' => __('Scheduled'),
            'trashed' => __('In the trash'),
            default => self::words($state),
        };
    }

    /** Null while the product was never published, so it has no type yet. */
    public static function productType(?string $type): string
    {
        return match ($type) {
            null => __('Not published'),
            'simple' => __('Simple'),
            'variable' => __('Variable'),
            'bundle' => __('Bundle'),
            default => self::words($type),
        };
    }

    private static function words(string $status): string
    {
        return ucfirst(str_replace('_', ' ', $status));
    }
}
