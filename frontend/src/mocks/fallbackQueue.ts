import type { QueueItem } from '../types/recommendation';

const CDN = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample';

export const fallbackQueue: QueueItem[] = [
  {
    position: 1, id: 'vod-001', title: 'Big Buck Bunny', sourceType: 'vod', transition: 'open-app',
    score: 0.92, reason: 'Animação leve e bem-humorada — ótima para relaxar a essa hora.',
    deepLink: 'sintonia://play?provider=local&id=vod-001', mediaUrl: `${CDN}/BigBuckBunny.mp4`,
  },
  {
    position: 2, id: 'ch-001', title: 'Canal Demo · HLS', sourceType: 'broadcast', transition: 'tune',
    score: 0.88, reason: 'Transmissão ao vivo sintonizada direto na sua fila contínua.',
    deepLink: 'sintonia://tune?channel=ch-001', mediaUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    position: 3, id: 'vod-002', title: 'Elephants Dream', sourceType: 'vod', transition: 'open-app',
    score: 0.84, reason: 'Ficção científica surreal — combina com seu gosto por histórias inventivas.',
    deepLink: 'sintonia://play?provider=local&id=vod-002', mediaUrl: `${CDN}/ElephantsDream.mp4`,
  },
  {
    position: 4, id: 'vod-003', title: 'Sintel', sourceType: 'vod', transition: 'open-app',
    score: 0.8, reason: 'Drama de fantasia com jornada emocional — forte candidato para hoje.',
    deepLink: 'sintonia://play?provider=local&id=vod-003', mediaUrl: `${CDN}/Sintel.mp4`,
  },
  {
    position: 5, id: 'vod-004', title: 'Tears of Steel', sourceType: 'vod', transition: 'open-app',
    score: 0.76, reason: 'Ação e ficção científica com efeitos reais — fecha a fila com energia.',
    deepLink: 'sintonia://play?provider=local&id=vod-004', mediaUrl: `${CDN}/TearsOfSteel.mp4`,
  },
];