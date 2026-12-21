/**
 * Tiny intro state store so the hero can coordinate its entrance with the
 * preloader without prop drilling or hydration mismatches.
 */
type Listener = () => void;

const listeners = new Set<Listener>();
let done = typeof window !== "undefined" ? Boolean((window as unknown as { __lpIntroDone?: boolean }).__lpIntroDone) : false;

export function isIntroDone() {
  return done;
}

export function markIntroDone() {
  if (done) return;
  done = true;
  if (typeof window !== "undefined") {
    (window as unknown as { __lpIntroDone?: boolean }).__lpIntroDone = true;
  }
  listeners.forEach((l) => l());
  listeners.clear();
}

export function onIntroDone(cb: Listener) {
  if (done) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}
