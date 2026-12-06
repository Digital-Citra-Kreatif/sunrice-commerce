<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Checkout\Actions;

use Illuminate\Support\Collection;
use Sunrice\Commerce\Regions\Countries;
use Sunrice\Commerce\Regions\Geocoding\GeocodedAddress;
use Sunrice\Commerce\Regions\Geocoding\GeocodedArea;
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
        $postcode = $candidate->postalCode;
        if ($country === 'ID') {
            // Matched down to the village even when the form stops at the kecamatan: the village knows the postcode.
            $rows = $candidate->areas !== [] ? $this->areaChain($candidate->areas, true) : $this->fieldChain($candidate, true);
            $postcode ??= $this->regionPostcode($rows);
            if (! $withVillage) {
                unset($rows['village']);
            }
            foreach ($rows as $level => $row) {
                $fields[$level.'_code'] = $row->code;
                $labels[$level] = $row->name;
            }
        } else {
            $fields += array_filter(['city' => $candidate->municipality, 'state' => $candidate->province]);
        }

        return [$fields + array_filter(['line1' => $candidate->street, 'postal_code' => $postcode]), $labels];
    }

    /**
     * The postcode from Commerce's own region data when the provider gave none: the matched village's, else the one
     * postcode every village of the matched kecamatan shares (none when they differ).
     *
     * @param  array<string, Region>  $rows
     */
    private function regionPostcode(array $rows): ?string
    {
        if (isset($rows['village'])) {
            return $rows['village']->postal_code ?: null;
        }
        if (! isset($rows['district'])) {
            return null;
        }
        $codes = Region::query()->active()->where('level', Region::LEVELS['village'])->where('parent_code', $rows['district']->code)
            ->whereNotNull('postal_code')->where('postal_code', '!=', '')->distinct()->limit(2)->pluck('postal_code');

        return $codes->count() === 1 ? (string) $codes->first() : null;
    }

    /**
     * The fixed fields, level by level down the local region tree.
     *
     * @return array<string, Region>
     */
    private function fieldChain(GeocodedAddress $candidate, bool $withVillage): array
    {
        $rows = [];
        $parent = null;
        $names = [$candidate->province, $candidate->municipality, $candidate->district, $candidate->village];
        foreach (Region::LEVELS as $level => $depth) {
            if ($level === 'village' && ! $withVillage) {
                break;
            }
            $name = $names[$depth - 1];
            $row = $name === null ? null : $this->matchRegion($name, $level, $this->children($depth, $parent));
            if ($row === null) {
                break;
            }
            $rows[$level] = $row;
            $parent = $row->code;
        }

        return $rows;
    }

    /**
     * Loosely levelled names (OpenStreetMap): at each level, the one child of the previous match that the
     * names allowed there agree on. A name is used once. A kecamatan the provider left out is recovered
     * from a village name that occurs once in the whole city or regency.
     *
     * @param  list<GeocodedArea>  $areas
     * @return array<string, Region>
     */
    private function areaChain(array $areas, bool $withVillage): array
    {
        $rows = [];
        $parent = null;
        foreach (Region::LEVELS as $level => $depth) {
            if ($level === 'village' && ! $withVillage) {
                break;
            }
            [$row, $used] = $this->agreedArea($areas, $level, $this->children($depth, $parent));
            if ($row === null && $level === 'district' && $parent !== null) {
                // Region codes nest ("32.73.19.1003"): every village of this city or regency.
                $villages = Region::query()->active()->where('level', Region::LEVELS['village'])
                    ->where('parent_code', 'like', $parent.'.%')->get();
                [$village, $used] = $this->agreedArea($areas, 'village', $villages);
                $district = $village === null ? null
                    : Region::query()->active()->where('level', $depth)->where('parent_code', $parent)->find($village->parent_code);
                if ($village !== null && $district instanceof Region) {
                    $rows['district'] = $district;
                    if ($withVillage) {
                        $rows['village'] = $village;
                    }
                }
                break;
            }
            if ($row === null) {
                break;
            }
            $rows[$level] = $row;
            $parent = $row->code;
            $areas = array_values(array_diff_key($areas, $used));
        }

        return $rows;
    }

    /**
     * @param  list<GeocodedArea>  $areas
     * @param  'province'|'city'|'district'|'village'  $level
     * @param  Collection<int, Region>  $regions
     * @return array{Region|null, array<int, true>}
     */
    private function agreedArea(array $areas, string $level, Collection $regions): array
    {
        $found = [];
        $used = [];
        foreach ($areas as $index => $area) {
            if (! in_array($level, $area->levels, true)) {
                continue;
            }
            foreach ($area->names as $name) {
                $row = $this->matchRegion($name, $level, $regions);
                if ($row !== null) {
                    $found[$row->code] = $row;
                    $used[$index] = true;
                    break;
                }
            }
        }

        return count($found) === 1 ? [reset($found), $used] : [null, []];
    }

    /** @return Collection<int, Region> */
    private function children(int $depth, ?string $parent): Collection
    {
        return Region::query()->active()->where('level', $depth)->where('parent_code', $parent)->get();
    }

    /**
     * @param  'province'|'city'|'district'|'village'  $level
     * @param  Collection<int, Region>  $regions
     */
    private function matchRegion(string $name, string $level, Collection $regions): ?Region
    {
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
        // Case, spacing and diacritics don't matter ("Cibeunying Kaler" = "cibeunying kalér").
        $name = mb_strtolower(str($name)->ascii()->squish()->toString());
        if ($level === 'province') {
            return match ($name) {
                'jakarta', 'dki jakarta', 'special capital region of jakarta', 'daerah khusus jakarta', 'dk jakarta' => 'daerah khusus ibukota jakarta',
                'west java' => 'jawa barat',
                'central java' => 'jawa tengah',
                'east java' => 'jawa timur',
                'yogyakarta', 'special region of yogyakarta' => 'daerah istimewa yogyakarta',
                default => $name,
            };
        }
        if ($level === 'city') {
            return preg_replace(['/^(.+) regency$/', '/^(.+) city$/', '/^kota (?:administrasi|adm\.?) /', '/^kab\.? /'], ['kabupaten $1', 'kota $1', 'kota ', 'kabupaten '], $name) ?? $name;
        }

        if ($level === 'district') {
            return preg_replace('/^kec(?:\.\s?|\s)/', 'kecamatan ', $name) ?? $name;
        }

        return preg_replace(['/^kel(?:\.\s?|\s)/', '/^ds(?:\.\s?|\s)/'], ['kelurahan ', 'desa '], $name) ?? $name;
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
