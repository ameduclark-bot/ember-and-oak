const config = window.EMBER_OAK_CONFIG;
const tokenKey = "emberOakAdminToken";
const loginView = document.querySelector("#login-view");
const dashboardView = document.querySelector("#dashboard-view");
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");
let dashboardData = null;

function setLoginStatus(message, type = "error") {
  loginStatus.textContent = message;
  loginStatus.className = `admin-status is-visible ${type === "success" ? "is-success" : ""}`;
}

function adminFetch(path, options = {}) {
  const token = localStorage.getItem(tokenKey);
  return fetch(`${config.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
}

async function signIn(event) {
  event.preventDefault();
  const button = loginForm.querySelector("button");
  const original = button.textContent;
  button.disabled = true;
  button.textContent = "Signing in…";

  try {
    const response = await fetch(`${config.apiBaseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(loginForm).entries()))
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Sign-in failed.");

    localStorage.setItem(tokenKey, result.token);
    document.querySelector("#admin-user").textContent = `${result.admin.name} · ${result.admin.role}`;
    setLoginStatus("Signed in successfully.", "success");
    loginView.hidden = true;
    dashboardView.hidden = false;
    await loadDashboard();
  } catch (error) {
    setLoginStatus(error.message);
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

function setAdminState(message, type = "") {
  const state = document.querySelector("#admin-state");
  state.textContent = message;
  state.className = `admin-state is-visible ${type ? `is-${type}` : ""}`;
}

function renderStats(stats) {
  const items = [
    ["Pending", stats.reservations?.pending || 0],
    ["Confirmed", stats.reservations?.confirmed || 0],
    ["Unread", stats.messages?.unread || 0],
    ["Replied", stats.messages?.replied || 0]
  ];
  document.querySelector("#admin-stats").innerHTML = items.map(([label, value]) =>
    `<article class="admin-stat"><strong>${value}</strong><span>${label}</span></article>`
  ).join("");
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value == null ? "" : String(value);
  return element.innerHTML;
}

function renderReservations(rows) {
  const body = document.querySelector("#reservations-body");
  if (!rows.length) {
    document.querySelector("#reservations-panel").innerHTML =
      '<div class="admin-state is-visible">No reservations have been received yet.</div>';
    return;
  }

  body.innerHTML = rows.map((row) => {
    const date = row.date ? new Date(row.date).toLocaleDateString() : "—";
    return `<tr>
      <td><strong>${escapeHtml(row.name)}</strong></td>
      <td>${escapeHtml(date)}<br>${escapeHtml(row.time)}</td>
      <td>${row.guests}</td>
      <td>${escapeHtml(row.email)}<br>${escapeHtml(row.phone)}</td>
      <td><select aria-label="Reservation status" data-reservation-status="${row._id}">
        ${["pending", "confirmed", "cancelled", "completed"].map((status) =>
          `<option value="${status}" ${row.status === status ? "selected" : ""}>${status}</option>`
        ).join("")}
      </select></td>
    </tr>`;
  }).join("");

  body.querySelectorAll("[data-reservation-status]").forEach((select) => {
    select.addEventListener("change", () => updateReservation(select.dataset.reservationStatus, select.value));
  });
}

function renderMessages(rows) {
  const body = document.querySelector("#messages-body");
  if (!rows.length) {
    document.querySelector("#messages-panel").innerHTML =
      '<div class="admin-state is-visible">No contact messages have been received yet.</div>';
    return;
  }

  body.innerHTML = rows.map((row) => `<tr>
    <td><strong>${escapeHtml(row.name)}</strong><br>${escapeHtml(row.email)}</td>
    <td>${escapeHtml(row.subject)}</td>
    <td class="admin-message-preview">${escapeHtml(row.message)}</td>
    <td>${row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}</td>
    <td><select aria-label="Message status" data-message-status="${row._id}">
      ${["unread", "read", "replied", "archived"].map((status) =>
        `<option value="${status}" ${row.status === status ? "selected" : ""}>${status}</option>`
      ).join("")}
    </select></td>
  </tr>`).join("");

  body.querySelectorAll("[data-message-status]").forEach((select) => {
    select.addEventListener("change", () => updateMessage(select.dataset.messageStatus, select.value));
  });
}

async function loadDashboard() {
  setAdminState("Loading dashboard…");
  try {
    const response = await adminFetch("/admin/dashboard");
    const result = await response.json();
    if (response.status === 401) {
      localStorage.removeItem(tokenKey);
      dashboardView.hidden = true;
      loginView.hidden = false;
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (!response.ok) throw new Error(result.message || "Dashboard could not be loaded.");

    dashboardData = result;
    renderStats(result.stats);
    renderReservations(result.reservations);
    renderMessages(result.messages);
    document.querySelector("#admin-state").className = "admin-state";
  } catch (error) {
    setAdminState(error.message, "error");
  }
}

async function updateReservation(id, status) {
  try {
    const response = await adminFetch(`/admin/reservations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    if (!response.ok) throw new Error("The reservation status could not be updated.");
  } catch (error) {
    setAdminState(error.message, "error");
  }
}

async function updateMessage(id, status) {
  try {
    const response = await adminFetch(`/admin/messages/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    if (!response.ok) throw new Error("The message status could not be updated.");
  } catch (error) {
    setAdminState(error.message, "error");
  }
}

loginForm.addEventListener("submit", signIn);

document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("[data-admin-tab]").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const isReservations = tab.dataset.adminTab === "reservations";
    document.querySelector("#reservations-panel").hidden = !isReservations;
    document.querySelector("#messages-panel").hidden = isReservations;
    document.querySelector("#admin-title").textContent = isReservations ? "Reservations" : "Contact Messages";
  });
});

document.querySelector("#logout-button").addEventListener("click", () => {
  localStorage.removeItem(tokenKey);
  dashboardView.hidden = true;
  loginView.hidden = false;
  loginForm.reset();
  loginStatus.className = "admin-status";
});

if (localStorage.getItem(tokenKey)) {
  loginView.hidden = true;
  dashboardView.hidden = false;
  loadDashboard();
}
