import type { LevelData } from '../types/level';
import level1 from './seviye-1.json';
import level2 from './seviye-2.json';
import level3 from './seviye-3.json';
import level4 from './seviye-4.json';
import level5 from './seviye-5.json';
import level6 from './seviye-6.json';
import level7 from './seviye-7.json';

export const LEVELS: LevelData[] = [
  level1 as LevelData,
  level2 as LevelData,
  level3 as LevelData,
  level4 as LevelData,
  level5 as LevelData,
  level6 as LevelData,
  level7 as LevelData,
];

export function getLevelById(id: number): LevelData {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
