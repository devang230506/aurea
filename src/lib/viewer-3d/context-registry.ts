type Listener = (activeOwnerId: string | null) => void;

interface SlotRequest {
  id: string;
  priority: number;
}

let activeSlot: SlotRequest | null = null;
const stack: SlotRequest[] = [];
const listeners = new Set<Listener>();

function notify() {
  const id = activeSlot?.id ?? null;
  listeners.forEach((fn) => fn(id));
}

/**
 * Enforces the 1-WebGL-context-per-page budget.
 * Higher priority (e.g. modal Quick View = 10, inline = 1) yields gracefully when closed.
 */
export function acquireWebGLSlot(id: string, priority = 1): boolean {
  const existingIdx = stack.findIndex((s) => s.id === id);
  if (existingIdx !== -1) stack.splice(existingIdx, 1);
  stack.push({ id, priority });
  stack.sort((a, b) => a.priority - b.priority);

  activeSlot = stack[stack.length - 1] ?? null;
  notify();
  return activeSlot?.id === id;
}

export function releaseWebGLSlot(id: string): void {
  const idx = stack.findIndex((s) => s.id === id);
  if (idx !== -1) stack.splice(idx, 1);
  activeSlot = stack.length > 0 ? stack[stack.length - 1] : null;
  notify();
}

export function getActiveWebGLSlotOwner(): string | null {
  return activeSlot?.id ?? null;
}

export function subscribeWebGLSlot(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
