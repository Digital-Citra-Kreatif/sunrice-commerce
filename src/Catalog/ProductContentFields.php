<?php

declare(strict_types=1);

namespace Sunrice\Commerce\Catalog;

/** CMS and store settings definitions for reusable product content. */
final class ProductContentFields
{
    /** @return list<array<string, mixed>> */
    public static function defaults(bool $scoped = false): array
    {
        return [
            ['handle' => 'specifications', 'type' => 'repeater', 'label' => 'Specifications', 'fields' => [
                ['handle' => 'label', 'type' => 'text', 'label' => 'Label', 'width' => 40, 'required' => true],
                ['handle' => 'value', 'type' => 'text', 'label' => 'Value', 'width' => 60, 'required' => true],
            ]],
            ['handle' => 'faq', 'type' => 'repeater', 'label' => 'Questions and answers', 'fields' => [
                ['handle' => 'question', 'type' => 'text', 'label' => 'Question', 'required' => true],
                ['handle' => 'answer', 'type' => 'textarea', 'label' => 'Answer', 'required' => true],
            ]],
            self::visibility('size_guide_visibility', 'Size guide visibility', $scoped ? 'Inherit visibility' : null),
            ['handle' => 'size_guide', 'type' => 'rich_text', 'label' => 'Size guide', 'instructions' => 'Visibility and content can be inherited independently.'],
        ];
    }

    /** @return array<string, mixed> */
    public static function presentation(): array
    {
        return [
            'handle' => 'commerce_presentation', 'type' => 'group', 'label' => 'Display options and video',
            'instructions' => 'Set product-specific visibility. Shared content is managed in Shop → Settings → Catalog.',
            'fields' => [
                self::visibility('specifications_visibility', 'Specifications', 'Show available specifications', false),
                self::visibility('faq_visibility', 'Questions and answers', 'Show available questions', false),
                self::visibility('size_guide_visibility', 'Size guide', 'Inherit visibility'),
                self::sizeGuidePresentation(),
                ['handle' => 'video_source', 'type' => 'select', 'label' => 'Product video', 'width' => 50, 'config' => ['default' => 'none', 'options' => [
                    ['value' => 'none', 'label' => 'No video'],
                    ['value' => 'local', 'label' => 'Media library'],
                    ['value' => 'external', 'label' => 'External link'],
                ]]],
                ['handle' => 'video_file', 'type' => 'media', 'label' => 'Video file', 'config' => ['types' => ['video']],
                    'condition' => ['field' => 'video_source', 'operator' => 'equals', 'value' => 'local']],
                ['handle' => 'video_url', 'type' => 'text', 'label' => 'Video URL',
                    'validation' => ['url:https'],
                    'instructions' => 'YouTube videos play in the product gallery. Other HTTPS links open the external video.',
                    'condition' => ['field' => 'video_source', 'operator' => 'equals', 'value' => 'external']],
                ['handle' => 'video_cover', 'type' => 'media', 'label' => 'Video cover image', 'config' => ['types' => ['image']],
                    'instructions' => 'Optional. Shown before the video plays. Without one: the YouTube thumbnail, or the first product photo.',
                    'condition' => ['field' => 'video_source', 'operator' => 'not_equals', 'value' => 'none']],
            ],
        ];
    }

    /** @return array<string, mixed> */
    public static function sizeGuidePresentation(): array
    {
        return self::display('size_guide_presentation', 'Size guide presentation', true);
    }

    /** @return array<string, mixed> */
    public static function information(): array
    {
        return [
            'handle' => 'commerce_information', 'type' => 'repeater', 'label' => 'Product information',
            'instructions' => 'Add information such as care instructions or materials. Rows appear in storefront order.',
            'fields' => [
                ['handle' => 'title', 'type' => 'text', 'label' => 'Title', 'required' => true, 'width' => 50],
                self::display('presentation', 'Presentation'),
                ['handle' => 'content', 'type' => 'rich_text', 'label' => 'Content', 'required' => true],
            ],
        ];
    }

    /** @return array<string, mixed> */
    private static function display(string $handle, string $label, bool $inherit = false): array
    {
        return ['handle' => $handle, 'type' => 'select', 'label' => $label, 'width' => 50, 'config' => [
            'default' => $inherit ? 'inherit' : 'accordion',
            'options' => [
                ...($inherit ? [['value' => 'inherit', 'label' => 'Use storefront default']] : []),
                ['value' => 'accordion', 'label' => 'Accordion'],
                ['value' => 'popup', 'label' => 'Popup'],
            ],
        ]];
    }

    /** @return array<string, mixed> */
    private static function visibility(string $handle, string $label, ?string $inheritLabel, bool $show = true): array
    {
        return ['handle' => $handle, 'type' => 'select', 'label' => $label, 'width' => 50, 'config' => [
            'default' => $inheritLabel === null ? 'hide' : 'inherit',
            'options' => [
                ...($inheritLabel === null ? [] : [['value' => 'inherit', 'label' => $inheritLabel]]),
                ...($show ? [['value' => 'show', 'label' => 'Show']] : []),
                ['value' => 'hide', 'label' => 'Hide'],
            ],
        ]];
    }
}
