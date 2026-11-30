// Live search over the rendered rows (each <tr data-search> holds only the searchable text).
// shortcut: filters what the page already rendered (all rows today); move to a server-side ?search= query if admin lists get paginated.
document.querySelectorAll(".admin-search").forEach((input) => {
  const rows = [...document.querySelectorAll(`${input.dataset.table} tbody tr`)];
  const count = document.querySelector(input.dataset.count);
  const empty = document.querySelector(input.dataset.empty);
  input.addEventListener("input", () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    rows.forEach((row) => {
      const hit = words.every((word) => row.dataset.search.includes(word));
      row.hidden = !hit;
      if (hit) shown++;
    });
    count.textContent = words.length ? `${shown} / ${rows.length}` : rows.length;
    empty.hidden = shown > 0;
  });
});

// "Their orders" button: put a value (e.g. a user ID) into a search box and jump to it.
document.querySelectorAll("[data-fill-search]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(button.dataset.fillSearch);
    input.value = button.dataset.value;
    input.dispatchEvent(new Event("input"));
    input.scrollIntoView({ behavior: "smooth", block: "start" });
    input.focus({ preventScroll: true });
  });
});

// Status change for flowers, users and orders: POST JSON, reload on success.
document.querySelectorAll(".status-select").forEach((select) => {
  select.addEventListener("change", async () => {
    if (!select.value) return;
    if (select.value === "DELETE" && !confirm(document.body.dataset.confirm)) {
      select.value = "";
      return;
    }
    const body = { [select.dataset.field]: select.value };
    if (select.dataset.id) body._id = select.dataset.id;
    try {
      const response = await fetch(select.dataset.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || document.body.dataset.failed);
      window.location.reload();
    } catch (err) {
      alert(err.message);
      select.value = "";
    }
  });
});
