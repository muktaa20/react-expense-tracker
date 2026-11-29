import { useEffect, useState } from "react";

// A custom hook: tells us if the app can be installed, and whether we're offline.
//
// Chrome/Edge/Android fire "beforeinstallprompt" when the app is installable.
// We keep that event so our own "Install" button can show the install popup later.
// (iPhone Safari doesn't support this: users tap Share -> "Add to Home Screen".)
export function useInstall() {
  const [installEvent, setInstallEvent] = useState(null);
  const [installed, setInstalled] = useState(
    window.matchMedia("(display-mode: standalone)").matches
  );
  const [offline, setOffline] = useState(!navigator.onLine);

  useEffect(() => {
    function onPrompt(e) {
      e.preventDefault(); // stop the browser's own mini-banner; we show our button
      setInstallEvent(e);
    }
    function onInstalled() {
      setInstalled(true);
      setInstallEvent(null);
    }
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  async function install() {
    if (!installEvent) return false;
    installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstallEvent(null);
    return choice.outcome === "accepted";
  }

  return { canInstall: !!installEvent, installed, offline, install };
}
