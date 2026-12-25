const FrontendConfig = window.EMBER_OAK_CONFIG || {
  apiBaseUrl: "http://localhost:5000/api",
  environment: "development"
};

document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

function updateHeader() {
  if (!header) return;
  header.classList.toggle("is-solid", window.scrollY > 80);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    });
  });
}

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll(".reveal").forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");
});

document.querySelectorAll(".menu-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".menu-tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(tab.dataset.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const today = new Date();
const todayValue = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

document.querySelectorAll('input[type="date"]').forEach((input) => {
  input.min = todayValue;
});

function setFormStatus(form, message, type = "error") {
  let status = form.querySelector(".form-status");
  if (!status) {
    status = document.createElement("div");
    status.className = "form-status";
    form.appendChild(status);
  }
  status.textContent = message;
  status.className = `form-status is-visible is-${type}`;
  status.setAttribute("role", type === "error" ? "alert" : "status");
}

document.querySelectorAll("[data-api-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = submitButton?.textContent;
    const endpoint = form.dataset.apiEndpoint;

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }

    setFormStatus(form, "Sending your request…", "loading");

    try {
      if (!endpoint) throw new Error("This form has not been configured with an API endpoint.");

      const response = await fetch(`${FrontendConfig.apiBaseUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "The server could not accept your request.");
      }

      setFormStatus(
        form,
        result.message || "Thank you. Your request has been received.",
        "success"
      );
      form.reset();
    } catch (error) {
      setFormStatus(
        form,
        error.message || "We could not connect to the server. Please try again.",
        "error"
      );
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
});
