import { useEffect } from 'react';

const BASE_TITLE = 'Gatekeeper';

/** Keeps the browser tab title in sync with the active page. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : BASE_TITLE;
  }, [title]);
}
