(function () {
  var DATA = window.DATA || [];
  var byId = {};
  DATA.forEach(function (s) { byId[s.slug] = s; });

  var grid = document.getElementById("grid");
  if (!grid) return;

  var cards = {};
  Array.prototype.forEach.call(grid.querySelectorAll(".card"), function (el) {
    cards[el.getAttribute("data-id")] = el;
  });

  var q = document.getElementById("q");
  var level = document.getElementById("level");
  var field = document.getElementById("field");
  var deadline = document.getElementById("deadline");
  var sort = document.getElementById("sort");
  var countEl = document.getElementById("count");
  var resetBtn = document.getElementById("reset");
  var empty = document.getElementById("empty");
  var countrySel = document.getElementById("country");

  var TODAY = new Date(2026, 11, 13);
  var state = { country: "all", level: "all", field: "all", deadline: "all", q: "", sort: "deadline" };

  var params = new URLSearchParams(location.search);
  ["country", "level", "field", "deadline", "sort"].forEach(function (k) {
    if (params.get(k)) state[k] = params.get(k);
  });
  if (params.get("q")) state.q = params.get("q");
  if (q) q.value = state.q;
  if (countrySel) countrySel.value = state.country;
  if (level) level.value = state.level;
  if (field) field.value = state.field;
  if (deadline) deadline.value = state.deadline;
  if (sort) sort.value = state.sort;

  function daysLeft(iso) {
    if (!iso) return null;
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return Math.round((d - TODAY) / 86400000);
  }

  function norm(s) { return (s || "").toLowerCase(); }

  function matches(s) {
    if (state.country !== "all" && s.country !== state.country) return false;
    if (state.level !== "all" && s.levels.indexOf(state.level) === -1) return false;
    if (state.field !== "all" && s.fields.indexOf(state.field) === -1) return false;
    if (state.deadline === "now" && s.status !== "open") return false;
    if (state.deadline === "soon" && s.status !== "soon") return false;
    if (state.deadline === "closed" && s.status !== "closed") return false;
    if (state.deadline === "month") {
      var d = daysLeft(s.deadline);
      if (s.status !== "open" || d === null || d < 0 || d > 30) return false;
    }
    if (state.q) {
      var hay = norm(s.name) + " " + norm(s.name_en) + " " + norm(s.provider) + " " + norm(s.summary) + " " + norm(s.city);
      if (hay.indexOf(norm(state.q)) === -1) return false;
    }
    return true;
  }

  var ORDER = { open: 0, soon: 1, closed: 2 };
  function cmp(a, b) {
    if (state.sort === "country") {
      if (a.country !== b.country) return a.country < b.country ? -1 : 1;
      return (a.name || "").localeCompare(b.name || "", "ar");
    }
    if (state.sort === "status") {
      if (ORDER[a.status] !== ORDER[b.status]) return ORDER[a.status] - ORDER[b.status];
    } else {
      if (ORDER[a.status] !== ORDER[b.status]) return ORDER[a.status] - ORDER[b.status];
    }
    var da = a.deadline || "9999-12-31", db = b.deadline || "9999-12-31";
    if (da !== db) return da < db ? -1 : 1;
    return (a.name || "").localeCompare(b.name || "", "ar");
  }

  function render() {
    var list = DATA.filter(matches).sort(cmp);
    Object.keys(cards).forEach(function (id) { cards[id].hidden = true; });
    list.forEach(function (s) {
      var el = cards[s.slug];
      if (!el) return;
      el.hidden = false;
      grid.appendChild(el);
    });
    countEl.textContent = list.length
      ? list.length + " منحة من أصل " + DATA.length
      : "مفيش نتايج";
    empty.hidden = list.length > 0;
    var active = state.country !== "all" || state.level !== "all" || state.field !== "all" ||
                 state.deadline !== "all" || state.q !== "";
    resetBtn.hidden = !active;
  }

  if (countrySel) countrySel.addEventListener("change", function () { state.country = countrySel.value; render(); });
  q.addEventListener("input", function () { state.q = q.value.trim(); render(); });
  level.addEventListener("change", function () { state.level = level.value; render(); });
  field.addEventListener("change", function () { state.field = field.value; render(); });
  deadline.addEventListener("change", function () { state.deadline = deadline.value; render(); });
  sort.addEventListener("change", function () { state.sort = sort.value; render(); });
  resetBtn.addEventListener("click", function () {
    state = { country: "all", level: "all", field: "all", deadline: "all", q: "", sort: sort.value };
    q.value = ""; level.value = "all"; field.value = "all"; deadline.value = "all";
    if (countrySel) countrySel.value = "all";
    render();
  });

  render();
})();
