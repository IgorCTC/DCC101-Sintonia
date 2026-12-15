import { useEffect } from 'react';
import { ContentFeed } from '../components/feed/ContentFeed';
import { TopBar } from '../components/navigation/TopBar';
import { useRecommendation } from '../hooks/useRecommendation';
import { useAppStore } from '../store';

export function Home() {
  const { activeProfile, moodOverride } = useAppStore();
  const { loadQueue } = useRecommendation();

  // Gatilhos t1 e t2 do Diagrama 9
  useEffect(() => {
    if (activeProfile) {
      loadQueue(moodOverride ?? undefined);
    }
  }, [activeProfile?.id, moodOverride]);

  return (
    <div className="relative z-10">
      <TopBar />
      <main className="mt-4">
        <ContentFeed />
      </main>
    </div>
  );
}