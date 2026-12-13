(() => {
  "use strict";

  const form = document.querySelector(".contact-form");
  const navToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const allNavLinks = [...document.querySelectorAll(".nav-links a, .mobile-nav a")];

  // Keep the copyright year current without needing a yearly edit.
  const year = document.querySelector("#current-year");
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation.
  if (navToggle && mobileNav) {
    const closeMenu = () => {
      mobileNav.hidden = true;
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
    };
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      mobileNav.hidden = isOpen;
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    });
    allNavLinks.forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Highlight the section currently in view.
  if ("IntersectionObserver" in window && navLinks.length) {
    const sections = [...document.querySelectorAll("main > header[id], main > section[id]")];
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Subtle scroll reveals. If the browser does not support the API, content stays visible.
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js-ready");
    const revealTargets = document.querySelectorAll(
      ".section-heading, .about-copy, .profile-details, .journey-list li, .skill-card, .featured-project, .secondary-project, .contact-layout"
    );
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(element => revealObserver.observe(element));
  }

  // Contact form: use Formspree when configured; otherwise retain the mail-app fallback.
  if (form) {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const status = form.querySelector('[role="status"]');
      const submitButton = form.querySelector('button[type="submit"]');
      const email = form.dataset.email || "abhishekbabu.knr@gmail.com";
      const formspree = (form.dataset.formspree || "").trim();

      if (!formspree) {
        const subject = encodeURIComponent(data.get("subject") || "Portfolio enquiry");
        const body = encodeURIComponent(
          `${data.get("message")}\n\nFrom: ${data.get("name")} (${data.get("email")})`
        );
        if (status) status.textContent = "Opening your email app. If it doesn't open, email me directly.";
        window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.dataset.originalText = submitButton.innerHTML;
        submitButton.innerHTML = 'Sending <span>…</span>';
      }
      if (status) status.textContent = "Sending your message…";

      try {
        const response = await fetch(formspree, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Form submission failed");
        form.reset();
        if (status) status.textContent = "Message sent. Thank you for reaching out!";
      } catch (error) {
        if (status) status.textContent = "Message not sent. Please try again or email me directly.";
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = submitButton.dataset.originalText || 'Send message <span>↗</span>';
        }
      }
    });
  }
})();
