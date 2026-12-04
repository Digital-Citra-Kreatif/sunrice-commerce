<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Cart;

/**
 * A message about one cart line, shown under that line's quantity (cart page and drawer) rather
 * than at the top of the page. Flashed to the session as `commerce.line` for the next page.
 */
final readonly class LineFeedback
{
    public const SESSION_KEY = 'commerce.line';

    public function __construct(public int $item, public string $message, public string $code = 'invalid', public bool $error = false) {}

    public static function fromSession(): ?self
    {
        $data = session(self::SESSION_KEY);

        return is_array($data) && isset($data['item'], $data['message'])
            ? new self((int) $data['item'], (string) $data['message'], (string) ($data['code'] ?? 'invalid'), (bool) ($data['error'] ?? false))
            : null;
    }

    /** @return array{item: int, message: string, code: string, error: bool} */
    public function toArray(): array
    {
        return ['item' => $this->item, 'message' => $this->message, 'code' => $this->code, 'error' => $this->error];
    }
}
