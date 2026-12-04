# Cardápio do Zé 2.0

Landing page de cardápio digital feita em React, com quadrados animados. Cada quadrado representa um item do cardápio. Os itens entram na tela com animação escalonada, reagem ao passar o mouse ou tocar, e abrem um modal com os detalhes ao clicar.

## Prévia

Prévia publicada em: https://mkrosz.github.io/cardapio-do-ze-2.0/

Ela é atualizada pelo GitHub Actions a cada push e **não tem backend**. O cardápio vem de um JSON estático (`public/menu.json`).

## Funcionalidades

- Grade de quadrados 1:1 com animação de entrada escalonada e efeito de hover/toque.
- Modal de detalhes com imagem, descrição, ingredientes, alérgenos e preço.
- Filtro por categoria (Pratos, Bebidas, Sobremesas, Porções) e busca textual sem distinção de acentos, com debounce.
- Selos de destaque (Prato do dia, Novidade) e rótulo "Esgotado".
- Seleção de itens e resumo do pedido, salvo no `localStorage` (chave `ze-cart`).
- Compartilhamento do resumo via WhatsApp (link `wa.me`).
- Estados de carregamento (skeleton) e de erro, com botão "Tentar novamente".
- Acessibilidade (WCAG 2.1 AA), design mobile-first e respeito a `prefers-reduced-motion`.

## Stack

- React 18 e TypeScript (modo estrito)
- Vite
- Vitest, React Testing Library e jsdom
- CSS puro (animações apenas com `transform` e `opacity`)

## Instalação

```bash
npm install
```

## Configuração

Copie `.env.example` para `.env` e ajuste os valores:

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `VITE_WHATSAPP_NUMBER` | Número do WhatsApp (com DDI e DDD, só dígitos) que recebe o pedido | `5511999999999` |
| `VITE_MENU_URL` | URL do JSON do cardápio | `BASE_URL` + `menu.json` |

## Execução

```bash
npm run dev      # servidor de desenvolvimento
npm test         # testes (Vitest, sem rede)
npm run build    # gera os arquivos estáticos em dist/
```

O build não fixa `base`. O caminho de publicação é informado na hora do build, e os recursos usam `import.meta.env.BASE_URL`. Isso permite servir o site em um subcaminho, como no GitHub Pages.

## Estrutura

```
public/menu.json          Dados do cardápio
src/types.ts              Tipos (MenuItem, CartLine, LoadState)
src/config.ts             Variáveis de ambiente e assetUrl
src/lib/menu.ts           Validação, fetch, preço, busca e filtros
src/lib/cart.ts           Carrinho, total e mensagem do WhatsApp
src/lib/menu.test.ts      Testes unitários
src/hooks/                useMenu, useCart, useDebounce
src/components/           MenuGrid, Filters, DetailModal, CartSummary, StatusViews
src/App.tsx               Composição da página
src/main.tsx              Ponto de entrada
src/styles.css            Estilos
index.html, vite.config.ts, tsconfig.json, package.json
```

## Esquema do `menu.json`

```json
{
  "items": [
    {
      "id": "feijoada",
      "name": "Feijoada da Casa",
      "category": "Pratos",
      "price": 39.9,
      "description": "Feijoada completa.",
      "ingredients": ["feijão preto", "carne seca"],
      "allergens": [],
      "image": "https://loremflickr.com/600/600/feijoada,food?lock=1",
      "available": true,
      "highlight": "Prato do dia"
    }
  ]
}
```

- `category`: `Pratos`, `Bebidas`, `Sobremesas` ou `Porções`.
- `price`: número, em reais.
- `image`: URL externa do banco de imagens gratuito [LoremFlickr](https://loremflickr.com/), no formato `https://loremflickr.com/600/600/PALAVRAS?lock=N` (palavras-chave em inglês separadas por vírgula; o `lock` fixa a mesma foto para o item). Também aceita caminho relativo (resolvido com `BASE_URL`). Se a imagem não carregar, a interface usa o fallback local `images/placeholder.svg`.
- `highlight` é opcional: `Prato do dia` ou `Novidade`.
- Itens inválidos são ignorados, com `console.warn`.

## Telas

Página única (SPA) com cabeçalho, filtros e busca, grade de itens, modal de detalhes e resumo do pedido. Não há rotas nem API.

## Nota

Este projeto foi gerado por IA (Fábrica de Software) a partir dos requisitos. Ele deve ser revisado antes de ir para produção.
