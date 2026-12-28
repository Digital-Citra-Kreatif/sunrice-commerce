<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Notifications;

use Sunrice\Notifications\Registry;

/** The emails the store can send (Commerce::registerEmail() adds a package's). */
class Emails
{
    /** @var array<string, EmailDefinition> */
    protected array $emails = [];

    public function __construct()
    {
        foreach ([
            new EmailDefinition('order_received', 'Order received', feature: 'orders', attachments: ['invoice_to_pay', 'invoice'], defaultAttachments: ['invoice_to_pay'], description: 'When an order is placed: the summary and how to pay.'),
            new EmailDefinition('payment_link', 'Payment link', feature: 'payments', attachments: ['invoice'], defaultAttachments: ['invoice'], description: 'Sent by staff for manual orders and edits: the link to pay.'),
            new EmailDefinition('payment_confirmation_received', 'Payment confirmation received', feature: 'manual_payments', description: 'The customer\'s "I have paid" was received.'),
            new EmailDefinition('payment_rejected', 'Payment confirmation rejected', feature: 'manual_payments', description: 'With the reason and a link to confirm again.'),
            new EmailDefinition('payment_failed', 'Payment failed', feature: 'payments', description: 'The payment didn\'t go through: a link to try again or pay another way.'),
            new EmailDefinition('payment_received', 'Payment received', feature: 'orders', attachments: ['invoice'], defaultAttachments: ['invoice']),
            new EmailDefinition('order_shipped', 'Order shipped', feature: 'shipping', description: 'With the courier and tracking link.'),
            new EmailDefinition('order_ready_for_pickup', 'Ready for pickup', feature: 'shipping', description: 'When staff mark a pickup order ready: where and how to collect it.'),
            new EmailDefinition('order_completed', 'Order completed', feature: 'orders', attachments: ['invoice']),
            new EmailDefinition('order_cancelled', 'Order cancelled', feature: 'orders'),
            new EmailDefinition('order_refunded', 'Order refunded', feature: 'orders'),
            new EmailDefinition('order_updated', 'Order changed', feature: 'orders', description: 'When staff edit an unpaid order and choose to tell the customer.'),
            new EmailDefinition('customer_note', 'Note to the customer', feature: 'orders', description: 'Notes staff send from the order page.'),
            new EmailDefinition('return_updated', 'Return updated', feature: 'returns', description: 'When staff approve, reject, receive or close a return, with their note.'),
            new EmailDefinition('back_in_stock', 'Back in stock', feature: 'stock_alerts', description: 'To customers who asked to be told when a sold-out product is back.'),
            new EmailDefinition('flash_sale_reminder', 'Flash sale starting', feature: 'flash_sales', description: 'To shoppers who pressed "Remind me" on a flash sale announced before it starts: once, when it starts.'),
            new EmailDefinition('downloads_ready', 'Downloads ready', feature: 'digital', attachments: ['downloads'], defaultAttachments: ['downloads']),
            new EmailDefinition('gift_card_issued', 'Gift card codes', feature: 'loyalty', description: 'When a gift card is paid for: its codes, to redeem for points in My Account.'),
            new EmailDefinition('gift_card_received', 'Gift card for a recipient', feature: 'loyalty', description: 'To the person a gift card was bought for: the code, who sent it and their message.'),
            new EmailDefinition('points_earned', 'Points earned', feature: 'loyalty', description: 'When a completed order earns loyalty points: how many, and the balance.'),
            new EmailDefinition('points_expiring', 'Points expiring soon', feature: 'loyalty', description: 'Before points expire (Loyalty → Expiry & display), only to customers who accept marketing emails, with an unsubscribe link.'),
            new EmailDefinition('balance_reminder', 'Balance reminder', feature: 'payments', description: 'Before the balance of an order paid with a deposit is due (Settings → Checkout).'),
            new EmailDefinition('quote_received', 'Quote request received', feature: 'orders'),
            new EmailDefinition('quote_ready', 'Quote ready', feature: 'orders', attachments: ['quotation'], defaultAttachments: ['quotation']),

            new EmailDefinition('staff_new_order', 'New order', 'staff', 'orders', attachments: ['packing_slip']),
            new EmailDefinition('staff_payment_confirmation', 'Payment confirmation to verify', 'staff', 'manual_payments'),
            new EmailDefinition('staff_order_cancelled', 'Order cancelled', 'staff', 'orders'),
            new EmailDefinition('staff_paid_after_cancel', 'Payment for a cancelled order', 'staff', 'payments', description: 'A gateway confirms a payment after the order was cancelled (its deadline passed).'),
            new EmailDefinition('staff_balance_overdue', 'Balance overdue', 'staff', 'payments', description: 'The balance of an order paid with a deposit was not paid by its due date.'),
            new EmailDefinition('staff_new_quote', 'New quote request', 'staff', 'orders'),
            new EmailDefinition('staff_low_stock', 'Low stock', 'staff', 'inventory'),
            new EmailDefinition('staff_out_of_stock', 'Out of stock', 'staff', 'inventory'),
            new EmailDefinition('staff_return_requested', 'Return requested', 'staff', 'returns'),
            new EmailDefinition('staff_campaign_missed', 'Campaign not sent', 'staff', 'marketing', description: 'A scheduled campaign was reached too late (the scheduler or queue was down) and was not sent.'),
        ] as $email) {
            $this->emails[$email->key] = $email;
        }
    }

    public function register(EmailDefinition $email): void
    {
        if (! isset($this->emails[$email->key]) && app()->resolved(Registry::class)) {
            app(Registry::class)->register(EmailEvent::definition($email));
        }
        $this->emails[$email->key] = $email;
    }

    public function get(string $key): ?EmailDefinition
    {
        return $this->emails[$key] ?? null;
    }

    /** @return array<string, EmailDefinition> */
    public function all(): array
    {
        return $this->emails;
    }
}
