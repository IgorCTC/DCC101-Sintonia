import type { QueueItem } from '../types/recommendation';

export const fallbackQueue: QueueItem[] = [
  {
    position: 1,
    id: 'vod-001',
    title: 'Big Buck Bunny',
    sourceType: 'vod',
    transition: 'open-app',
    score: 0.85,
    reason: 'Fila de reserva (modo offline)',
    deepLink: 'sintonia://play?provider=local&id=vod-001',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    posterUrl: '/posters/big-buck-bunny.jpg',
  },
  {
    position: 2,
    id: 'ch-001',
    title: 'Canal Aberto Demo',
    sourceType: 'broadcast',
    transition: 'tune',
    score: 0.78,
    reason: 'Fila de reserva (modo offline)',
    deepLink: 'sintonia://tune?channel=ch-001',
    mediaUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    posterUrl: '/posters/channel-demo.jpg',
  },
];