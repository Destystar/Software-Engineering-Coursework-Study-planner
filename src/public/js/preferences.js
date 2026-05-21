(function (w) {
  function on(key) {
    return localStorage.getItem(key) === "1";
  }

  function syncAll() {
    const root = w.document.documentElement;
    root.classList.toggle("sp-text-bold", on("sp_text_bold"));
    root.classList.toggle("sp-text-large", on("sp_text_large"));
    root.classList.toggle("sp-reduce-motion", on("sp_reduce_motion"));
    root.classList.toggle("sp-enhanced-focus", on("sp_enhanced_focus"));
    root.classList.toggle("sp-high-contrast", on("sp_high_contrast"));
  }

  const A11Y_TOGGLES = [
    ["textBoldToggle", "sp_text_bold"],
    ["textLargeToggle", "sp_text_large"],
    ["reduceMotionToggle", "sp_reduce_motion"],
    ["enhancedFocusToggle", "sp_enhanced_focus"],
    ["highContrastToggle", "sp_high_contrast"],
  ];

  function wireAccessibilityControls() {
    A11Y_TOGGLES.forEach(([id, key]) => {
      const el = w.document.getElementById(id);
      if (!el || el.dataset.spA11yBound === "1") return;
      el.dataset.spA11yBound = "1";
      el.checked = localStorage.getItem(key) === "1";
      el.addEventListener("change", () => {
        localStorage.setItem(key, el.checked ? "1" : "0");
        syncAll();
      });
    });
  }

  function boot() {
    syncAll();
    wireAccessibilityControls();
  }

  w.StudyPlannerPrefs = {
    syncAll,
    syncTextBold: syncAll,
  };

  if (w.document.readyState === "loading") {
    w.document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : globalThis);
