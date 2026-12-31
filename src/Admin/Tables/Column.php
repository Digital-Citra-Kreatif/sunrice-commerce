<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Admin\Tables;

use JsonSerializable;
use Sunrice\Commerce\Admin\AdminWords;

/** A column of a commerce list page: its row key, heading, whether it sorts, and how it shows (text, badge, number: an amount or a quantity, at the right, or datetime: a written time, whose zone the list names once). */
final readonly class Column implements JsonSerializable
{
    public function __construct(
        public string $key,
        public string $label,
        public bool $sortable = false,
        public string $type = 'text',
        /** Long text (a voucher's tiers) wraps instead of pushing the last columns out of view. */
        public bool $wrap = false,
    ) {}

    /** @return array{key: string, label: string, sortable: bool, type: string, wrap?: true} */
    public function jsonSerialize(): array
    {
        // The heading in the panel's language (written in English).
        return ['key' => $this->key, 'label' => AdminWords::say($this->label), 'sortable' => $this->sortable, 'type' => $this->type] + ($this->wrap ? ['wrap' => true] : []);
    }
}
