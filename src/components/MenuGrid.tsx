import type { CSSProperties } from 'react';
import type { MenuItem } from '../types';
import { assetUrl } from '../config';
import { formatPrice } from '../lib/menu';

/** Intervalo entre as animações de entrada (ms). */
const STAGGER_MS = 50;
/** Atraso máximo da animação de entrada (ms). */
const MAX_DELAY_MS = 1000;

interface MenuTileProps {
  item: MenuItem;
  index: number;
  onSelect: (item: MenuItem) => void;
}

/** Quadrado individual do cardápio (botão 1:1). */
export function MenuTile({ item, index, onSelect }: MenuTileProps) {
  const delay = Math.min(index * STAGGER_MS, MAX_DELAY_MS);
  const style: CSSProperties = { animationDelay: `${delay}ms` };
  const label = `${item.name}, ${formatPrice(item.price)}${item.available ? '' : ', esgotado'}`;

  return (
    <li className="menu-grid-cell">
      <button
        type="button"
        className={`menu-tile${item.available ? '' : ' menu-tile-unavailable'}`}
        style={style}
        onClick={() => onSelect(item)}
        aria-label={label}
      >
        {item.image && (
          <img
            className="menu-tile-image"
            src={assetUrl(item.image)}
            alt={item.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(event) => {
              // Usa a imagem local se a externa falhar, sem repetir o erro em loop.
              const fallback = assetUrl('images/placeholder.svg');
              if (event.currentTarget.src !== fallback && !event.currentTarget.src.endsWith('images/placeholder.svg')) {
                event.currentTarget.src = fallback;
              }
            }}
          />
        )}
        {item.highlight && <span className="badge badge-highlight">{item.highlight}</span>}
        {!item.available && <span className="badge badge-soldout">Esgotado</span>}
        <span className="menu-tile-info" aria-hidden="true">
          <span className="menu-tile-name">{item.name}</span>
          <span className="menu-tile-price">{formatPrice(item.price)}</span>
        </span>
      </button>
    </li>
  );
}

interface MenuGridProps {
  items: MenuItem[];
  onSelect: (item: MenuItem) => void;
  /** Limpa filtros/busca quando nada é encontrado. */
  onClear?: () => void;
}

/** Grade de itens do cardápio. */
export function MenuGrid({ items, onSelect, onClear }: MenuGridProps) {
  if (items.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p>Nenhum item encontrado</p>
        {onClear && (
          <button type="button" className="btn" onClick={onClear}>
            Limpar filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="menu-grid">
      {items.map((item, index) => (
        <MenuTile key={item.id} item={item} index={index} onSelect={onSelect} />
      ))}
    </ul>
  );
}
