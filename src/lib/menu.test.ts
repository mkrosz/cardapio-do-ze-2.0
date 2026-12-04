import { describe, it, expect, vi, afterEach } from 'vitest';
import type { CartLine, MenuItem } from '../types';
import { validateItems, formatPrice, normalizeText, filterItems, getCategories } from './menu';
import { cartTotal } from './cart';

/** Cria um item válido, permitindo sobrescrever campos. */
function makeItem(overrides: Partial<MenuItem> = {}): MenuItem {
  return {
    id: 'a1',
    name: 'Pão de queijo',
    category: 'Porções',
    price: 12.9,
    description: 'Porção quentinha',
    ingredients: ['queijo', 'polvilho'],
    allergens: ['lactose'],
    image: 'images/pao.svg',
    available: true,
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('validateItems', () => {
  it('aceita array e objeto com items', () => {
    const item = makeItem();
    expect(validateItems([item])).toHaveLength(1);
    expect(validateItems({ items: [item] })).toHaveLength(1);
  });

  it('ignora itens inválidos com console.warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const result = validateItems([
      makeItem(),
      { id: 'x' },
      null,
      makeItem({ id: 'b2', category: 'Outra' as never }),
      makeItem({ id: 'c3', price: -1 }),
    ]);
    expect(result).toHaveLength(1);
    expect(warn).toHaveBeenCalled();
  });

  it('ignora ids duplicados', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(validateItems([makeItem(), makeItem()])).toHaveLength(1);
  });

  it('retorna vazio para formato inesperado', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(validateItems('texto')).toEqual([]);
    expect(validateItems(undefined)).toEqual([]);
  });
});

describe('formatPrice', () => {
  it('formata em reais', () => {
    expect(formatPrice(12.9)).toBe('R$ 12,90');
    expect(formatPrice(0)).toBe('R$ 0,00');
    expect(formatPrice(1234.5)).toBe('R$ 1.234,50');
  });
});

describe('normalizeText', () => {
  it('remove acentos e converte para minúsculo', () => {
    expect(normalizeText('  PÃO de Açúcar ')).toBe('pao de acucar');
  });
});

describe('filterItems', () => {
  const items = [
    makeItem(),
    makeItem({ id: 'b2', name: 'Suco de laranja', category: 'Bebidas', description: 'Natural', ingredients: ['laranja'] }),
    makeItem({ id: 'c3', name: 'Pudim', category: 'Sobremesas', description: 'Doce', ingredients: ['leite'] }),
  ];

  it('"pao" encontra "pão"', () => {
    const result = filterItems(items, null, 'pao');
    expect(result.map((i) => i.id)).toEqual(['a1']);
  });

  it('filtra por categoria', () => {
    expect(filterItems(items, 'Bebidas', '').map((i) => i.id)).toEqual(['b2']);
    expect(filterItems(items, 'Todos', '')).toHaveLength(3);
  });

  it('combina categoria e busca', () => {
    expect(filterItems(items, 'Bebidas', 'pao')).toEqual([]);
  });

  it('lista categorias na ordem padrão', () => {
    expect(getCategories(items)).toEqual(['Bebidas', 'Sobremesas', 'Porções']);
  });
});

describe('cartTotal', () => {
  const items = [makeItem({ id: 'a', price: 0.1 }), makeItem({ id: 'b', price: 0.2 })];

  it('soma sem erro de ponto flutuante', () => {
    const lines: CartLine[] = [
      { id: 'a', qty: 1 },
      { id: 'b', qty: 1 },
    ];
    expect(cartTotal(lines, items)).toBe(0.3);
  });

  it('multiplica por quantidade e ignora ids desconhecidos', () => {
    const lines: CartLine[] = [
      { id: 'a', qty: 3 },
      { id: 'zzz', qty: 5 },
    ];
    expect(cartTotal(lines, items)).toBe(0.3);
  });

  it('retorna 0 para carrinho vazio', () => {
    expect(cartTotal([], items)).toBe(0);
  });
});
