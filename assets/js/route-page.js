/* Сторінка маршруту: читає ?id=... з адреси й малює сторінку з window.ROUTES */
(() => {
  "use strict";

  const GEAR_KEY_PREFIX = "mp_gear_";

  const DIFFICULTY = {
    easy: { badge: "Легкий", level: "Легка", className: "difficulty-easy" },
    medium: { badge: "Середній", level: "Середня", className: "difficulty-medium" },
    hard: { badge: "Складний", level: "Складна", className: "difficulty-hard" }
  };

  /* Базове спорядження для всіх маршрутів. Редагуйте список тут. */
  const BASE_GEAR = [
    "Зручне трекінгове взуття",
    "Рюкзак",
    "Питна вода",
    "Дощовик",
    "Заряджений телефон",
    "Аптечка",
    "Теплий одяг"
  ];

  /* Іконки (внутрішність SVG), це власні константи, не дані користувача */
  const ICONS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path>',
    pin: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"></path><circle cx="12" cy="11" r="2"></circle>',
    drop: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3Z"></path>',
    people: '<path d="M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1"></path><circle cx="10" cy="8" r="3"></circle><path d="M20 20v-1a4 4 0 0 0-3-3.87M16 5.13a3 3 0 0 1 0 5.82"></path>',
    warning: '<path d="M12 4 3 20h18L12 4Z"></path><path d="M12 10v4M12 17h.01"></path>',
    info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path>'
  };

  const INFO_BLOCKS = [
    { key: "season", title: "Найкращий сезон", icon: "calendar" },
    { key: "howToGet", title: "Як дістатися", icon: "pin" },
    { key: "water", title: "Вода на маршруті", icon: "drop" },
    { key: "guide", title: "Чи потрібен провідник?", icon: "people" },
    { key: "notes", title: "На що звернути увагу", icon: "warning", wide: true }
  ];

  const byId = (id) => document.getElementById(id);
  const isTodo = (value) =>
    typeof value !== "string" || value.trim() === "" || /^todo/i.test(value.trim());
  const formatNumber = (value) => String(value).replace(".", ",");

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function setText(id, value) {
    const node = byId(id);
    if (node) node.textContent = value;
  }

  function hideSection(id) {
    const section = byId(id);
    if (section) section.hidden = true;
  }

  function isAllowedMapUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") return false;
      const host = url.hostname.toLowerCase();
      return ["mapy.com", "mapy.cz"].some((domain) => host === domain || host.endsWith("." + domain));
    } catch (error) {
      return false;
    }
  }

  function showNotFound() {
    document.querySelectorAll("[data-route-section]").forEach((section) => {
      section.hidden = true;
    });
    const notFound = byId("route-not-found");
    if (notFound) notFound.hidden = false;
    document.title = "Маршрут не знайдено — Мій похід";
  }

  /* ---------- Тост ---------- */
  let toastTimer;
  function showToast(message) {
    const toast = byId("route-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  /* ---------- 1. Hero ---------- */
  function renderHero(route) {
    const level = DIFFICULTY[route.difficulty] || DIFFICULTY.easy;

    document.title = route.title + " — Мій похід";
    const meta = document.querySelector('meta[name="description"]');
    if (meta && !isTodo(route.shortDescription)) {
      meta.setAttribute("content", route.shortDescription);
    }

    const image = byId("route-hero-image");
    if (image && !isTodo(route.heroImage)) {
      image.src = route.heroImage;
      image.alt = route.heroAlt || route.title;
    }

    const badge = byId("route-difficulty");
    if (badge) {
      badge.textContent = level.badge;
      badge.classList.add(level.className);
    }

    setText("route-rating", route.rating ? "Оцінка користувачів ★ " + formatNumber(route.rating) : "");
    setText("route-region", isTodo(route.region) ? "" : route.region);
    setText("route-title", route.title);
    setText("route-short", isTodo(route.shortDescription) ? "" : route.shortDescription);
    setText("fact-distance", formatNumber(route.distanceKm) + " км");
    setText("fact-duration", route.duration);
    setText("fact-ascent", formatNumber(route.ascentM) + " м");
    setText("fact-level", level.level);
  }

  /* ---------- 2. Про маршрут ---------- */
  function renderAbout(route) {
    const box = byId("route-description");
    const paragraphs = (Array.isArray(route.description) ? route.description : []).filter((p) => !isTodo(p));
    if (!box || paragraphs.length === 0) {
      hideSection("section-about");
      return;
    }
    paragraphs.forEach((text) => box.appendChild(make("p", null, text)));
  }

  /* ---------- 3. Карта ---------- */
  function renderMap(route) {
    const frame = byId("route-map-frame");
    const placeholder = byId("route-map-placeholder");
    const meta = byId("route-map-meta");
    if (!frame || !placeholder || !meta) return;
        if (!route.mapEmbedSrc) {
      hideSection("section-map");
      return;
    }

    if (isTodo(route.mapEmbedSrc) || !isAllowedMapUrl(route.mapEmbedSrc)) {
      frame.hidden = true;
      meta.hidden = true;
      placeholder.hidden = false;
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.src = route.mapEmbedSrc;
    iframe.title = "Карта маршруту «" + route.title + "»";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.setAttribute("allowfullscreen", "");
    frame.appendChild(iframe);

    setText("route-map-label", route.mapLabel || "Карта: Mapy.com");
    const link = byId("route-map-link");
    if (link) link.href = route.mapEmbedSrc;
  }

  /* ---------- 4. Етапи ---------- */
  function renderStages(route) {
    const list = byId("route-stages");
    const stages = (Array.isArray(route.stages) ? route.stages : []).filter((s) => s && !isTodo(s.title));
    if (!list || stages.length === 0) {
      hideSection("section-stages");
      return;
    }

    stages.forEach((stage, index) => {
      const item = make("li", "route-stage reveal");
      item.appendChild(make("span", "route-stage-number", String(index + 1).padStart(2, "0")));
      item.appendChild(make("h3", null, stage.title));
      if (!isTodo(stage.text)) item.appendChild(make("p", null, stage.text));

      if (!isTodo(stage.image)) {
        const figure = make("figure", "route-stage-figure");
        const img = document.createElement("img");
        img.src = stage.image;
        img.alt = stage.title;
        img.loading = "lazy";
        img.decoding = "async";
        figure.appendChild(img);
        item.appendChild(figure);
      }
      list.appendChild(item);
    });
  }

  /* ---------- 5. Спорядження ---------- */
  function loadGear(id) {
    try {
      const raw = localStorage.getItem(GEAR_KEY_PREFIX + id);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function saveGear(id, titles) {
    try {
      localStorage.setItem(GEAR_KEY_PREFIX + id, JSON.stringify(titles));
    } catch (error) {
      /* сховище недоступне: просто не зберігаємо */
    }
  }

  function renderGear(route, id) {
    const root = byId("route-gear");
    if (!root) return;

    const baseItems = BASE_GEAR.map((title) => ({ title, text: "" }));
    const extraItems = (Array.isArray(route.gear) ? route.gear : [])
      .filter((item) => item && !isTodo(item.title))
      .map((item) => ({ title: item.title, text: isTodo(item.text) ? "" : item.text }));
    const total = baseItems.length + extraItems.length;
    const saved = new Set(loadGear(id));

    const counter = make("p", "route-progress-count");
    const progress = make("div", "route-progress");
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "Прогрес підготовки");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", String(total));
    const bar = make("div", "route-progress-bar");
    progress.appendChild(bar);
    root.append(counter, progress);

    const buildGroup = (heading, items) => {
      if (items.length === 0) return;
      root.appendChild(make("h3", "route-gear-group-title", heading));
      const list = make("div", "route-gear-list");
      items.forEach((item) => {
        const label = make("label", "checklist-item");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = item.title;
        input.checked = saved.has(item.title);
        const text = make("span", "route-gear-text");
        text.appendChild(make("span", "route-gear-title", item.title));
        if (item.text) text.appendChild(make("span", "route-gear-note", item.text));
        label.append(input, text);
        list.appendChild(label);
      });
      root.appendChild(list);
    };

    buildGroup("Основне", baseItems);
    buildGroup("Для цього маршруту", extraItems);

    const update = () => {
      const checked = root.querySelectorAll('input[type="checkbox"]:checked');
      const count = checked.length;
      counter.textContent = "Підготовлено " + count + "/" + total;
      bar.style.width = total ? Math.round((count / total) * 100) + "%" : "0%";
      progress.setAttribute("aria-valuenow", String(count));
      return Array.from(checked).map((input) => input.value);
    };

    root.addEventListener("change", (event) => {
      if (event.target instanceof HTMLInputElement) {
        saveGear(id, update());
      }
    });
    update();
  }

  /* ---------- 6. Галерея ---------- */
  function renderGallery(route) {
    const grid = byId("route-gallery");
    const photos = (Array.isArray(route.gallery) ? route.gallery : []).filter((p) => p && !isTodo(p.src));
    if (!grid || photos.length === 0) {
      hideSection("section-gallery");
      return;
    }

    const VISIBLE = 3;
    const hiddenCount = Math.max(photos.length - VISIBLE, 0);

    photos.forEach((photo, index) => {
      const caption = isTodo(photo.caption) ? "" : photo.caption;
      const link = document.createElement("a");
      link.className = "gallery-link";
      link.href = photo.src;
      link.setAttribute("data-fancybox", "route-gallery");
      link.setAttribute("data-caption", caption || photo.alt || route.title);

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt || route.title;
      img.loading = "lazy";
      img.decoding = "async";
      link.appendChild(img);

      if (index < VISIBLE) {
        link.classList.add("reveal");
        link.style.setProperty("--reveal-delay", index * 80 + "ms");
        if (caption) link.appendChild(make("span", "gallery-caption", caption));
        if (index === VISIBLE - 1 && hiddenCount > 0) {
          const badge = make("span", "gallery-more-badge", "+" + hiddenCount + " фото");
          badge.setAttribute("aria-hidden", "true");
          link.appendChild(badge);
        }
      } else {
        link.hidden = true;
      }
      grid.appendChild(link);
    });

        const bindFancybox = () => {
      if (typeof Fancybox === "undefined") return;
      Fancybox.bind('[data-fancybox="route-gallery"]', {
        Carousel: { transition: "fade" },
        Images: { Panzoom: { maxScale: 3 } }
      });
    };

    /* Fancybox підключено з defer, тому чекаємо, поки він завантажиться */
    if (typeof Fancybox !== "undefined") {
      bindFancybox();
    } else if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bindFancybox);
    } else {
      window.addEventListener("load", bindFancybox);
    }
  }

  /* ---------- 7. Корисна інформація ---------- */
  function createIcon(name) {
    const holder = document.createElement("div");
    holder.innerHTML =
      '<svg class="feature-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
      ICONS[name] +
      "</svg>";
    return holder.firstChild;
  }

  function renderInfo(route) {
    const grid = byId("route-info");
    const info = route.info && typeof route.info === "object" ? route.info : {};
    if (!grid) return;

    const cards = [];
    const standard = (key) => INFO_BLOCKS.find((block) => block.key === key);
    const pushStandard = (key) => {
      const block = standard(key);
      if (block && !isTodo(info[key])) {
        cards.push({ title: block.title, icon: block.icon, text: info[key], warn: Boolean(block.wide) });
      }
    };

    /* Порядок: сезон, як дістатися, додаткові блоки, вода, провідник, на що звернути увагу */
    pushStandard("season");
    pushStandard("howToGet");
    (Array.isArray(info.extra) ? info.extra : []).forEach((item) => {
      if (item && !isTodo(item.title) && !isTodo(item.text)) {
        cards.push({ title: item.title, icon: ICONS[item.icon] ? item.icon : "info", text: item.text, warn: false });
      }
    });
    pushStandard("water");
    pushStandard("guide");
    const warnIndex = cards.length;
    pushStandard("notes");

    if (cards.length === 0) {
      hideSection("section-info");
      return;
    }

    /* Якщо перед блоком «На що звернути увагу» непарна кількість карток, остання розтягується на всю ширину */
    const regularCount = cards.length > warnIndex ? warnIndex : cards.length;

    cards.forEach((card, index) => {
      let className = "route-info-card card-hover reveal";
      if (card.warn) {
        className += " route-info-card-wide";
      } else if (index === regularCount - 1 && regularCount % 2 === 1) {
        className += " route-info-card-span";
      }
      const node = make("article", className);
      node.style.setProperty("--reveal-delay", (index % 2) * 80 + "ms");
      node.appendChild(createIcon(card.icon));
      node.appendChild(make("h3", null, card.title));
      node.appendChild(make("p", null, card.text));
      grid.appendChild(node);
    });
  }

  /* ---------- Кнопка «Зберегти маршрут» ---------- */
  function setupSaveButton(id) {
    const button = byId("save-route");
    if (!button) return;
    const label = button.querySelector(".route-save-label");
    const api = window.SavedRoutes;

    const render = (saved) => {
      button.setAttribute("aria-pressed", String(saved));
      button.classList.toggle("is-saved", saved);
      if (label) label.textContent = saved ? "Збережено" : "Зберегти маршрут";
    };

    render(Boolean(api && api.isSaved(id)));

    button.addEventListener("click", () => {
      if (!api || !api.isAvailable()) {
        showToast("Збереження недоступне в цьому браузері");
        return;
      }
      const result = api.toggle(id);
      if (!result.ok) {
        showToast("Не вдалося зберегти маршрут");
        return;
      }
      render(result.saved);
      showToast(result.saved ? "Маршрут збережено" : "Видалено зі збережених");
    });
  }

  /* ---------- Старт ---------- */
  function init() {
    const routes = window.ROUTES;
    const id = new URLSearchParams(window.location.search).get("id");

    if (!routes || typeof routes !== "object" || !id || !Object.prototype.hasOwnProperty.call(routes, id)) {
      showNotFound();
      return;
    }

    const route = routes[id];
    renderHero(route);
    renderAbout(route);
    renderMap(route);
    renderStages(route);
    renderGear(route, id);
    renderGallery(route);
    renderInfo(route);
    setupSaveButton(id);
  }

  init();
})();