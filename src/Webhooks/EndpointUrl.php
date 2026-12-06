<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Webhooks;

/**
 * Where a webhook may be sent: a public HTTPS URL. Private, loopback,
 * link-local and reserved addresses are refused (when saving, and again
 * before each delivery, after resolving the host), so an endpoint can't
 * be pointed at the server's own network. `commerce.webhooks.allow_private`
 * lifts that for development.
 */
final class EndpointUrl
{
    private const BLOCKED_IPV4 = [
        '0.0.0.0/8',
        '10.0.0.0/8',
        '100.64.0.0/10',
        '127.0.0.0/8',
        '169.254.0.0/16',
        '172.16.0.0/12',
        '192.0.0.0/24',
        '192.0.2.0/24',
        '192.168.0.0/16',
        '198.18.0.0/15',
        '198.51.100.0/24',
        '203.0.113.0/24',
        '224.0.0.0/4',
        '240.0.0.0/4',
    ];

    private const BLOCKED_IPV6 = [
        '::/96',
        '::ffff:0:0/96',
        '64:ff9b::/96',
        '64:ff9b:1::/48',
        '100::/64',
        '2001::/32',
        '2001:db8::/32',
        '2002::/16',
        'fc00::/7',
        'fe80::/10',
        'ff00::/8',
    ];

    /** @var (\Closure(string): list<string>)|null */
    protected static ?\Closure $resolver = null;

    /** @param  (\Closure(string): list<string>)|null  $resolver */
    public static function resolveUsing(?\Closure $resolver): void
    {
        self::$resolver = $resolver;
    }

    /** Why the URL can't be used, or null when it can. */
    public static function problem(string $url, bool $resolve = true): ?string
    {
        return self::inspect($url, $resolve)['problem'];
    }

    /**
     * Validate a webhook URL and return its normalized host, port and resolved public IPs.
     *
     * @return array{problem: ?string, host: ?string, port: ?int, ips: list<string>}
     */
    public static function inspect(string $url, bool $resolve = true): array
    {
        $fail = fn (string $message): array => ['problem' => $message, 'host' => null, 'port' => null, 'ips' => []];
        $parts = parse_url($url);
        if (! is_array($parts) || ! isset($parts['scheme'], $parts['host']) || isset($parts['user']) || isset($parts['pass'])) {
            return $fail(__('Enter a full URL, like https://example.com/webhooks.'));
        }
        $private = (bool) config('commerce.webhooks.allow_private', false);
        $scheme = strtolower($parts['scheme']);
        if ($scheme !== 'https' && ! ($private && $scheme === 'http')) {
            return $fail(__('Use an https:// URL.'));
        }
        $host = trim(strtolower($parts['host']), '[]');
        $port = isset($parts['port']) ? (int) $parts['port'] : null;
        if ($private) {
            return ['problem' => null, 'host' => $host, 'port' => $port, 'ips' => []];
        }
        // 443, or an unprivileged port (8443…): not another well-known service's (SMTP, SSH…).
        if ($port !== null && $port !== 443 && $port < 1024) {
            return $fail(__('Use port 443, or a port from 1024 up.'));
        }
        if ($host === '' || str_ends_with($host, '.') || $host === 'localhost' || str_ends_with($host, '.localhost')
            || str_ends_with($host, '.local') || str_ends_with($host, '.internal')) {
            return $fail(__('Use a public address, not a local one.'));
        }
        $ips = filter_var($host, FILTER_VALIDATE_IP) !== false ? [$host] : ($resolve ? self::resolve($host) : []);
        if ($resolve && $ips === []) {
            return $fail(__('The host name doesn\'t resolve.'));
        }
        foreach ($ips as $ip) {
            if (! self::isPublicIp($ip)) {
                return $fail(__('Use a public address, not a private or reserved one.'));
            }
        }

        return ['problem' => null, 'host' => $host, 'port' => $port ?? 443, 'ips' => $ips];
    }

    public static function isPublicIp(string $ip): bool
    {
        $bin = @inet_pton($ip);
        if ($bin === false) {
            return false;
        }
        if (strlen($bin) === 16) {
            // Unwrap IPv4-mapped IPv6 (::ffff:0:0/96) and verify the underlying IPv4 address.
            if (str_starts_with($bin, "\x00\x00\x00\x00\x00\x00\x00\x00\x00\x00\xff\xff")) {
                return self::isPublicIpv4(substr($bin, 12, 4));
            }
            foreach (self::BLOCKED_IPV6 as $cidr) {
                if (self::matchesCidr($bin, $cidr)) {
                    return false;
                }
            }

            return filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false;
        }

        return strlen($bin) === 4 && self::isPublicIpv4($bin)
            && filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false;
    }

    protected static function isPublicIpv4(string $bin): bool
    {
        foreach (self::BLOCKED_IPV4 as $cidr) {
            if (self::matchesCidr($bin, $cidr)) {
                return false;
            }
        }

        return true;
    }

    protected static function matchesCidr(string $bin, string $cidr): bool
    {
        [$subnet, $bits] = explode('/', $cidr, 2);
        $subnetBin = @inet_pton($subnet);
        if ($subnetBin === false || strlen($subnetBin) !== strlen($bin)) {
            return false;
        }
        $prefix = (int) $bits;
        $bytes = intdiv($prefix, 8);
        $rem = $prefix % 8;
        if ($bytes > 0 && substr($bin, 0, $bytes) !== substr($subnetBin, 0, $bytes)) {
            return false;
        }
        if ($rem === 0) {
            return true;
        }
        $mask = (0xFF << (8 - $rem)) & 0xFF;

        return (ord($bin[$bytes]) & $mask) === (ord($subnetBin[$bytes]) & $mask);
    }

    /** @return list<string> the host's IPv4 and IPv6 addresses */
    protected static function resolve(string $host): array
    {
        if (self::$resolver !== null) {
            return (self::$resolver)($host);
        }
        $records = @dns_get_record($host, DNS_A | DNS_AAAA) ?: [];
        $ips = [];
        foreach ($records as $record) {
            $ip = $record['ip'] ?? $record['ipv6'] ?? null;
            if (is_string($ip)) {
                $ips[] = $ip;
            }
        }

        return $ips;
    }
}
