/**
 * Calls onNavigate when the page changes in a single-page app,
 * with history.pushState or the back and forward buttons.
 * Returns a function that stops watching.
 */
export const watchNavigation = (onNavigate: () => void): (() => void) => {
  const originalPushState = history.pushState.bind(history);

  history.pushState = (...args: Parameters<History["pushState"]>) => {
    originalPushState(...args);
    onNavigate();
  };

  window.addEventListener("popstate", onNavigate);

  return () => {
    history.pushState = originalPushState;
    window.removeEventListener("popstate", onNavigate);
  };
};
