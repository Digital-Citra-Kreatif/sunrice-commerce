<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Regions\Geocoding;

use Illuminate\Support\Facades\Http;
use Psr\Http\Message\ResponseInterface;
use RuntimeException;
use SensitiveParameter;
use Sunrice\Commerce\Contracts\ReverseGeocoder;
use Sunrice\Commerce\Regions\Countries;
use Throwable;

final class PeliasReverseGeocoder implements ReverseGeocoder
{
    private const MAX_BYTES = 65536;

    private const MAX_RESULTS = 5;

    public function available(): bool
    {
        return $this->endpoint() !== null;
    }

    public function reverse(
        #[SensitiveParameter] float $latitude,
        #[SensitiveParameter] float $longitude,
        #[SensitiveParameter] float $accuracy,
    ): ?array {
        $endpoint = $this->endpoint();
        if ($endpoint === null) {
            return null;
        }

        if (! is_finite($latitude) || abs($latitude) > 90 || ! is_finite($longitude) || abs($longitude) > 180
            || ! is_finite($accuracy) || $accuracy < 0 || $accuracy > 100) {
            return [];
        }

        $radius = min(0.1, max(0.02, $accuracy / 1000));
        try {
            $request = Http::acceptJson()->withHeader('Accept-Encoding', 'identity')->connectTimeout(2)->timeout(4)->withoutRedirecting()->withOptions([
                'decode_content' => false,
                'on_headers' => static function (ResponseInterface $response): void {
                    if ((float) $response->getHeaderLine('Content-Length') > self::MAX_BYTES) {
                        throw new RuntimeException('Geocoder response too large');
                    }
                },
                'progress' => static function (int $total, int $downloaded): void {
                    if ($downloaded > self::MAX_BYTES) {
                        throw new RuntimeException('Geocoder response too large');
                    }
                },
            ]);
            $token = config('commerce.address_autofill.pelias_token');
            if (is_string($token) && $token !== '') {
                $request->withToken($token);
            }

            $response = $request->get($endpoint, [
                'point.lat' => round($latitude, 5),
                'point.lon' => round($longitude, 5),
                'boundary.circle.radius' => $radius,
                'layers' => 'address,street',
                'size' => self::MAX_RESULTS,
            ]);
            if (! $response->successful() || strlen($response->body()) > self::MAX_BYTES) {
                return null;
            }

            $features = $response->json('features');
            if (! is_array($features) || ! array_is_list($features) || count($features) > self::MAX_RESULTS) {
                return null;
            }

            $matches = [];
            foreach ($features as $feature) {
                $match = $this->address(data_get($feature, 'properties'), $radius);
                if ($match !== null) {
                    $matches[] = $match;
                }
            }

            return $matches;
        } catch (Throwable) {
            // Transport and decoder exceptions can carry the upstream URL or body.
            return null;
        }
    }

    private function endpoint(): ?string
    {
        $endpoint = config('commerce.address_autofill.pelias_url');
        if (! is_string($endpoint) || filter_var($endpoint, FILTER_VALIDATE_URL) === false) {
            return null;
        }
        $url = parse_url($endpoint);
        if (! is_array($url) || isset($url['user']) || isset($url['pass']) || isset($url['query']) || isset($url['fragment'])) {
            return null;
        }
        if ($url['scheme'] === 'https'
            || ($url['scheme'] === 'http' && app()->environment('local', 'testing') && in_array($url['host'], ['localhost', '127.0.0.1', '[::1]'], true))) {
            return $endpoint;
        }

        return null;
    }

    private function address(mixed $properties, float $radius): ?GeocodedAddress
    {
        if (! is_array($properties) || ! in_array($properties['layer'] ?? null, ['address', 'street'], true)) {
            return null;
        }
        $confidence = $properties['confidence'] ?? null;
        $distance = $properties['distance'] ?? null;
        if ((! is_int($confidence) && ! is_float($confidence)) || $confidence < 0.8 || $confidence > 1
            || (! is_int($distance) && ! is_float($distance)) || $distance < 0 || $distance > $radius) {
            return null;
        }

        $country = Countries::alpha2($this->field($properties, 'country_a', 3) ?? '');
        if ($country === null) {
            // A plausible candidate with unknown geography must not endorse the other candidates.
            return new GeocodedAddress('');
        }

        $street = $properties['layer'] === 'street' ? 'name' : 'street';

        return new GeocodedAddress(
            country: $country,
            province: $this->field($properties, 'region'),
            municipality: $country === 'ID'
                ? $this->field($properties, 'county') ?? $this->field($properties, 'locality')
                : $this->field($properties, 'locality'),
            district: $this->field($properties, 'localadmin'),
            village: $this->field($properties, 'neighbourhood'),
            street: $this->field($properties, $street, 255),
            postalCode: $this->field($properties, 'postalcode', 12),
        );
    }

    /** @param array<mixed> $properties */
    private function field(array $properties, string $key, int $max = 120): ?string
    {
        $value = $properties[$key] ?? null;
        if (! is_string($value) || preg_match('/[\p{Cc}\p{Cf}]/u', $value) !== 0) {
            return null;
        }
        $value = trim($value);

        return $value !== '' && mb_strlen($value) <= $max ? $value : null;
    }
}
