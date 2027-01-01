import coxsBazar from '@/data/travel/coxs-bazar.json';
import emergency from '@/data/travel/emergency.json';
import jaflongRatargul from '@/data/travel/jaflong-ratargul.json';
import kuakata from '@/data/travel/kuakata.json';
import paharpur from '@/data/travel/paharpur.json';
import saintMartins from '@/data/travel/saint-martins.json';
import sixtyDomeMosque from '@/data/travel/sixty-dome-mosque.json';
import sonargaon from '@/data/travel/sonargaon.json';
import sreemangal from '@/data/travel/sreemangal.json';
import sundarbans from '@/data/travel/sundarbans.json';
import type { CheatSheet, EmergencyNumber } from './types';

/** To add a destination, create its file in data/travel and list it here (see CONTRIBUTING.md). */
export const CHEAT_SHEETS = [
  coxsBazar,
  saintMartins,
  sundarbans,
  sreemangal,
  jaflongRatargul,
  kuakata,
  sonargaon,
  paharpur,
  sixtyDomeMosque,
] as unknown as CheatSheet[];

export const EMERGENCY_NUMBERS: EmergencyNumber[] = emergency;
