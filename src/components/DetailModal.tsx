import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { MenuItem } from '../types';
import { assetUrl } from '../config';
import { formatPrice } from '../lib/menu';

interface DetailModalProps {
  /** Item exibido; null mantém o modal fechado. */
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (id: string) => void;
}

/** Modal de detalhes do item, com foco gerenciado e fechamento por Esc, fundo e botão. */
export function DetailModal({ item, onClose, onAdd }: DetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = item !== null;

  // Foco inicial e devolução do foco ao elemento anterior
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [isOpen]);

  if (!item) return null;

  // Mantém o foco dentro do modal ao usar Tab
  const handleTrap = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const titleId = `detail-title-${item.id}`;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        onKeyDown={handleTrap}
      >
        <button
          type="button"
          className="modal-close"
          ref={closeRef}
          onClick={onClose}
          aria-label="Fechar detalhes"
        >
          ×
        </button>
        {item.image && (
          <img
            className="modal-image"
            src={assetUrl(item.image)}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              // Fallback local, sem loop caso o placeholder também falhe
              const placeholder = assetUrl('images/placeholder.svg');
              if (e.currentTarget.src !== new URL(placeholder, document.baseURI).href) {
                e.currentTarget.src = placeholder;
              }
            }}
          />
        )}
        <div className="modal-body">
          {item.highlight && <span className="badge">{item.highlight}</span>}
          <h2 id={titleId} className="modal-title">{item.name}</h2>
          <p className="modal-price">{formatPrice(item.price)}</p>
          {item.description && <p className="modal-description">{item.description}</p>}

          <h3 className="modal-subtitle">Ingredientes</h3>
          {item.ingredients.length > 0 ? (
            <ul className="modal-list">
              {item.ingredients.map((ing) => (
                <li key={ing}>{ing}</li>
              ))}
            </ul>
          ) : (
            <p>Não informado.</p>
          )}

          <h3 className="modal-subtitle">Alérgenos</h3>
          {item.allergens.length > 0 ? (
            <ul className="modal-list">
              {item.allergens.map((al) => (
                <li key={al}>{al}</li>
              ))}
            </ul>
          ) : (
            <p>Nenhum alérgeno informado.</p>
          )}

          <button
            type="button"
            className="btn btn-primary"
            disabled={!item.available}
            onClick={() => onAdd(item.id)}
          >
            {item.available ? 'Adicionar ao pedido' : 'Esgotado'}
          </button>
        </div>
      </div>
    </div>
  );
}
