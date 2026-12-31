import { React, t, ui } from '../lib/sunrice';
import { confirmController, confirmOptions, type ConfirmOptions, type ConfirmRequest } from '../lib/confirm';

export type { ConfirmOptions, ConfirmRequest } from '../lib/confirm';
export type Confirm = (request: ConfirmRequest, defaults?: Partial<ConfirmOptions>) => Promise<boolean>;

/**
 * The element to give the focus back to: the button that asked, or, when a
 * menu item asked (the menu is gone by then), the button that opened the menu.
 */
export function focusOrigin(): HTMLElement | null {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const menu = active?.closest<HTMLElement>('[role="menu"]');
    const trigger = menu?.getAttribute('aria-labelledby');

    return trigger ? document.getElementById(trigger) ?? active : active;
}

/**
 * The SDK runs a callback only on acceptance. Extensions await a boolean
 * even on dismissal, so keep the promise adapter and panel Dialog: `const [confirm, confirmDialog] = useConfirm()`,
 * render `{confirmDialog}`, then `if (await confirm({ title, description,
 * confirmLabel, destructive })) …`. Also takes one string (see confirmOptions).
 * Cancel, Esc and asking again resolve false; a click outside does nothing.
 */
export function useConfirm(): [Confirm, React.ReactNode] {
    const { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } = ui;
    const [open, setOpen] = React.useState(false);
    // Kept after closing, so the words stay while the dialog fades out.
    const [options, setOptions] = React.useState<ConfirmOptions | null>(null);
    const origin = React.useRef<HTMLElement | null>(null);
    const cancelRef = React.useRef<HTMLButtonElement | null>(null);
    const confirmRef = React.useRef<HTMLButtonElement | null>(null);
    const controller = React.useMemo(() => confirmController((next) => {
        setOpen(next !== null);
        if (next) setOptions(next);
    }), []);

    React.useEffect(() => () => controller.settle(false), [controller]);

    const confirm = React.useCallback<Confirm>((request, defaults = {}) => {
        origin.current = focusOrigin();

        return controller.ask(confirmOptions(request, { title: t('Are you sure?'), ...defaults }));
    }, [controller]);

    const describedBy = options?.description ? undefined : { 'aria-describedby': undefined };
    const dialog = (
        <Dialog open={open} onOpenChange={(next: boolean) => { if (!next) controller.settle(false); }}>
            <DialogContent role="alertdialog" showCloseButton={false} data-commerce-confirm="" {...describedBy}
                onInteractOutside={(event: Event) => event.preventDefault()}
                onOpenAutoFocus={(event: Event) => {
                    event.preventDefault();
                    (options?.destructive ? cancelRef : confirmRef).current?.focus();
                }}
                onCloseAutoFocus={(event: Event) => {
                    event.preventDefault();
                    if (origin.current?.isConnected) origin.current.focus();
                }}>
                <DialogHeader className="cm:gap-1.5">
                    <DialogTitle className="cm:leading-snug">{options?.title}</DialogTitle>
                    {options?.description && <DialogDescription>{options.description}</DialogDescription>}
                </DialogHeader>
                <DialogFooter>
                    <Button ref={cancelRef} type="button" variant="outline" onClick={() => controller.settle(false)}>{options?.cancelLabel || t('Cancel')}</Button>
                    <Button ref={confirmRef} type="button" variant={options?.destructive ? 'destructive' : 'default'} onClick={() => controller.settle(true)}>
                        {options?.confirmLabel || t('Continue')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );

    return [confirm, dialog];
}
