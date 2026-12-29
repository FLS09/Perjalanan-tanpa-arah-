/**
 * Anamorphic handheld camera lens definitions (vertical FOV equivalents for 2.39:1 / 16:9 cinema feel).
 */
export type LensMm = 24 | 35 | 50 | 55;

export const LENS_FOV: Record<LensMm, number> = {
  24: 53,
  35: 38,
  50: 27,
  55: 24.5,
};

export type HandheldMood = 'calm' | 'tense' | 'panic' | 'vehicle';

export interface HandheldOffset {
  px: number;
  py: number;
  rx: number;
  ry: number;
  rz: number;
}

/**
 * Computes zero-allocation organic multi-wave handheld camera sway into target object.
 */
export function sampleHandheld(
  time: number,
  mood: HandheldMood,
  trauma: number,
  out: HandheldOffset,
): void {
  const ampPos = mood === 'panic' ? 0.045 : mood === 'tense' ? 0.02 : mood === 'vehicle' ? 0.028 : 0.014;
  const ampRot = mood === 'panic' ? 0.016 : mood === 'tense' ? 0.008 : mood === 'vehicle' ? 0.009 : 0.005;
  const speed = mood === 'panic' ? 5.8 : mood === 'tense' ? 2.4 : mood === 'vehicle' ? 7.2 : 1.05;

  const t = time * speed;
  const shake = trauma * trauma;

  out.px = (Math.sin(t * 0.9) * 0.6 + Math.sin(t * 2.13) * 0.4) * ampPos + Math.sin(time * 38) * shake * 0.06;
  out.py = (Math.sin(t * 1.17 + 1.2) * 0.7 + Math.cos(t * 2.71) * 0.3) * ampPos + Math.cos(time * 41) * shake * 0.06;
  out.rx = Math.sin(t * 0.73 + 0.4) * ampRot + Math.sin(time * 33) * shake * 0.025;
  out.ry = Math.cos(t * 0.61 + 2.1) * ampRot + Math.cos(time * 29) * shake * 0.022;
  out.rz = Math.sin(t * 0.47) * ampRot * 0.7 + Math.sin(time * 45) * shake * 0.03;
}
