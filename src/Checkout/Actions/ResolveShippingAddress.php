<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Checkout\Actions;

use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Geocoding\GeocodedAddress;
use Sunrice\Commerce\Regions\Region;

final class ResolveShippingAddress
{
    /**
     * Suggest only components that all plausible candidates agree on.
     *
     * @param  list<GeocodedAddress>  $candidates
     * @return array{status: 'review'|'partial'|'ambiguous', fields: array<string, string>, regions: array<string, string>}
     */
    public function handle(array $candidates, bool $withVillage): array
    {
        $first = $candidates[0] ?? null;
        $country = $first !== null ? strtoupper($first->country) : '';
        if (! Countries::exists($country) || array_any($candidates, fn (GeocodedAddress $candidate) => strtoupper($candidate->country) !== $country)) {
            return ['status' => 'ambiguous', 'fields' => [], 'regions' => []];
        }

        $mapped = array_map(fn (GeocodedAddress $candidate) => $this->map($candidate, $country, $withVillage), $candidates);
        [$fields, $regions] = $mapped[0];
        $disagreement = false;
        foreach ($mapped as [$other]) {
            $disagreement = $disagreement || $other !== $mapped[0][0];
            $fields = array_intersect_assoc($fields, $other);
        }

        if ($country === 'ID') {
            // The shared result must be a continuous prefix of the local region tree.
            foreach (Region::LEVELS as $level => $depth) {
                $code = $level.'_code';
                if (! isset($fields[$code])) {
                    unset($regions[$level]);
                    if ($depth <= 3) {
                        unset($fields['line1'], $fields['postal_code']);
                    }
                }
            }
        } elseif (! isset($fields['city']) || ($disagreement && ! isset($fields['state']) && array_any($mapped, fn (array $match) => isset($match[0]['state'])))) {
            unset($fields['city'], $fields['line1'], $fields['postal_code']);
        }

        return [
            'status' => $disagreement ? 'ambiguous' : (
                isset($fields['line1']) && (! $withVillage || $country !== 'ID' || isset($fields['village_code'])) ? 'review' : 'partial'
            ),
            'fields' => $fields,
            'regions' => $regions,
        ];
    }

    /** @return array{array<string, string>, array<string, string>} */
    private function map(GeocodedAddress $candidate, string $country, bool $withVillage): array
    {
        $fields = ['country' => $country];
        $labels = [];
        if ($country === 'ID') {
            $parent = null;
            $names = [$candidate->province, $candidate->municipality, $candidate->district, $candidate->village];
            foreach (Region::LEVELS as $level => $depth) {
                if ($level === 'village' && ! $withVillage) {
                    break;
                }
                $name = $names[$depth - 1];
                if ($name === null) {
                    break;
                }
                $row = $this->matchRegion($name, $level, $depth, $parent);
                if ($row === null) {
                    break;
                }
                $fields[$level.'_code'] = $parent = $row->code;
                $labels[$level] = $row->name;
            }
        } else {
            $fields += array_filter(['city' => $candidate->municipality, 'state' => $candidate->province]);
        }

        return [$fields + array_filter(['line1' => $candidate->street, 'postal_code' => $candidate->postalCode]), $labels];
    }

    /** @param 'province'|'city'|'district'|'village' $level */
    private function matchRegion(string $name, string $level, int $depth, ?string $parent): ?Region
    {
        $regions = Region::query()->active()->where('level', $depth)->where('parent_code', $parent)->get();
        $name = $this->canonicalName($name, $level);
        $exact = $regions->filter(fn (Region $region) => $this->canonicalName($region->name, $level) === $name);
        if ($exact->isNotEmpty()) {
            return $exact->count() === 1 ? $exact->first() : null;
        }

        // Only an unqualified name may match across municipality types.
        $normalized = $this->regionName($name, $level);
        if ($level === 'city' && $name !== $normalized) {
            return null;
        }
        $matches = $regions->filter(fn (Region $region) => $this->regionName($this->canonicalName($region->name, $level), $level) === $normalized);

        return $matches->count() === 1 ? $matches->first() : null;
    }

    private function canonicalName(string $name, string $level): string
    {
        $name = mb_strtolower(str($name)->squish()->toString());
        if ($level === 'province') {
            return match ($name) {
                'jakarta', 'dki jakarta', 'special capital region of jakarta' => 'daerah khusus ibukota jakarta',
                'west java' => 'jawa barat',
                'central java' => 'jawa tengah',
                'east java' => 'jawa timur',
                'yogyakarta', 'special region of yogyakarta' => 'daerah istimewa yogyakarta',
                default => $name,
            };
        }
        if ($level === 'city') {
            return preg_replace(['/^(.+) regency$/', '/^(.+) city$/', '/^kota administrasi /'], ['kabupaten $1', 'kota $1', 'kota '], $name) ?? $name;
        }

        return $name;
    }

    /** @param 'province'|'city'|'district'|'village' $level */
    private function regionName(string $name, string $level): string
    {
        $prefix = match ($level) {
            'province' => 'provinsi',
            'city' => 'kabupaten|kota administrasi|kota',
            'district' => 'kecamatan',
            'village' => 'kelurahan|desa',
        };

        return preg_replace('/^(?:'.$prefix.') /', '', $name) ?? $name;
    }
}
