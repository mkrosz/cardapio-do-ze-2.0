import type { Category, Highlight, MenuItem } from '../types';
import { MENU_URL } from '../config';

/** Categorias aceitas no cardápio. */
const VALID_CATEGORIES: readonly Category[] = ['Pratos', 'Bebidas', 'Sobremesas', 'Porções'];

/** Selos de destaque aceitos. */
const VALID_HIGHLIGHTS: readonly Highlight[] = ['Prato do dia', 'Novidade'];

/** Verifica se o valor é um array apenas de strings. */
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === 'string');
}

/** Converte um objeto desconhecido em MenuItem, ou retorna null se for inválido. */
function parseItem(raw: unknown): MenuItem | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;

  if (typeof r.id !== 'string' || r.id.trim() === '') return null;
  if (typeof r.name !== 'string' || r.name.trim() === '') return null;
  if (typeof r.category !== 'string' || !VALID_CATEGORIES.includes(r.category as Category)) return null;
  if (typeof r.price !== 'number' || !Number.isFinite(r.price) || r.price < 0) return null;
  if (typeof r.available !== 'boolean') return null;

  const item: MenuItem = {
    id: r.id,
    name: r.name,
    category: r.category as Category,
    price: r.price,
    description: typeof r.description === 'string' ? r.description : '',
    ingredients: isStringArray(r.ingredients) ? r.ingredients : [],
    allergens: isStringArray(r.allergens) ? r.allergens : [],
    image: typeof r.image === 'string' ? r.image : '',
    available: r.available,
  };

  if (typeof r.highlight === 'string' && VALID_HIGHLIGHTS.includes(r.highlight as Highlight)) {
    item.highlight = r.highlight as Highlight;
  }
  return item;
}

/**
 * Valida os dados brutos. Aceita um array ou um objeto { items: [...] }.
 * Itens inválidos (ou ids duplicados) são ignorados com console.warn.
 */
export function validateItems(raw: unknown): MenuItem[] {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'object' && raw !== null && Array.isArray((raw as { items?: unknown }).items)) {
    list = (raw as { items: unknown[] }).items;
  } else {
    console.warn('Cardápio inválido: formato inesperado.');
    return [];
  }

  const result: MenuItem[] = [];
  const seen = new Set<string>();
  list.forEach((entry, index) => {
    const item = parseItem(entry);
    if (!item) {
      console.warn(`Item inválido ignorado na posição ${index}.`);
      return;
    }
    if (seen.has(item.id)) {
      console.warn(`Item com id duplicado ignorado: ${item.id}`);
      return;
    }
    seen.add(item.id);
    result.push(item);
  });
  return result;
}

/** Busca o cardápio e valida. Lança erro se a requisição falhar. */
export async function fetchMenu(): Promise<MenuItem[]> {
  const response = await fetch(MENU_URL);
  if (!response.ok) {
    throw new Error(`Falha ao carregar o cardápio (HTTP ${response.status}).`);
  }
  const data: unknown = await response.json();
  return validateItems(data);
}

/** Formata um número como moeda brasileira (R$ 0,00). */
export function formatPrice(n: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
    .format(n)
    .replace(/\u00a0/g, ' ');
}

/** Remove acentos, converte para minúsculas e apara espaços. */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Filtra por categoria (null/'Todos' = todas) e por busca textual. */
export function filterItems(items: MenuItem[], category: string | null, query: string): MenuItem[] {
  const q = normalizeText(query);
  const all = !category || category === 'Todos';
  return items.filter((item) => {
    if (!all && item.category !== category) return false;
    if (!q) return true;
    const haystack = normalizeText(
      [item.name, item.description, item.category, ...item.ingredients].join(' ')
    );
    return haystack.includes(q);
  });
}

/** Lista as categorias presentes, na ordem padrão do cardápio. */
export function getCategories(items: MenuItem[]): string[] {
  const present = new Set<string>(items.map((i) => i.category));
  return VALID_CATEGORIES.filter((c) => present.has(c));
}
