

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- 1. GRAB ELEMENTS ---------- */
  const header = document.getElementById("header");
  const navMenu = document.getElementById("nav-menu");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.querySelectorAll(".nav-link");
  const backToTop = document.getElementById("back-to-top");
  const yearSpan = document.getElementById("year");
  const sections = document.querySelectorAll("main section[id]");

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- 2. MOBILE MENU (open / close) ---------- */
  const toggleIcon = navToggle ? navToggle.querySelector("i") : null;

  function openMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.add("show-menu");
    navToggle.setAttribute("aria-expanded", "true");
    if (toggleIcon) {
      toggleIcon.classList.remove("fa-bars");
      toggleIcon.classList.add("fa-xmark");
    }
  }

  function closeMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("show-menu");
    navToggle.setAttribute("aria-expanded", "false");
    if (toggleIcon) {
      toggleIcon.classList.remove("fa-xmark");
      toggleIcon.classList.add("fa-bars");
    }
  }

  if (navToggle && navMenu) {
    // Hamburger button toggles the menu
    navToggle.addEventListener("click", () => {
      navMenu.classList.contains("show-menu") ? closeMenu() : openMenu();
    });

    // Clicking a menu link closes the menu
    navLinks.forEach((link) => link.addEventListener("click", closeMenu));

    // Clicking anywhere outside the menu closes it
    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navMenu.contains(event.target);
      const clickedToggle = navToggle.contains(event.target);
      if (!clickedInsideMenu && !clickedToggle) closeMenu();
    });

    // Pressing Escape closes it
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    // If the window becomes wide (desktop), reset the menu
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  /* ---------- 3. SMOOTH SCROLLING FOR # LINKS ---------- */
  const scrollBehavior = prefersReducedMotion ? "auto" : "smooth";

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");

      // A link that is only "#" scrolls to the top
      if (href === "#") {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior });
        return;
      }

      const target = document.getElementById(href.slice(1));
      if (!target) return; // no matching section: do nothing, no error

      event.preventDefault();
      // CSS scroll-padding-top keeps the section below the fixed header
      target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      history.replaceState(null, "", href); // update the address bar
    });
  });

  /* ---------- 4. SCROLL EFFECTS (header, back-to-top, active link) ---------- */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 50);
  }

  function updateBackToTop() {
    if (!backToTop) return;
    backToTop.classList.toggle("show", window.scrollY > 400);
  }

  function updateActiveLink() {
    if (!sections.length) return;

    const offset = (header ? header.offsetHeight : 72) + 80;
    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= offset) {
        currentId = section.id;
      }
    });

    // At the very bottom of the page, highlight the last section
    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (reachedBottom) currentId = sections[sections.length - 1].id;

    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  // Run the scroll updates at most once per animation frame (smooth + efficient)
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateHeader();
      updateBackToTop();
      updateActiveLink();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll(); // set the correct state on page load

  // Back-to-top button
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    });
  }

  /* ---------- 5. REVEAL ELEMENTS ON SCROLL ---------- */
  const revealElements = document.querySelectorAll(".reveal");

  // JavaScript takes over the reveal effect from the CSS animation.
  // This also makes sure the card hover effects work correctly afterwards.
  revealElements.forEach((el) => {
    el.style.animation = "none";
  });

  const canObserve = "IntersectionObserver" in window;

  if (canObserve && !prefersReducedMotion && revealElements.length) {
    // Hide each element and give it a small stagger delay
    revealElements.forEach((el) => {
      const revealSiblings = Array.from(el.parentElement.children).filter(
        (child) => child.classList.contains("reveal")
      );
      const index = revealSiblings.indexOf(el);
      const delay = Math.min(index, 5) * 0.1; // seconds, max 0.5s

      el.style.opacity = "0";
      el.style.transform = "translateY(40px)";
      el.style.transition = "opacity 0.8s ease, transform 0.8s ease";
      el.style.transitionDelay = delay + "s";
      el.dataset.revealDelay = String(delay);
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          observer.unobserve(el); // animate only once

          // After the animation, remove the inline styles so the
          // CSS hover effects (lift, glow) work normally again
          const wait = (0.8 + Number(el.dataset.revealDelay || 0)) * 1000 + 100;
          setTimeout(() => {
            el.style.opacity = "";
            el.style.transform = "";
            el.style.transition = "";
            el.style.transitionDelay = "";
          }, wait);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }
  // If the browser has no IntersectionObserver, or the visitor prefers
  // reduced motion, everything simply stays visible (no hiding at all).

  /* ---------- 6. AUTOMATIC COPYRIGHT YEAR ---------- */
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});