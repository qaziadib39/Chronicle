// Fast travel rules: which places you can reach, what it costs, how much game time passes, where
// you arrive and whether something happens on the way. Pure apart from mutating the given state.
import { ROUTES, PLACES, EVENT_CHANCE, type Route, type RouteEvent } from '../data/travel';
import type { State } from '../state';
import { spend } from './economy';
import { applyEffects, type Notice } from './rewards';

export interface Journey {
  route: Route;
  from: string;
  to: string;
  /** False when working your passage: free, and twice as long. */
  paid: boolean;
  cost: number;
  hours: number;
  /** The clock (minutes after midnight) when you arrive. */
  clock: number;
  arrive: [number, number];
  event: RouteEvent | null;
}

export const routeBetween = (a: string, b: string): Route | undefined =>
  ROUTES.find((r) => r.ends.includes(a) && r.ends.includes(b) && a !== b);

const seenFlag = (e: RouteEvent) => 'tev_' + e.id;

/**
 * Plans a journey, or says why not. `roll` is a number in [0, 1) that decides whether an event
 * happens (pass Math.random() in the game, a fixed number in tests).
 */
export function planJourney(s: State, from: string, to: string, paid: boolean, roll: number): Journey | { why: string } {
  if (from === to) return { why: 'You are already here.' };
  const route = routeBetween(from, to);
  if (!route || !PLACES[to]) return { why: 'There is no route there.' };
  if (!s.flags['visited_' + to]) return { why: `You have not been to ${PLACES[to].town} yet. ${PLACES[to].onFoot}` };
  const cost = paid ? route.cost : 0;
  if (s.coins < cost) return { why: `You need ${cost} coins for a passage. You can work your passage for free instead.` };
  const hours = paid ? route.hours : route.hours * 2;
  const fresh = route.events.filter((e) => !s.flags[seenFlag(e)]);
  const event = roll < EVENT_CHANCE && fresh.length ? fresh[Math.floor((roll / EVENT_CHANCE) * fresh.length)] : null;
  return { route, from, to, paid, cost, hours, clock: (s.clock + hours * 60) % 1440, arrive: route.arrive[to], event };
}

/** Makes the journey: pays, moves the clock and the player. The event, if any, is taken separately. */
export function takeJourney(s: State, j: Journey): void {
  if (!spend(s, j.cost)) throw new Error('takeJourney: cannot pay; plan again');
  s.clock = j.clock;
  s.area = j.to;
  if (j.event) s.flags[seenFlag(j.event)] = true;
}

/** The player said yes to the event's choice. Saying no costs nothing and changes nothing. */
export function acceptEvent(s: State, e: RouteEvent): Notice[] {
  return applyEffects(e.effects, s);
}
