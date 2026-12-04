// Tipos compartilhados do cardápio do Zé 2.0

/** Categorias válidas dos itens do cardápio. */
export type Category = 'Pratos' | 'Bebidas' | 'Sobremesas' | 'Porções';

/** Selos de destaque opcionais. */
export type Highlight = 'Prato do dia' | 'Novidade';

/** Item do cardápio (mesmos campos de public/menu.json). */
export interface MenuItem {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  ingredients: string[];
  allergens: string[];
  /** Caminho relativo (ex.: images/x.svg) ou URL completa. */
  image: string;
  available: boolean;
  highlight?: Highlight;
}

/** Linha da seleção de itens (resumo do pedido). */
export interface CartLine {
  id: string;
  qty: number;
}

/** Estado de carregamento do cardápio. */
export type LoadState = 'loading' | 'error' | 'ready';
