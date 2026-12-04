import type { CartLine, MenuItem } from '../types';

/** Chave usada no localStorage para persistir a seleção. */
const STORAGE_KEY = 'ze-cart';

/** Quantidade máxima por item, para evitar valores absurdos. */
const MAX_QTY = 99;

/** Formata um número como moeda brasileira (uso interno na mensagem). */
function money(n: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(n);
}

/** Carrega a seleção salva; devolve lista vazia se algo falhar ou estiver inválido. */
export function loadCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const lines: CartLine[] = [];
    for (const entry of parsed) {
      if (typeof entry !== 'object' || entry === null) continue;
      const { id, qty } = entry as Record<string, unknown>;
      if (
        typeof id === 'string' &&
        id !== '' &&
        typeof qty === 'number' &&
        Number.isInteger(qty) &&
        qty > 0
      ) {
        lines.push({ id, qty: Math.min(qty, MAX_QTY) });
      }
    }
    return lines;
  } catch {
    return [];
  }
}

/** Salva a seleção; ignora erros (modo privado, cota cheia etc.). */
export function saveCart(lines: CartLine[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Persistência é opcional: falhas são ignoradas.
  }
}

/** Adiciona uma unidade do item (cria a linha se não existir). */
export function addToCart(lines: CartLine[], id: string): CartLine[] {
  const found = lines.some((l) => l.id === id);
  if (!found) return [...lines, { id, qty: 1 }];
  return lines.map((l) =>
    l.id === id ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l,
  );
}

/** Altera a quantidade; remove a linha se chegar a zero ou menos. */
export function changeQty(
  lines: CartLine[],
  id: string,
  delta: number,
): CartLine[] {
  return lines
    .map((l) =>
      l.id === id ? { ...l, qty: Math.min(l.qty + delta, MAX_QTY) } : l,
    )
    .filter((l) => l.qty > 0);
}

/** Remove a linha do item. */
export function removeFromCart(lines: CartLine[], id: string): CartLine[] {
  return lines.filter((l) => l.id !== id);
}

/** Calcula o total em centavos inteiros e devolve em reais com 2 casas. */
export function cartTotal(lines: CartLine[], items: MenuItem[]): number {
  let cents = 0;
  for (const line of lines) {
    const item = items.find((i) => i.id === line.id);
    if (!item) continue;
    cents += Math.round(item.price * 100) * line.qty;
  }
  return Number((cents / 100).toFixed(2));
}

/** Monta o link wa.me com o resumo do pedido já codificado. */
export function buildWhatsAppUrl(
  lines: CartLine[],
  items: MenuItem[],
  number: string,
): string {
  const rows: string[] = [];
  for (const line of lines) {
    const item = items.find((i) => i.id === line.id);
    if (!item) continue;
    const sub = Number((Math.round(item.price * 100) * line.qty / 100).toFixed(2));
    rows.push(`${line.qty}x ${item.name} - ${money(sub)}`);
  }
  const message = [
    'Olá! Gostaria de consultar este pedido:',
    ...rows,
    `Total: ${money(cartTotal(lines, items))}`,
  ].join('\n');
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
