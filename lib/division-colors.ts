/**
 * Four tints, assigned so that no two neighbouring divisions match.
 * Named after mustard fields, Paharpur terracotta, paddy and indigo.
 */
const MUSTARD = '#dfae3c';
const TERRACOTTA = '#cb7a5a';
const PADDY = '#86b47c';
const INDIGO = '#7d9cc4';

const COLORS: Record<string, string> = {
  BD10: INDIGO, // Barishal
  BD20: TERRACOTTA, // Chattogram
  BD30: MUSTARD, // Dhaka
  BD40: PADDY, // Khulna
  BD45: INDIGO, // Mymensingh
  BD50: TERRACOTTA, // Rajshahi
  BD55: MUSTARD, // Rangpur
  BD60: PADDY, // Sylhet
};

export const divisionColor = (id: string): string => COLORS[id] ?? PADDY;
