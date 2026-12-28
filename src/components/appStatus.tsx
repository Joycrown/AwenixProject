import { useEffect, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useOnline } from "../utils/useOnline";

/** Tells the customer when they are offline or a new version is ready. */
function AppStatus() {
  const online = useOnline();
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, registered) => setRegistration(registered),
  });

  // An installed app can stay open for days, so look for updates when it is reopened
  useEffect(() => {
    const checkForUpdate = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        registration?.update().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", checkForUpdate);
    return () => document.removeEventListener("visibilitychange", checkForUpdate);
  }, [registration]);

  return (
    <>
      {!online && (
        <p
          role="status"
          className="sticky top-0 z-40 bg-default-300 text-white text-center text-sm py-2 px-4"
        >
          You're offline. You can still fill your cart and check out later.
        </p>
      )}
      {needRefresh && (
        <div
          role="status"
          className="fixed bottom-4 inset-x-4 sm:left-auto sm:w-80 z-50 bg-white shadow-lg border rounded p-4 text-sm space-y-3"
        >
          <p>A new version of Awenix is ready.</p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setNeedRefresh(false)} className="px-3 py-2">
              Later
            </button>
            <button
              onClick={() => updateServiceWorker(true)}
              className="px-3 py-2 bg-default-500 text-white rounded"
            >
              Update
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default AppStatus;
