// Status change for flowers and users: POST JSON, reload on success.
document.querySelectorAll(".status-select").forEach((select) => {
  select.addEventListener("change", async () => {
    if (!select.value) return;
    if (select.value === "DELETE" && !confirm("Are you sure you want to delete?")) {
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
      if (!response.ok) throw new Error(data.message || "Update is failed!");
      window.location.reload();
    } catch (err) {
      alert(err.message);
      select.value = "";
    }
  });
});
