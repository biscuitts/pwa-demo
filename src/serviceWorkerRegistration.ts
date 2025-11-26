export function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("[App] serviceWorker.register success", registration);
        })
        .catch((error) => {
          console.error("[App] serviceWorker.register failed", error);
        });
    });

    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data?.type === "sync-complete") {
        console.log("[App] Background sync executed", event.data.source);
      }
    });
  } else {
    console.warn("[App] Service workers are not supported in this browser");
  }
}
