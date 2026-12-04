import type { CartLine, MenuItem } from '../types';
import { WHATSAPP_NUMBER } from '../config';
import { formatPrice } from '../lib/menu';
import { buildWhatsAppUrl, cartTotal } from '../lib/cart';

interface CartSummaryProps {
  lines: CartLine[];
  items: MenuItem[];
  onChangeQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

/** Resumo do pedido para consulta, com envio do resumo via WhatsApp. */
export function CartSummary({ lines, items, onChangeQty, onRemove }: CartSummaryProps) {
  // Mantém apenas linhas cujo item ainda existe no cardápio
  const rows = lines
    .map((line) => ({ line, item: items.find((i) => i.id === line.id) }))
    .filter((r): r is { line: CartLine; item: MenuItem } => r.item !== undefined);

  const validLines = rows.map((r) => r.line);
  const isEmpty = rows.length === 0;
  const total = cartTotal(validLines, items);

  return (
    <section className="cart-summary" aria-labelledby="cart-title">
      <h2 id="cart-title" className="cart-title">
        Resumo do pedido
      </h2>

      {isEmpty ? (
        <p className="cart-empty">Nenhum item selecionado.</p>
      ) : (
        <ul className="cart-list">
          {rows.map(({ line, item }) => (
            <li key={line.id} className="cart-line">
              <span className="cart-line-name">{item.name}</span>
              <div className="cart-line-controls">
                <button
                  type="button"
                  className="cart-btn"
                  onClick={() => onChangeQty(line.id, -1)}
                  aria-label={`Diminuir quantidade de ${item.name}`}
                >
                  −
                </button>
                <span className="cart-qty" aria-label={`Quantidade: ${line.qty}`}>
                  {line.qty}
                </span>
                <button
                  type="button"
                  className="cart-btn"
                  onClick={() => onChangeQty(line.id, 1)}
                  aria-label={`Aumentar quantidade de ${item.name}`}
                >
                  +
                </button>
                <span className="cart-line-price">
                  {formatPrice(Number(((Math.round(item.price * 100) * line.qty) / 100).toFixed(2)))}
                </span>
                <button
                  type="button"
                  className="cart-btn cart-remove"
                  onClick={() => onRemove(line.id)}
                  aria-label={`Remover ${item.name}`}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="cart-total">
        Subtotal: <strong>{formatPrice(total)}</strong>
      </p>

      {isEmpty ? (
        <button type="button" className="whatsapp-btn" disabled>
          Enviar pelo WhatsApp
        </button>
      ) : (
        <a
          className="whatsapp-btn"
          href={buildWhatsAppUrl(validLines, items, WHATSAPP_NUMBER)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Enviar pelo WhatsApp
        </a>
      )}
    </section>
  );
}
