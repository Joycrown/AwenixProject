import { useSyncExternalStore } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

// The browser offers this once, early on, so it is caught here (imported by main.tsx)
let promptEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

const update = (event: InstallPromptEvent | null) => {
  promptEvent = event;
  listeners.forEach((listener) => listener());
};

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  update(event as InstallPromptEvent);
});
window.addEventListener("appinstalled", () => update(null));

const install = () => {
  promptEvent?.prompt();
  update(null); // An offer can only be used once
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Returns a function that opens the install dialog, or null if it isn't on offer. */
export const useInstallPrompt = () =>
  useSyncExternalStore(subscribe, () => promptEvent) ? install : null;
