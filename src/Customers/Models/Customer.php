<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Customers\Models;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Sunrice\Account\Auth\Verification;
use Sunrice\Commerce\Support\Staff;

/**
 * A store customer: linked to a user account (user_id), or a guest who
 * ordered with an email. Email is unique and lowercase.
 *
 * @property int $id
 * @property int|null $user_id
 * @property string $email
 * @property string|null $name
 * @property string|null $phone
 * @property bool $accepts_marketing
 * @property Carbon|null $marketing_consent_at
 * @property string|null $locale
 * @property int $orders_count
 * @property int $total_spent
 * @property int $loyalty_points the points wallet (1 point is 1 unit of the store's currency)
 * @property Carbon|null $first_order_at
 * @property Carbon|null $last_order_at
 * @property string|null $note
 * @property Carbon|null $deletion_requested_at
 * @property Carbon|null $anonymized_at
 * @property array<string, mixed>|null $meta
 * @property Carbon|null $created_at
 */
class Customer extends Model
{
    protected $table = 'commerce_customers';

    protected $guarded = [];

    protected $casts = [
        'accepts_marketing' => 'boolean',
        'marketing_consent_at' => 'datetime',
        'first_order_at' => 'datetime',
        'last_order_at' => 'datetime',
        'deletion_requested_at' => 'datetime',
        'anonymized_at' => 'datetime',
        'meta' => 'array',
        'total_spent' => 'integer',
        'loyalty_points' => 'integer',
    ];

    protected static function booted(): void
    {
        static::saving(function (Customer $customer): void {
            $customer->email = mb_strtolower(trim($customer->email));
        });
    }

    /**
     * The customer's name as a person typed it, or null: an account made from an email alone gets the email's
     * first part as its name ("arisman.henry"), which must not prefill a recipient or overwrite a typed name.
     */
    public function realName(): ?string
    {
        return self::personName($this->name, (string) $this->email);
    }

    /**
     * A name as a person gave it, or null when it is empty or only the email's first part (what Sunrice Account
     * names an account made from an email alone). The customer record stores null instead of such a name.
     * A capitalised plain word that happens to match ("Rina" for rina@…) is a person's name and stays.
     */
    public static function personName(mixed $name, ?string $email): ?string
    {
        $name = is_string($name) ? trim($name) : '';
        if ($name === '') {
            return null;
        }
        $local = strstr((string) $email, '@', true);
        if (! is_string($local) || $local === '' || mb_strtolower($name) !== mb_strtolower($local)) {
            return $name;
        }

        return $name === mb_strtolower($name) || preg_match('/[^\pL\s]/u', $name) === 1 ? null : $name;
    }

    /** The customer record of a user (created on first need). */
    public static function forUser(Authenticatable $user): self
    {
        $id = (int) $user->getAuthIdentifier();
        if ($existing = static::query()->where('user_id', $id)->first()) {
            return $existing;
        }

        $email = mb_strtolower(trim((string) $user->getAttribute('email')));
        $byEmail = static::query()->where('email', $email)->first();
        if ($byEmail !== null) {
            // Theirs to join once the address is proven: one staff made for an order (no account), or one whose account was deleted.
            if (Verification::verified($user) && ($byEmail->user_id === null || ! Staff::userModel()::query()->whereKey($byEmail->user_id)->exists())) {
                $byEmail->forceFill([
                    'user_id' => $id,
                    'name' => $byEmail->name ?: self::personName($user->getAttribute('name'), $email),
                ])->save();

                return $byEmail;
            }

            // Unverified accounts, and another live account's record: never claimed or overwritten.
            return (new self)->forceFill([
                'user_id' => $id,
                'email' => $email,
                'name' => self::personName($user->getAttribute('name'), $email),
            ]);
        }

        // An account made from an email alone is named after the email's first part: no name for the store.
        return static::query()->create([
            'user_id' => $id,
            'email' => $email,
            'name' => self::personName($user->getAttribute('name'), $email),
        ]);
    }

    /** @return HasMany<Address, $this> */
    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class);
    }

    /** The account behind the customer, or null for one staff made for an order, who hasn't signed in yet. */
    public function user(): (Model&Authenticatable)|null
    {
        $user = $this->user_id === null ? null : Staff::userModel()::query()->find($this->user_id);

        return $user instanceof Authenticatable ? $user : null;
    }
}
