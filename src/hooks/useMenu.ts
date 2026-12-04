import { useCallback, useEffect, useState } from 'react';
import type { LoadState, MenuItem } from '../types';
import { fetchMenu } from '../lib/menu';

/** Resultado do hook useMenu. */
export interface UseMenuResult {
  items: MenuItem[];
  status: LoadState;
  reload: () => void;
}

/**
 * Carrega o cardápio via fetchMenu e expõe o estado de carregamento.
 * Chamar reload() refaz a requisição (útil no botão "Tentar novamente").
 */
export function useMenu(): UseMenuResult {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [status, setStatus] = useState<LoadState>('loading');
  // Contador que dispara uma nova busca quando incrementado
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Evita atualizar o estado após desmontar ou após nova tentativa
    let cancelled = false;
    setStatus('loading');

    fetchMenu()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.warn('Erro ao carregar o cardápio:', error);
        setItems([]);
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return { items, status, reload };
}
