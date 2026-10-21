// Values two shots must agree on across a cut (MOTION-PLAN 18.1). Numbers marked
// ≈ are the plan's estimates; the shot that owns the measurement reports the
// measured value and the foundation updates it here, so both sides read one constant.
export const DOT_S09_END = {x: 960, y: 540, d: 36}; // S09 f111 = S13 f0 (B2 match, colour swaps)
export const DOT_S15_END = {x: 812, y: 690 - 5.4, d: 24}; // ≈ S15 f107 = S16 f0 (period of `is coming.` + C9 drift)
export const S07_PHONE = {x: 470, y: 600, w: 460}; // E10, S07 → S08 same pixels, C9 phase on the global frame
export const S07_CARD = {x: 900, y: 330, w: 560, h: 300, rot: -4, radius: 24}; // post card, S07 → S08
export const PHONE_HOVER_INDEX = 0; // golden-angle index for the phone in both S07 and S08
