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

  function observeRevealElements(elements) {
    const fresh = Array.from(elements).filter((element) => !observedElements.has(element));

    if (fresh.length === 0) {
      return;
    }

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // 1. Спочатку читаємо розміри всіх елементів разом
    const visibleNow = fresh.map((element) => {
      const bounds = element.getBoundingClientRect();
      return (
        bounds.top < viewportHeight &&
        bounds.bottom > 0 &&
        bounds.left < viewportWidth &&
        bounds.right > 0
      );
    });

    // 2. Потім змінюємо DOM
    fresh.forEach((element, index) => {
      observedElements.add(element);
      if (visibleNow[index]) {
        element.classList.add("is-visible");
      }
      observer.observe(element);
    });
  }

  observeRevealElements(revealElements);

  document.documentElement.classList.add("js-ready");

  if ("MutationObserver" in window) {
    const mutationObserver = new MutationObserver((records) => {
      const added = [];

      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) {
            return;
          }

          if (node.matches(".reveal")) {
            added.push(node);
          }
          node.querySelectorAll(".reveal").forEach((element) => added.push(element));
        });
      });

      observeRevealElements(added);
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });
  }
})();