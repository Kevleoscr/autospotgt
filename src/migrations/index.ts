import * as migration_20261127_021659_init from './20261127_021659_init';

export const migrations = [
  {
    up: migration_20261127_021659_init.up,
    down: migration_20261127_021659_init.down,
    name: '20261127_021659_init'
  },
];
