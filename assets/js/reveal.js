(() => {
  const revealElements = document.querySelectorAll(".reveal");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (
    revealElements.length === 0 ||
    motionPreference.matches ||
    !("IntersectionObserver" in window)
  ) {
    return;
  }

  const threshold = 0.15;
  const rootMargin = "-32px 0px -32px 0px";
  const observedElements = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        entry.target.classList.remove("is-visible");
      } else if (entry.intersectionRatio >= threshold) {
        entry.target.classList.add("is-visible");
      }
    });
  }, { threshold, rootMargin });

  function observeRevealElement(element) {
    if (observedElements.has(element)) {
      return;
    }

    observedElements.add(element);
    const bounds = element.getBoundingClientRect();
    if (
      bounds.top < window.innerHeight &&
      bounds.bottom > 0 &&
      bounds.left < window.innerWidth &&
      bounds.right > 0
    ) {
      element.classList.add("is-visible");
    }

    observer.observe(element);
  }

  revealElements.forEach(observeRevealElement);

  document.documentElement.classList.add("js-ready");

  if ("MutationObserver" in window) {
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) {
            return;
          }

          if (node.matches(".reveal")) {
            observeRevealElement(node);
          }
          node.querySelectorAll(".reveal").forEach(observeRevealElement);
        });
      });
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });
  }
})();
