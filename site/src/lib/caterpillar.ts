// The loading caterpillar: its body is the word itself, then the head. Joint
// positions along the ground, in svg units, shared by the drawing
// (components/Caterpillar.astro) and the movement (scripts/caterpillar.ts).
export const WORD = 'loading';
export const HEAD = 530;
export const GROUND = 184;
export const VIEW = { w: 612, h: 214 };
export const JOINTS = [60, 115, 187, 260, 316, 369, 435, HEAD];
