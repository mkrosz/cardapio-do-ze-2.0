import React from 'react';

/** Propriedades do SkeletonGrid. */
export interface SkeletonGridProps {
  /** Quantidade de quadrados de carregamento (padrão 8). */
  count?: number;
}

/** Grade de quadrados animados exibida enquanto o cardápio carrega. */
export function SkeletonGrid({ count = 8 }: SkeletonGridProps) {
  const total = Number.isFinite(count) && count > 0 ? Math.min(Math.floor(count), 24) : 8;
  return (
    <div className="menu-grid skeleton-grid" role="status" aria-live="polite" aria-busy="true">
      <span className="visually-hidden">Carregando cardápio…</span>
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className="skeleton-tile" aria-hidden="true" />
      ))}
    </div>
  );
}

/** Propriedades do ErrorView. */
export interface ErrorViewProps {
  /** Chamada ao clicar em "Tentar novamente". */
  onRetry: () => void;
}

/** Mensagem de erro amigável com botão para tentar novamente. */
export function ErrorView({ onRetry }: ErrorViewProps) {
  return (
    <div className="status-view error-view" role="alert">
      <p className="status-message">
        Não foi possível carregar o cardápio. Verifique sua conexão e tente novamente.
      </p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Tentar novamente
      </button>
    </div>
  );
}
