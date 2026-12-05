<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Http\Controllers\Account;

use Illuminate\Contracts\View\View;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Sunrice\Commerce\Customers\Actions\SaveAddress;
use Sunrice\Commerce\Customers\CurrentCustomer;
use Sunrice\Commerce\Customers\Models\Address;
use Sunrice\Commerce\Customers\Models\Customer;
use Sunrice\Commerce\Storefront\Layout;

/** My Account: landing page, profile, password, addresses, account deletion. */
class AccountController
{
    // Per request (the router keeps controller instances).
    protected function current(): CurrentCustomer
    {
        return app(CurrentCustomer::class);
    }

    public function addresses(Request $request): View
    {
        $customer = $this->current()->get();
        if ($customer === null) {
            return $this->page('addresses', __('commerce::account.addresses.title'), [
                'addresses' => collect(),
                'editing' => null,
                'showAddressForm' => $request->boolean('add'),
            ]);
        }
        $addresses = $customer->addresses();
        $editing = $request->filled('edit') ? (clone $addresses)->find((int) $request->input('edit')) : null;

        return $this->page('addresses', __('commerce::account.addresses.title'), [
            'addresses' => $this->addressList($customer),
            'editing' => $editing,
            'showAddressForm' => $editing !== null || $request->boolean('add'),
        ]);
    }

    public function storeAddress(Request $request, SaveAddress $save): RedirectResponse|JsonResponse
    {
        $customer = $this->current()->get();
        abort_if($customer === null, 403);
        $address = $save->handle($customer, (array) $request->input('address', []));

        return $this->saved($request, $customer, $address);
    }

    public function updateAddress(Request $request, int $address, SaveAddress $save): RedirectResponse|JsonResponse
    {
        $customer = $this->current()->get();
        abort_if($customer === null, 404);
        $model = Address::query()->where('customer_id', $customer->id)->findOrFail($address);
        $save->handle($customer, (array) $request->input('address', []), $model);

        return $this->saved($request, $customer, $model);
    }

    /**
     * After a save: back to the address book, or for the address popup (a JSON request) the message, the
     * address's id and the list's new HTML (account.address-list). Validation errors answer 422 JSON as usual.
     */
    protected function saved(Request $request, Customer $customer, Address $address): RedirectResponse|JsonResponse
    {
        $message = __('commerce::account.addresses.saved');
        if (! $request->expectsJson()) {
            return redirect()->to(commerce_url('commerce.account.addresses'))->with('commerce.success', $message);
        }
        $addresses = $this->addressList($customer);

        return response()->json([
            'message' => $message,
            'id' => $address->id,
            'count' => $addresses->count(),
            'html' => view(Layout::view('account.address-list'), [
                'addresses' => $addresses,
                'editing' => null,
                'showAddressForm' => false,
                'customer' => $customer,
            ])->render(),
        ]);
    }

    /** @return Collection<int, Address> */
    protected function addressList(Customer $customer)
    {
        return $customer->addresses()->orderByDesc('default_shipping')->orderBy('id')->get();
    }

    public function deleteAddress(int $address): RedirectResponse
    {
        $customer = $this->current()->get();
        abort_if($customer === null, 404);
        Address::query()->where('customer_id', $customer->id)->findOrFail($address)->delete();

        // Always back to the address book: "back" could be the regions API the address form called last.
        return redirect()->to(commerce_url('commerce.account.addresses'))->with('commerce.success', __('commerce::account.addresses.deleted'));
    }

    /** @param  array<string, mixed>  $data */
    public function page(string $name, string $title, array $data = []): View
    {
        return view(Layout::view('account.'.$name), [
            ...$data,
            'customer' => $this->current()->get(),
            'user' => $this->current()->user(),
            'seoTitle' => $title,
        ]);
    }
}
