<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

use Dom\Element;
use Dom\HTMLDocument;

/** Tidies tables in product rich text (size guides, information blocks). */
final class HtmlTables
{
    /**
     * Drops columns whose body cells are all empty (a "Notes" column nobody filled in), header cell
     * included. Tables with merged cells, column groups or nested tables are left alone, and HTML
     * without such a column is returned unchanged.
     */
    public static function withoutEmptyColumns(string $html): string
    {
        if (stripos($html, '<table') === false) {
            return $html;
        }

        $document = HTMLDocument::createEmpty();
        $root = $document->createElement('div');
        $document->appendChild($root);
        $root->innerHTML = $html;

        $changed = false;
        foreach ($root->querySelectorAll('table') as $table) {
            $changed = self::stripTable($table) || $changed;
        }

        return $changed ? $root->innerHTML : $html;
    }

    private static function stripTable(Element $table): bool
    {
        if ($table->querySelector('table, colgroup, col, [colspan]:not([colspan="1"]), [rowspan]:not([rowspan="1"])') !== null) {
            return false;
        }

        /** @var list<array<int, Element>> $rows */
        $rows = [];
        foreach ($table->querySelectorAll('tr') as $row) {
            $rows[] = array_values(iterator_to_array($row->querySelectorAll('td, th') /* nested tables are skipped above */));
        }

        $width = max(array_map(count(...), $rows) ?: [0]);
        $empty = [];
        for ($column = 0; $column < $width; $column++) {
            $bodyCells = 0;
            $filled = false;
            foreach ($rows as $cells) {
                $cell = $cells[$column] ?? null;
                if ($cell === null || $cell->localName !== 'td') {
                    continue;
                }
                $bodyCells++;
                $filled = $filled || ! self::blank($cell);
            }
            if ($bodyCells > 0 && ! $filled) {
                $empty[] = $column;
            }
        }

        if ($empty === [] || count($empty) === $width) {
            return false;
        }

        foreach ($rows as $cells) {
            foreach ($empty as $column) {
                if (isset($cells[$column])) {
                    $cells[$column]->remove();
                }
            }
        }

        return true;
    }

    private static function blank(Element $cell): bool
    {
        $text = str_replace("\u{00A0}", ' ', (string) $cell->textContent);

        return trim($text) === '' && $cell->querySelector('img, svg, video, iframe, picture, input, a') === null;
    }
}
