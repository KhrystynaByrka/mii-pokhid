/* Збережені маршрути: список { id, savedAt } у localStorage.
   Усі звернення в try/catch, щоб сайт не ламався, якщо сховище недоступне. */
(function () {
  "use strict";

  var KEY = "mp_saved_routes";

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.filter(function (item) {
        return item && typeof item.id === "string";
      });
    } catch (e) {
      return [];
    }
  }

  function write(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function isAvailable() {
    try {
      var test = "__mp_test__";
      localStorage.setItem(test, "1");
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getSaved() {
    return read();
  }

  function isSaved(id) {
    return read().some(function (item) { return item.id === id; });
  }

  function remove(id) {
    var list = read().filter(function (item) { return item.id !== id; });
    return write(list);
  }

  /* Повертає { ok: boolean, saved: boolean } */
  function toggle(id) {
    if (typeof id !== "string" || !id) return { ok: false, saved: false };
    if (isSaved(id)) {
      return { ok: remove(id), saved: false };
    }
    var list = read();
    list.push({ id: id, savedAt: new Date().toISOString() });
    return { ok: write(list), saved: true };
  }

  window.SavedRoutes = {
    getSaved: getSaved,
    isSaved: isSaved,
    toggle: toggle,
    remove: remove,
    isAvailable: isAvailable
  };
})();