/**
 * What the admin's confirm dialog (components/ConfirmDialog.tsx) asks, and
 * the promise behind it. Kept free of the panel's runtime so tests can run it.
 */
export interface ConfirmOptions {
    /** The question ("Move this order to the trash?"). */
    title: string;
    /** What happens, in one sentence ("You can restore it from the trash."). */
    description?: string | null;
    /** The confirm button names the action ("Move to trash"); "Continue" otherwise. */
    confirmLabel?: string | null;
    /** The cancel button; "Cancel" otherwise. */
    cancelLabel?: string | null;
    /** Red confirm button, and Cancel takes the focus. */
    destructive?: boolean;
}

/**
 * A confirmation as callers give it: the options, or one string (a server
 * prop such as a bulk action's `confirm`). A string's first question is the
 * title and the rest the description ("Delete \"X\"? Its results go too.").
 */
export type ConfirmRequest = string | ConfirmOptions;

export function confirmOptions(request: ConfirmRequest, defaults: Partial<ConfirmOptions> = {}): ConfirmOptions {
    if (typeof request !== 'string') {
        return { ...defaults, ...request, title: request.title || defaults.title || '' };
    }
    const text = request.trim();
    const split = /^([^?]+\?)\s+(\S[\s\S]*)$/.exec(text);

    if (split) {
        return { ...defaults, title: split[1], description: split[2] };
    }

    // One question is the title; a statement goes under the default title ("Are you sure?").
    return text.endsWith('?') || !defaults.title
        ? { ...defaults, title: text, description: defaults.description ?? null }
        : { ...defaults, title: defaults.title, description: text };
}

/**
 * The open question: `ask` shows it and resolves true (confirmed) or false
 * (Cancel, Esc, or another question asked in its place).
 */
export function confirmController(show: (options: ConfirmOptions | null) => void) {
    let answer: ((confirmed: boolean) => void) | null = null;

    return {
        ask(options: ConfirmOptions): Promise<boolean> {
            const previous = answer;
            answer = null;
            previous?.(false);

            return new Promise<boolean>((resolve) => {
                answer = resolve;
                show(options);
            });
        },
        settle(confirmed: boolean): void {
            const resolve = answer;
            answer = null;
            show(null);
            resolve?.(confirmed);
        },
        get pending(): boolean {
            return answer !== null;
        },
    };
}
