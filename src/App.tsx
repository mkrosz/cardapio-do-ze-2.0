import { useMemo, useState } from 'react';
import type { MenuItem } from './types';
import { useMenu } from './hooks/useMenu';
import { useCart } from './hooks/useCart';
import { useDebounce } from './hooks/useDebounce';
import { filterItems, getCategories } from './lib/menu';
import { Filters } from './components/Filters';
import { MenuGrid } from './components/MenuGrid';
import { DetailModal } from './components/DetailModal';
import { CartSummary } from './components/CartSummary';
import { ErrorView, SkeletonGrid } from './components/StatusViews';

/** Componente raiz: cardápio em grade de quadrados, filtros, detalhes e resumo do pedido. */
function App() {
  const { items, status, reload } = useMenu();
  const { lines, add, changeQty, remove } = useCart();

  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MenuItem | null>(null);

  // A busca só é aplicada depois que o usuário para de digitar
  const debouncedQuery = useDebounce(query, 300);

  const categories = useMemo(() => getCategories(items), [items]);
  const visibleItems = useMemo(
    () => filterItems(items, category, debouncedQuery),
    [items, category, debouncedQuery]
  );

  /** Limpa categoria e busca. */
  const clearFilters = () => {
    setCategory(null);
    setQuery('');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Cardápio do Zé 2.0</h1>
        <p className="app-subtitle">Escolha seus itens e envie o pedido pelo WhatsApp.</p>
      </header>

      <main className="app-main">
        <Filters
          categories={categories}
          active={category}
          onChange={setCategory}
          query={query}
          onQuery={setQuery}
        />

        {status === 'loading' && <SkeletonGrid count={8} />}
        {status === 'error' && <ErrorView onRetry={reload} />}
        {status === 'ready' && (
          <MenuGrid items={visibleItems} onSelect={setSelected} onClear={clearFilters} />
        )}

        <CartSummary lines={lines} items={items} onChangeQty={changeQty} onRemove={remove} />
      </main>

      <DetailModal item={selected} onClose={() => setSelected(null)} onAdd={add} />
    </div>
  );
}

export default App;
