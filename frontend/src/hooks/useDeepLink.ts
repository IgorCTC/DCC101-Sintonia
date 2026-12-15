import { useCallback } from 'react';
import { useAppStore } from '../store';
//import { parseDeepLink } from '../utils/deepLink';
import type { QueueItem } from '../types/recommendation';

export function useDeepLink() {
  const { setSource, setTransitioning, navigate } = useAppStore();
  
  const navigateToItem = useCallback((item: QueueItem) => {
    setSource(item);
    navigate('watching');        // item selecionado → tela de reprodução
    setTimeout(() => setTransitioning(false), 800);
  }, [setSource, setTransitioning, navigate]);
  
  return { navigateToItem };
}