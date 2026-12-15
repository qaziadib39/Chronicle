// Full screen (Fullscreen API). Some browsers refuse it (iPhone Safari): then nothing breaks,
// the button stays hidden, and the title screen suggests "Add to Home Screen" instead.
type FsDoc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => void };
const doc = document as FsDoc;

export const canFullscreen = (): boolean => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
export const isFullscreen = (): boolean => !!(doc.fullscreenElement || doc.webkitFullscreenElement);

/** Must be called from a click or key press. Resolves false if the browser refused. */
export async function enterFullscreen(): Promise<boolean> {
  const el = document.documentElement as FsEl;
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else return false;
    return true;
  } catch { return false; }
}

export function exitFullscreen(): void {
  try { if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => {}); else doc.webkitExitFullscreen?.(); } catch { /* already out */ }
}

/** A small button in the corner of the page to leave or re-enter full screen. */
export function mountFullscreenButton(): void {
  if (!canFullscreen() || document.getElementById('fsbtn')) return;
  const b = document.createElement('button');
  b.id = 'fsbtn'; b.type = 'button';
  const label = () => { b.textContent = isFullscreen() ? '⤡ Leave full screen' : '⤢ Full screen'; };
  b.onclick = () => { if (isFullscreen()) exitFullscreen(); else void enterFullscreen(); b.blur(); };
  document.addEventListener('fullscreenchange', label);
  document.addEventListener('webkitfullscreenchange', label);
  label();
  document.body.append(b);
}
