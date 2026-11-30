/* Сторінка профілю: створення, перегляд, редагування, видалення і збережені маршрути */
(function () {
  "use strict";

  var store = window.ProfileStore;
  var savedApi = window.SavedRoutes;
  var ROUTES = window.ROUTES || {};

  var DIFFICULTY = {
    easy: { badge: "Легкий", className: "difficulty-easy" },
    medium: { badge: "Середній", className: "difficulty-medium" },
    hard: { badge: "Складний", className: "difficulty-hard" }
  };

  var byId = function (id) { return document.getElementById(id); };

  function make(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined && content !== null) node.textContent = content;
    return node;
  }

  function plural(n, one, few, many) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  function formatNumber(value) {
    return String(value).replace(".", ",");
  }

  var toastTimer;
  function showToast(message) {
    var toast = byId("route-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2600);
  }

  function renderAvatar(target, profile, avatarOverride) {
    target.textContent = "";
    var src = avatarOverride !== undefined ? avatarOverride : (profile && profile.avatar);
    if (src) {
      var img = document.createElement("img");
      img.src = src;
      img.alt = "";
      target.appendChild(img);
    } else {
      var chars = Array.from((profile && profile.nickname) || "?");
      target.textContent = (chars[0] || "?").toUpperCase();
    }
  }

  if (!store) return;

  var card = byId("profile-card");
  var form = byId("profile-form");
  var draftAvatar = "";

  var fields = {
    nickname: { input: byId("pf-nickname"), error: byId("pf-nickname-error") },
    name: { input: byId("pf-name"), error: byId("pf-name-error") },
    email: { input: byId("pf-email"), error: byId("pf-email-error") }
  };
  var avatarError = byId("pf-avatar-error");
  var formError = byId("pf-form-error");

  function setError(node, input, message) {
    node.textContent = message || "";
    node.hidden = !message;
    if (input) {
      input.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function clearErrors() {
    Object.keys(fields).forEach(function (key) {
      setError(fields[key].error, fields[key].input, "");
    });
    setError(avatarError, null, "");
    setError(formError, null, "");
  }

  function showErrors(errors) {
    var firstInvalid = null;
    Object.keys(fields).forEach(function (key) {
      setError(fields[key].error, fields[key].input, errors[key] || "");
      if (errors[key] && !firstInvalid) firstInvalid = fields[key].input;
    });
    setError(formError, null, errors.form || "");
    if (firstInvalid) firstInvalid.focus();
  }

  function renderAvatarPreview() {
    var nickname = fields.nickname.input.value.trim();
    renderAvatar(byId("pf-avatar-preview"), { nickname: nickname || "?" }, draftAvatar);
    byId("pf-avatar-clear").hidden = !draftAvatar;
  }

  /* ---------- Перегляд ---------- */
  function showView(profile) {
    form.hidden = true;
    card.hidden = false;
    renderAvatar(byId("pc-avatar"), profile);
    byId("pc-nickname").textContent = profile.nickname;

    var name = byId("pc-name");
    name.textContent = profile.name ? "Ім’я: " + profile.name : "";
    name.hidden = !profile.name;

    var email = byId("pc-email");
    email.textContent = profile.email ? "Пошта: " + profile.email : "";
    email.hidden = !profile.email;

    var since = byId("pc-since");
    var date = profile.createdAt ? new Date(profile.createdAt) : null;
    if (date && !isNaN(date.getTime())) {
      since.textContent = "Профіль створено " + date.toLocaleDateString("uk-UA");
      since.hidden = false;
    } else {
      since.hidden = true;
    }
    document.title = "Профіль — " + profile.nickname;
  }

  /* ---------- Форма ---------- */
  function showForm(profile, focus) {
    card.hidden = true;
    form.hidden = false;
    clearErrors();

    byId("profile-form-title").textContent = profile ? "Редагувати профіль" : "Створити профіль";
    fields.nickname.input.value = profile ? profile.nickname : "";
    fields.name.input.value = profile ? profile.name : "";
    fields.email.input.value = profile ? profile.email : "";
    draftAvatar = profile ? profile.avatar : "";
    renderAvatarPreview();

    byId("pf-cancel").hidden = !profile;
    byId("pf-danger").hidden = !profile;
    byId("pf-delete-confirm").hidden = true;
    byId("pf-delete").hidden = false;
    document.title = profile ? "Редагування профілю — Мій похід" : "Мій профіль — Мій похід";

    if (focus) fields.nickname.input.focus();
  }

  fields.nickname.input.addEventListener("input", renderAvatarPreview);

  byId("pc-edit").addEventListener("click", function () {
    showForm(store.get(), true);
  });

  byId("pf-cancel").addEventListener("click", function () {
    var profile = store.get();
    if (profile) showView(profile);
  });

  byId("pf-avatar-pick").addEventListener("click", function () {
    byId("pf-avatar").click();
  });

  byId("pf-avatar").addEventListener("change", function (event) {
    var input = event.target;
    var file = input.files && input.files[0];
    if (!file) return;
    setError(avatarError, null, "");
    store.resizeImage(file).then(function (dataUrl) {
      draftAvatar = dataUrl;
      renderAvatarPreview();
    }).catch(function (error) {
      setError(avatarError, null, error.message);
    }).then(function () {
      input.value = "";
    });
  });

  byId("pf-avatar-clear").addEventListener("click", function () {
    draftAvatar = "";
    renderAvatarPreview();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var result = store.save({
      nickname: fields.nickname.input.value,
      name: fields.name.input.value,
      email: fields.email.input.value,
      avatar: draftAvatar
    });
    if (!result.ok) {
      showErrors(result.errors);
      return;
    }
    clearErrors();
    showView(result.profile);
    showToast("Профіль збережено");
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* Видалення з підтвердженням у два кроки */
  byId("pf-delete").addEventListener("click", function () {
    byId("pf-delete").hidden = true;
    byId("pf-delete-confirm").hidden = false;
    byId("pf-delete-no").focus();
  });

  byId("pf-delete-no").addEventListener("click", function () {
    byId("pf-delete-confirm").hidden = true;
    byId("pf-delete").hidden = false;
    byId("pf-delete").focus();
  });

  byId("pf-delete-yes").addEventListener("click", function () {
    if (store.remove()) {
      showForm(null, false);
      showToast("Профіль видалено");
    } else {
      setError(formError, null, "Не вдалося видалити профіль у цьому браузері.");
    }
  });

  /* ---------- Збережені маршрути ---------- */
  function createRouteCard(id, route) {
    var level = DIFFICULTY[route.difficulty] || DIFFICULTY.easy;
    var item = make("li", "reveal");
    var article = make("article", "route-card card-hover group overflow-hidden rounded-card bg-white shadow-card");

    var imageBox = make("div", "route-image relative shrink-0");
    var img = document.createElement("img");
    img.src = route.heroImage || "";
    img.alt = route.heroAlt || route.title;
    img.loading = "lazy";
    img.decoding = "async";
    imageBox.appendChild(img);

    var content = make("div", "route-content");

    var meta = make("div", "route-meta flex-wrap");
    meta.appendChild(make("span", "difficulty-badge " + level.className, level.badge));
    if (route.rating) {
      meta.appendChild(make("span", "route-rating", "Оцінка користувачів ★ " + formatNumber(route.rating)));
    }

    var stats = make("dl", "route-stats");
    [
      ["Відстань", formatNumber(route.distanceKm) + " км"],
      ["Набір висоти", formatNumber(route.ascentM) + " м"],
      ["Час", route.duration]
    ].forEach(function (pair) {
      var cell = document.createElement("div");
      cell.appendChild(make("dt", null, pair[0]));
      cell.appendChild(make("dd", null, pair[1]));
      stats.appendChild(cell);
    });

    var actions = make("div", "route-card-actions");
    var open = make("a", "route-button", "Переглянути маршрут");
    open.href = "route.html?id=" + encodeURIComponent(id);
    var removeButton = make("button", "route-remove-button", "Прибрати зі збережених");
    removeButton.type = "button";
    removeButton.addEventListener("click", function () {
      if (savedApi && savedApi.remove(id)) {
        renderSaved();
        showToast("Видалено зі збережених");
      }
    });
    actions.appendChild(open);
    actions.appendChild(removeButton);

    content.appendChild(meta);
    content.appendChild(make("div", "route-area", route.region || ""));
    content.appendChild(make("h3", "font-heading", route.title));
    content.appendChild(make("p", null, route.shortDescription || ""));
    content.appendChild(stats);
    content.appendChild(actions);

    article.appendChild(imageBox);
    article.appendChild(content);
    item.appendChild(article);
    return item;
  }

  function renderSaved() {
    var list = byId("saved-list");
    var empty = byId("saved-empty");
    var count = byId("saved-count");
    list.textContent = "";

    var items = savedApi ? savedApi.getSaved() : [];
    items = items.filter(function (entry) {
      return Object.prototype.hasOwnProperty.call(ROUTES, entry.id);
    }).sort(function (a, b) {
      return String(b.savedAt || "").localeCompare(String(a.savedAt || ""));
    });

    items.forEach(function (entry) {
      list.appendChild(createRouteCard(entry.id, ROUTES[entry.id]));
    });

    empty.hidden = items.length > 0;
    list.hidden = items.length === 0;
    count.textContent = items.length > 0
      ? "Збережено: " + items.length + " " + plural(items.length, "маршрут", "маршрути", "маршрутів")
      : "";
  }

  /* Синхронізація між вкладками */
  window.addEventListener("storage", function (event) {
    if (event.key === "mp_saved_routes") renderSaved();
    if (event.key === "mp_profile") {
      var profile = store.get();
      if (profile) showView(profile); else showForm(null, false);
    }
  });

  /* ---------- Старт ---------- */
  var existing = store.get();
  if (existing) {
    showView(existing);
  } else {
    showForm(null, false);
  }
  renderSaved();
})();