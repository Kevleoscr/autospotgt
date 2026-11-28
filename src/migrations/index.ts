import * as migration_20261127_021659_init from './20261127_021659_init';
import * as migration_20261128_170212_add_lead_media from './20261128_170212_add_lead_media';

export const migrations = [
  {
    up: migration_20261127_021659_init.up,
    down: migration_20261127_021659_init.down,
    name: '20261127_021659_init',
  },
  {
    up: migration_20261128_170212_add_lead_media.up,
    down: migration_20261128_170212_add_lead_media.down,
    name: '20261128_170212_add_lead_media'
  },
];
