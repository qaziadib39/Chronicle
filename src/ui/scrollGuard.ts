// Stops the game keys from scrolling anything the player isn't reading (v0.11). The page itself no
// longer scrolls (index.html), but Safari and Chrome still move a focused button, the frame or the
// title screen with the arrow keys and Space. Typing and panels that scroll are left alone.

/** Keys that move or act in the game and that a browser would otherwise use to scroll or click. */
export const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar', 'PageUp', 'PageDown', 'Home', 'End']);

export interface KeyTarget { tag: string; editable: boolean; inPanel: boolean }

/** Keys the game reads during play (GameScene.addKeys). Phaser stops their scrolling itself, after reading them. */
export const GAME_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar']);

/**
 * True when the browser's own handling of this key should be blocked.
 * `gameHasKeys`: the game's keyboard is on. Phaser ignores any key event that is already
 * default-prevented, so blocking a game key here first would stop the player moving (v0.12 fix).
 */
export const shouldBlockScroll = (key: string, t: KeyTarget, gameHasKeys = false): boolean =>
  SCROLL_KEYS.has(key) && !(gameHasKeys && GAME_KEYS.has(key)) && !t.editable && !t.inPanel && !['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tag);

let gameHasKeys: () => boolean = () => false;
/** The game scene says when its keyboard is on (it is off while a card or panel is open). */
export function letGameHandleKeys(isOn: () => boolean): void { gameHasKeys = isOn; }

/** Panels that scroll on their own and where keys should keep working: the open card, side panels, the title screen, the dev panel. */
const PANEL = '.side-panel, #title, #devpanel, [role="dialog"]';
const modalOpen = () => document.getElementById('modal')?.style.display === 'flex';

export function installScrollGuard(): void {
  document.addEventListener('keydown', (e) => {
    const el = e.target instanceof HTMLElement ? e.target : document.body;
    const t: KeyTarget = { tag: el.tagName, editable: el.isContentEditable, inPanel: modalOpen() || !!el.closest(PANEL) };
    if (shouldBlockScroll(e.key, t, gameHasKeys())) e.preventDefault();
  });
}
