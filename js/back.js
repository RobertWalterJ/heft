/* The phone's back button. Every screen open over Today is one layer, and one entry in the browser's history,
   so going back closes the top layer. Only going back from Today itself leaves the app.

   layers() returns a function for each open layer, lowest first, which closes that layer. */
export function backs(layers) {
  let depth = history.state?.heft || 0,
    going = 0,
    queued = false;
  history.scrollRestoration = 'manual';
  /* step the history without closing anything, because the screen has already changed */
  const step = (n) => {
    clearTimeout(going);
    going = setTimeout(() => (going = 0), 600);
    history.go(n);
  };
  const match = () => {
    queued = false;
    if (going) return;
    const n = layers().length;
    if (n < depth) return step(n - depth);
    /* Chrome skips entries added before the page has been touched, so wait for the first tap */
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    while (depth < n) history.pushState({ heft: ++depth }, '');
  };
  /* call this after any change of screen. Several changes in one tap count once. */
  const settle = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(match);
  };
  addEventListener('popstate', (e) => {
    depth = e.state?.heft || 0;
    if (going) {
      clearTimeout(going);
      going = 0;
    } else
      for (let open = layers(); open.length > depth;) {
        open.at(-1)();
        const now = layers();
        if (now.length >= open.length) break;
        open = now;
      }
    settle();
  });
  /* after a reload the app starts again from its first screen, and so does its history */
  if (depth) step(-depth);
  return settle;
}
