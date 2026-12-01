<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Starters;

use InvalidArgumentException;

/** Import commands registered by installed starter packages. */
class StarterRegistry
{
    /** @var array<string, string> */
    protected array $commands = [];

    public function register(string $slug, string $command): void
    {
        if (! preg_match('/\A[a-z][a-z0-9]*(?:-[a-z0-9]+)*\z/', $slug)) {
            throw new InvalidArgumentException("Invalid Commerce starter slug: {$slug}");
        }
        if (isset($this->commands[$slug])) {
            throw new InvalidArgumentException("Commerce starter [{$slug}] is already registered.");
        }

        $this->commands[$slug] = $command;
    }

    public function command(string $slug): ?string
    {
        return $this->commands[$slug] ?? null;
    }

    /** @return list<string> */
    public function slugs(): array
    {
        return array_keys($this->commands);
    }
}
