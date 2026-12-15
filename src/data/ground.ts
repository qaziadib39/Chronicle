// How many loose things may glow on the ground in one place at once (v0.13, tester bug: too many things
// to pick up felt overwhelming). Rules in systems/ground.ts. Things an active quest points at always
// show, even past this number; everything else waits its turn.
export const LOOSE_MAX = 5;
