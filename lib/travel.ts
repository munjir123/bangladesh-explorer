import coxsBazar from '@/data/travel/coxs-bazar.json';
import emergency from '@/data/travel/emergency.json';
import sreemangal from '@/data/travel/sreemangal.json';
import sundarbans from '@/data/travel/sundarbans.json';
import type { CheatSheet, EmergencyNumber } from './types';

/** To add a destination, create its file in data/travel and list it here (see CONTRIBUTING.md). */
export const CHEAT_SHEETS = [coxsBazar, sreemangal, sundarbans] as unknown as CheatSheet[];

export const EMERGENCY_NUMBERS: EmergencyNumber[] = emergency;
