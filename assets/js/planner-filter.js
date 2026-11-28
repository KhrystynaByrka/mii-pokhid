(function () {
  "use strict";

  const form = document.getElementById("planner-form");
  const peopleInput = document.getElementById("group-size");
  const durationInput = document.getElementById("duration");
  const durationLabel = document.getElementById("duration-label");
  const durationOutput = document.getElementById("trip-duration");
  const difficultyInput = document.getElementById("difficulty");
  const kidsInput = form && form.querySelector('input[name="kids"]');
  const petsInput = form && form.querySelector('input[name="pets"]');
  const results = document.getElementById("results");
  const resultsHeading = document.getElementById("results-title");
  const resultsCount = document.getElementById("results-count");
  const resultsEmpty = document.getElementById("results-empty");
  const resetButton = document.getElementById("reset-filters");
  const cards = Array.from(document.querySelectorAll("#results-list > li"));

  if (
    !(form instanceof HTMLFormElement) ||
    !(peopleInput instanceof HTMLInputElement) ||
    !(durationInput instanceof HTMLInputElement) ||
    !(durationLabel instanceof HTMLElement) ||
    !(durationOutput instanceof HTMLElement) ||
    !(difficultyInput instanceof HTMLSelectElement) ||
    !(kidsInput instanceof HTMLInputElement) ||
    !(petsInput instanceof HTMLInputElement) ||
    !(results instanceof HTMLElement) ||
    !(resultsHeading instanceof HTMLElement) ||
    !(resultsCount instanceof HTMLElement) ||
    !(resultsEmpty instanceof HTMLElement) ||
    !(resetButton instanceof HTMLButtonElement) ||
    cards.length === 0
  ) {
    throw new Error("Не вдалося ініціалізувати фільтр маршрутів.");
  }

  const searchParams = new URLSearchParams(window.location.search);
  const searchKeys = ["people", "days", "difficulty", "kids", "pets"];
  const hasSearchParameters = searchKeys.some((key) => searchParams.has(key));
  const validDifficulties = new Set(["easy", "medium", "hard"]);

  function getOptionalChoice(key, validValues) {
    const value = searchParams.get(key);
    return value && validValues.has(value) ? value : "";
  }

  function getOptionalDayCount() {
    const value = searchParams.get("days");
    if (!value || !/^[1-9]\d*$/.test(value)) {
      return null;
    }

    const days = Number(value);
    return Number.isSafeInteger(days) ? days : null;
  }

  function getOptionalPeopleCount() {
    const value = searchParams.get("people");
    if (!value || !/^\d+$/.test(value)) {
      return "";
    }

    const people = Number(value);
    return Number.isSafeInteger(people) && people >= 1 && people <= 20
      ? String(people)
      : "";
  }

  function getRouteNoun(count) {
    const lastTwoDigits = count % 100;
    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
      return "маршрутів";
    }

    const lastDigit = count % 10;
    if (lastDigit === 1) {
      return "маршрут";
    }
    if (lastDigit >= 2 && lastDigit <= 4) {
      return "маршрути";
    }
    return "маршрутів";
  }

  function cardMatches(card, filters) {
    if (filters.difficulty && card.dataset.difficulty !== filters.difficulty) {
      return false;
    }

    if (filters.days !== null) {
      const minimumDays = Number(card.dataset.duration);
      if (!Number.isSafeInteger(minimumDays) || minimumDays < 1 || filters.days < minimumDays) {
        return false;
      }
    }

    if (filters.kids && card.dataset.kids !== "yes") {
      return false;
    }

    if (filters.pets && card.dataset.pets !== "yes") {
      return false;
    }

    return true;
  }

  function restoreForm(filters) {
    peopleInput.value = filters.people;
    difficultyInput.value = filters.difficulty;
    kidsInput.checked = filters.kids;
    petsInput.checked = filters.pets;

    if (filters.days !== null) {
      const dayCount = String(filters.days);
      durationInput.value = dayCount;
      durationLabel.textContent = `Обрано: ${dayCount} дн.`;
      durationOutput.textContent = `Обрано: ${dayCount} дн.`;
      durationOutput.hidden = false;
    }
  }

  function showResults(filters) {
    let matchCount = 0;

    cards.forEach((card) => {
      const matches = cardMatches(card, filters);
      card.hidden = !matches;
      if (matches) {
        matchCount += 1;
      }
    });

    resultsCount.textContent = `Знайдено: ${matchCount} ${getRouteNoun(matchCount)}`;
    resultsEmpty.hidden = matchCount > 0;
    resetButton.hidden = matchCount > 0;
    results.hidden = false;

    const stickyHeader = document.querySelector(".site-header");
    const headerHeight = stickyHeader instanceof HTMLElement
      ? stickyHeader.getBoundingClientRect().height
      : 0;
    results.style.scrollMarginTop = `calc(${headerHeight}px + var(--spacing-md))`;
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      results.scrollIntoView({ behavior: "auto", block: "start" });
      root.style.scrollBehavior = previousScrollBehavior;
    } else {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (document.readyState === "complete") {
      resultsHeading.focus({ preventScroll: true });
    } else {
      window.addEventListener("load", function () {
        resultsHeading.focus({ preventScroll: true });
      }, { once: true });
    }
  }

  if (hasSearchParameters) {
    const filters = {
      people: getOptionalPeopleCount(),
      days: getOptionalDayCount(),
      difficulty: getOptionalChoice("difficulty", validDifficulties),
      kids: searchParams.get("kids") === "1",
      pets: searchParams.get("pets") === "1"
    };

    restoreForm(filters);
    showResults(filters);
  }

  resetButton.addEventListener("click", function () {
    window.location.assign("planner.html");
  });
})();
