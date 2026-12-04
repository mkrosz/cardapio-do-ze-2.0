import { useCallback, useEffect, useState } from 'react';
import type { CartLine } from '../types';
import {
  addToCart,
  changeQty as changeQtyLines,
  loadCart,
  removeFromCart,
  saveCart,
} from '../lib/cart';

/** Hook da seleção de itens: inicializa com o que está salvo e persiste a cada mudança. */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart());

  // Persiste a seleção sempre que ela mudar.
  useEffect(() => {
    saveCart(lines);
  }, [lines]);

  /** Adiciona uma unidade do item. */
  const add = useCallback((id: string) => {
    setLines((prev) => addToCart(prev, id));
  }, []);

  /** Altera a quantidade (delta positivo ou negativo). */
  const changeQty = useCallback((id: string, delta: number) => {
    setLines((prev) => changeQtyLines(prev, id, delta));
  }, []);

  /** Remove o item da seleção. */
  const remove = useCallback((id: string) => {
    setLines((prev) => removeFromCart(prev, id));
  }, []);

  return { lines, add, changeQty, remove };
}
