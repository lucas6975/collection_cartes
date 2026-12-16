// La pièce Ulysscoin (image dans public/ulysscoin.webp), à la taille du texte qui l'entoure.
import { cx } from './primitives';

export function Ulysscoin({ className }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}ulysscoin.webp`}
      alt="Ulysscoins"
      draggable={false}
      className={cx(
        'inline-block shrink-0 drop-shadow-sm',
        className?.includes('size-') ? className : cx('size-[1.25em] align-[-0.3em]', className),
      )}
    />
  );
}
