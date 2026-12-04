import { useEffect, useState } from 'react';

/**
 * Retorna o valor informado somente depois que ele para de mudar
 * pelo tempo de `delay` (em milissegundos). Útil para a busca textual.
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    // Limpa o temporizador anterior quando o valor ou o atraso mudam
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
