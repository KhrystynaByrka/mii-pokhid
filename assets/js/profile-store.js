/* Профіль користувача: зберігається локально в браузері (localStorage).
   Також малює кнопку профілю в хедері на кожній сторінці. */
(function () {
  "use strict";

  var KEY = "mp_profile";
  var EVENT_NAME = "mp:profile-changed";
  var AVATAR_SIZE = 256;
  var MAX_FILE_BYTES = 10 * 1024 * 1024;
  var MAX_AVATAR_LENGTH = 200000;
  var NICK_RE = /^[\p{L}\p{N}_.\- ]{3,20}$/u;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var USER_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
    '<circle cx="12" cy="8" r="4"></circle><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"></path></svg>';

  function text(value, max) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  }

  function notify() {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }

  function validAvatar(value) {
    return typeof value === "string" &&
      value.indexOf("data:image/") === 0 &&
      value.length <= MAX_AVATAR_LENGTH;
  }

  /* Повертає профіль або null */
  function get() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return null;
      var nickname = text(data.nickname, 20);
      if (!NICK_RE.test(nickname)) return null;
      return {
        nickname: nickname,
        name: text(data.name, 40),
        email: text(data.email, 100),
        avatar: validAvatar(data.avatar) ? data.avatar : "",
        createdAt: typeof data.createdAt === "string" ? data.createdAt : "",
        updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : ""
      };
    } catch (e) {
      return null;
    }
  }

  /* Повертає об'єкт помилок по полях (порожній, якщо все гаразд) */
  function validate(data) {
    var errors = {};
    var nickname = text(data && data.nickname, 200);
    if (!nickname) {
      errors.nickname = "Вкажіть нікнейм.";
    } else if (!NICK_RE.test(nickname)) {
      errors.nickname = "Нікнейм: 3–20 символів, лише літери, цифри, пробіл, крапка, дефіс або підкреслення.";
    }
    var name = text(data && data.name, 200);
    if (name.length > 40) {
      errors.name = "Ім’я має бути не довшим за 40 символів.";
    }
    var email = text(data && data.email, 300);
    if (email && (email.length > 100 || !EMAIL_RE.test(email))) {
      errors.email = "Вкажіть коректну пошту, наприклад name@example.com.";
    }
    return errors;
  }

  /* Повертає { ok: true, profile } або { ok: false, errors } */
  function save(data) {
    var errors = validate(data);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors: errors };
    }
    var existing = get();
    var now = new Date().toISOString();
    var profile = {
      nickname: text(data.nickname, 20),
      name: text(data.name, 40),
      email: text(data.email, 100),
      avatar: validAvatar(data.avatar) ? data.avatar : "",
      createdAt: existing && existing.createdAt ? existing.createdAt : now,
      updatedAt: now
    };
    try {
      localStorage.setItem(KEY, JSON.stringify(profile));
    } catch (e) {
      return {
        ok: false,
        errors: { form: "Не вдалося зберегти профіль у цьому браузері. Спробуйте менше фото або звільніть місце." }
      };
    }
    notify();
    return { ok: true, profile: profile };
  }

  function remove() {
    try {
      localStorage.removeItem(KEY);
    } catch (e) {
      return false;
    }
    notify();
    return true;
  }

  /* Обрізає фото до квадрата 256×256 і стискає в JPEG. Повертає Promise<dataURL> */
  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
        reject(new Error("Оберіть зображення у форматі JPG, PNG, WebP або GIF."));
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        reject(new Error("Файл завеликий. Оберіть фото до 10 МБ."));
        return;
      }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        try {
          var side = Math.min(img.naturalWidth, img.naturalHeight);
          var sx = (img.naturalWidth - side) / 2;
          var sy = (img.naturalHeight - side) / 2;
          var canvas = document.createElement("canvas");
          canvas.width = AVATAR_SIZE;
          canvas.height = AVATAR_SIZE;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        } catch (e) {
          reject(new Error("Не вдалося обробити фото."));
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Не вдалося відкрити зображення."));
      };
      img.src = url;
    });
  }

  function firstChar(value) {
    var chars = Array.from(value || "?");
    return (chars[0] || "?").toUpperCase();
  }

  /* ---------- Кнопка профілю в хедері ---------- */
  function renderHeaderLink(link) {
    var profile = get();
    link.textContent = "";

    var avatar = document.createElement("span");
    avatar.className = "profile-link-avatar";
    avatar.setAttribute("aria-hidden", "true");
    if (profile && profile.avatar) {
      var img = document.createElement("img");
      img.src = profile.avatar;
      img.alt = "";
      avatar.appendChild(img);
    } else if (profile) {
      avatar.textContent = firstChar(profile.nickname);
    } else {
      avatar.innerHTML = USER_ICON;
    }

    var label = document.createElement("span");
    label.className = "profile-link-name";
    label.textContent = profile ? profile.nickname : "Профіль";

    link.appendChild(avatar);
    link.appendChild(label);

    var title = profile ? "Мій профіль: " + profile.nickname : "Створити профіль";
    link.setAttribute("aria-label", title);
    link.title = title;
  }

  function initHeader() {
    var actions = document.querySelector(".header-actions");
    if (!actions || document.getElementById("profile-link")) return;

    var link = document.createElement("a");
    link.id = "profile-link";
    link.className = "profile-link";
    link.href = "profile.html";
    if (/profile\.html$/.test(window.location.pathname)) {
      link.setAttribute("aria-current", "page");
    }

    var toggle = document.getElementById("theme-toggle");
    if (toggle && toggle.parentNode === actions) {
      toggle.insertAdjacentElement("afterend", link);
    } else {
      actions.appendChild(link);
    }

    renderHeaderLink(link);
    window.addEventListener(EVENT_NAME, function () { renderHeaderLink(link); });
    window.addEventListener("storage", function (event) {
      if (event.key === KEY) renderHeaderLink(link);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
  } else {
    initHeader();
  }

  window.ProfileStore = {
    get: get,
    save: save,
    remove: remove,
    validate: validate,
    resizeImage: resizeImage,
    EVENT: EVENT_NAME
  };
})();