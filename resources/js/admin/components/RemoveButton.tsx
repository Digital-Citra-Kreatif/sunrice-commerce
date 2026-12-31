import { t, ui } from '../lib/sunrice';
import { XIcon } from './Icons';

/** The × at the end of a row people can take out of a list; `name` says which row ("Remove Oak shelf"). */
export function RemoveButton({ name, onClick }: { name: string; onClick: () => void }) {
    const { Button } = ui;

    return (
        <Button type="button" size="icon" variant="ghost" className="cm:size-8 cm:shrink-0" title={t('Remove')} aria-label={t('Remove :name', { name })} onClick={onClick}><XIcon /></Button>
    );
}
