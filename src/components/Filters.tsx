import { useId } from 'react';

export interface FiltersProps {
  /** Lista de categorias disponíveis (sem "Todos"). */
  categories: string[];
  /** Categoria ativa; string vazia ou null significa "Todos". */
  active: string | null;
  /** Chamado ao escolher uma categoria (null = Todos). */
  onChange: (category: string | null) => void;
  /** Texto atual da busca. */
  query: string;
  /** Chamado ao digitar na busca. */
  onQuery: (query: string) => void;
}

/** Filtros por categoria e campo de busca textual. */
export function Filters({ categories, active, onChange, query, onQuery }: FiltersProps) {
  const searchId = useId();
  const isAll = !active;

  return (
    <section className="filters" aria-label="Filtros do cardápio">
      <div className="filters-search">
        <label className="filters-label" htmlFor={searchId}>
          Buscar itens
        </label>
        <input
          id={searchId}
          className="filters-input"
          type="search"
          value={query}
          placeholder="Ex.: pão, suco, pudim"
          autoComplete="off"
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>

      <div className="filters-categories" role="group" aria-label="Categorias">
        <button
          type="button"
          className={`filter-button${isAll ? ' is-active' : ''}`}
          aria-pressed={isAll}
          onClick={() => onChange(null)}
        >
          Todos
        </button>
        {categories.map((category) => {
          const pressed = active === category;
          return (
            <button
              key={category}
              type="button"
              className={`filter-button${pressed ? ' is-active' : ''}`}
              aria-pressed={pressed}
              onClick={() => onChange(category)}
            >
              {category}
            </button>
          );
        })}
      </div>
    </section>
  );
}
