export type RoomId = 'living' | 'bedroom' | 'kitchen' | 'terrace';
export type SceneId = 'morning' | 'away' | 'evening' | 'cinema';

export const roomIds: RoomId[] = ['living', 'bedroom', 'kitchen', 'terrace'];
export const sceneIds: SceneId[] = ['morning', 'away', 'evening', 'cinema'];

type Scene = {
  light: number; // lamps, 0..1
  shade: number; // blinds / pergola, 0 open .. 1 closed
  audio: number; // 0..1
  day: number; // daylight through the glass, 0..1
  temp: string;
  sky1: string;
  sky2: string;
  amb1: string;
  amb2: string;
};

export const scenes: Record<SceneId, Scene> = {
  morning: {
    light: 0.15, shade: 0.12, audio: 0.08, day: 0.85, temp: '24',
    sky1: '#8FA3B8', sky2: '#CBD6DE',
    amb1: 'rgba(126,156,186,0.10)', amb2: 'rgba(126,156,186,0.04)',
  },
  away: {
    light: 0, shade: 0.9, audio: 0, day: 0.3, temp: '26',
    sky1: '#3C4152', sky2: '#5C6374',
    amb1: 'rgba(92,99,116,0.08)', amb2: 'rgba(92,99,116,0.03)',
  },
  evening: {
    light: 0.75, shade: 0.45, audio: 0.2, day: 0.16, temp: '23',
    sky1: '#B9691F', sky2: '#E9A159',
    amb1: 'rgba(238,143,43,0.13)', amb2: 'rgba(238,143,43,0.05)',
  },
  cinema: {
    light: 0.12, shade: 0.95, audio: 0.45, day: 0.04, temp: '22',
    sky1: '#12122A', sky2: '#242444',
    amb1: 'rgba(238,143,43,0.05)', amb2: 'rgba(60,60,110,0.10)',
  },
};

export const pct = (n: number) => `${Math.round(n * 100)}%`;
