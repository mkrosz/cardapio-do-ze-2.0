/// <reference types="vite/client" />

// Configuração central da aplicação (lida das variáveis de ambiente do Vite).

/** Base do site (ex.: "/cardapio-do-ze-2.0/" no GitHub Pages). Sempre termina com "/". */
const RAW_BASE: string = import.meta.env.BASE_URL || "./";
const BASE_URL: string = RAW_BASE.endsWith("/") ? RAW_BASE : `${RAW_BASE}/`;

/** Verifica se o caminho já é absoluto (http, https, data, blob ou protocolo relativo). */
function isExternal(path: string): boolean {
  return /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(path);
}

/**
 * Converte um caminho relativo (ex.: "images/x.svg") em uma URL
 * prefixada com a BASE_URL. URLs externas são devolvidas sem alteração.
 */
export function assetUrl(path: string): string {
  if (!path) return "";
  if (isExternal(path)) return path;
  // Remove "./" e "/" iniciais para evitar caminhos absolutos a partir da raiz do domínio.
  const clean = path.replace(/^(\.\/|\/)+/, "");
  return `${BASE_URL}${clean}`;
}

/** Número do WhatsApp (somente dígitos, com DDI e DDD). */
const rawNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
export const WHATSAPP_NUMBER: string = rawNumber || "5511999999999";

/** URL do cardápio em JSON: configurável ou o menu.json estático do projeto. */
const rawMenuUrl = String(import.meta.env.VITE_MENU_URL ?? "").trim();
export const MENU_URL: string = rawMenuUrl || `${BASE_URL}menu.json`;
