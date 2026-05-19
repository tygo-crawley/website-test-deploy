/* ============================================================
   Thames Valley Financial — site.js
   Tiny, vanilla JS. The site is content, not an app.
   ============================================================ */

(function () {
  'use strict';

  /* --------------------------------------------------------
     1. Top nav — About dropdown + mobile menu toggle
     -------------------------------------------------------- */
  function initTopNav() {
    var dropdown = document.querySelector('.top-nav__dropdown');
    var trigger  = dropdown && dropdown.querySelector('.top-nav__dropdown-trigger');
    var panel    = dropdown && dropdown.querySelector('.top-nav__dropdown-panel');

    if (dropdown && trigger && panel) {
      var openDropdown = function () {
        trigger.setAttribute('aria-expanded', 'true');
        panel.setAttribute('data-open', 'true');
      };
      var closeDropdown = function () {
        trigger.setAttribute('aria-expanded', 'false');
        panel.setAttribute('data-open', 'false');
      };
      var toggleDropdown = function () {
        if (trigger.getAttribute('aria-expanded') === 'true') closeDropdown();
        else openDropdown();
      };

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        toggleDropdown();
      });

      // Hover-open on desktop
      var hoverMQ = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
      var hoverHandler = function (e) {
        if (!hoverMQ.matches) return;
        if (e.type === 'mouseenter') openDropdown();
        if (e.type === 'mouseleave') closeDropdown();
      };
      dropdown.addEventListener('mouseenter', hoverHandler);
      dropdown.addEventListener('mouseleave', hoverHandler);

      // Close on Escape (when focus is anywhere inside the dropdown)
      dropdown.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeDropdown();
          trigger.focus();
        }
      });

      // Close on outside click
      document.addEventListener('click', function (e) {
        if (!dropdown.contains(e.target)) closeDropdown();
      });

      // Close when focus leaves the dropdown subtree
      dropdown.addEventListener('focusout', function (e) {
        // relatedTarget = the element receiving focus
        if (e.relatedTarget && dropdown.contains(e.relatedTarget)) return;
        closeDropdown();
      });
    }

    // Mobile menu toggle
    var menuToggle = document.querySelector('.top-nav__toggle');
    var menu       = document.getElementById('primary-menu');
    if (menuToggle && menu) {
      menuToggle.addEventListener('click', function () {
        var open = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!open));
        menuToggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
        if (open) menu.removeAttribute('data-open');
        else menu.setAttribute('data-open', 'true');
      });
    }
  }

  /* --------------------------------------------------------
     2. Team page — Management / Board tablist
     ARIA: tablist + tab + tabpanel; arrow-key navigation;
     hash-deep-linkable via #management / #board.
     -------------------------------------------------------- */
  function initTabs() {
    var list = document.querySelector('.tabs__list[role="tablist"]');
    if (!list) return;

    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    var activate = function (tab, setFocus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) {
          if (selected) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        }
      });
      if (setFocus) tab.focus();
      // Reflect into URL hash without scrolling
      var name = tab.getAttribute('data-tab');
      if (name && history.replaceState) {
        history.replaceState(null, '', '#' + name);
      }
    };

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { activate(tab, true); });
      tab.addEventListener('keydown', function (e) {
        var idx = tabs.indexOf(tab);
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          next = tabs[(idx + 1) % tabs.length];
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          next = tabs[(idx - 1 + tabs.length) % tabs.length];
        } else if (e.key === 'Home') {
          next = tabs[0];
        } else if (e.key === 'End') {
          next = tabs[tabs.length - 1];
        }
        if (next) {
          e.preventDefault();
          activate(next, true);
        }
      });
    });

    // Honor an initial hash
    if (window.location.hash) {
      var name = window.location.hash.replace('#', '');
      var match = tabs.filter(function (t) { return t.getAttribute('data-tab') === name; })[0];
      if (match) activate(match, false);
    }
  }

  /* --------------------------------------------------------
     3. Team page — bio modal (native <dialog>)
     -------------------------------------------------------- */
  function initBioModal() {
    var modal = document.getElementById('bio-modal');
    if (!modal) return;

    var photo    = modal.querySelector('#bio-modal-photo');
    var section  = modal.querySelector('#bio-modal-section');
    var nameEl   = modal.querySelector('#bio-modal-name');
    var titleEl  = modal.querySelector('#bio-modal-title');
    var bodyEl   = modal.querySelector('#bio-modal-body');
    var closeBtn = modal.querySelector('.bio-modal__close');
    var lastTrigger = null;

    var openFor = function (trigger) {
      var card = trigger.closest('.person-card');
      if (!card) return;
      var bioTpl = card.querySelector('template.person-card__bio');
      var img    = card.querySelector('.person-card__photo');
      var name   = card.querySelector('.person-card__name');
      var title  = card.querySelector('.person-card__title');

      lastTrigger = trigger;

      // Photo
      if (img && photo) {
        photo.src = img.currentSrc || img.src;
        photo.alt = img.alt || '';
      }

      // Eyebrow (Management vs Board)
      if (section) {
        section.textContent = trigger.getAttribute('data-section') || '';
      }

      // Name + title — clone so any inline placeholder span comes through
      if (nameEl && name) {
        nameEl.textContent = name.textContent;
      }
      if (titleEl && title) {
        // Preserve placeholder formatting if title is a placeholder span
        titleEl.innerHTML = '';
        titleEl.appendChild(title.cloneNode(true));
        // Strip the wrapper, keep its children
        var wrapped = titleEl.firstChild;
        while (wrapped && wrapped.firstChild) {
          titleEl.appendChild(wrapped.firstChild);
        }
        if (wrapped) titleEl.removeChild(wrapped);
      }

      // Bio body — clone the template content into the modal
      if (bodyEl && bioTpl) {
        bodyEl.innerHTML = '';
        bodyEl.appendChild(bioTpl.content.cloneNode(true));
      }

      // Open
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        // Polyfill fallback for browsers without <dialog> (very old)
        modal.setAttribute('open', '');
      }
      document.body.classList.add('modal-open');

      // Move focus to the close button after the open animation
      window.setTimeout(function () { closeBtn && closeBtn.focus(); }, 60);
    };

    var close = function () {
      if (modal.open && typeof modal.close === 'function') modal.close();
      else modal.removeAttribute('open');
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
      lastTrigger = null;
    };

    // Wire every card trigger
    var triggers = document.querySelectorAll('.person-card__trigger');
    Array.prototype.forEach.call(triggers, function (t) {
      t.addEventListener('click', function () { openFor(t); });
    });

    // Close button
    if (closeBtn) closeBtn.addEventListener('click', close);

    // Close on backdrop click — when the user clicks the dialog element
    // itself (the area outside .bio-modal__inner)
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });

    // Escape key — native <dialog> handles this and fires `cancel`
    modal.addEventListener('cancel', function (e) {
      e.preventDefault();
      close();
    });
    modal.addEventListener('close', function () {
      document.body.classList.remove('modal-open');
    });
  }

  /* --------------------------------------------------------
     4. Contact form — validate and stub-submit
     -------------------------------------------------------- */
  function initContactForm() {
    var form = document.getElementById('stay-in-touch-form');
    if (!form) return;

    var container    = document.getElementById('contact-form-container');
    var confirmation = document.getElementById('contact-form-confirmation');
    var heading      = container && container.querySelector('h2');

    var fields = {
      fullname: form.querySelector('[data-field="fullname"]'),
      email:    form.querySelector('[data-field="email"]'),
      company:  form.querySelector('[data-field="company"]'),
      audience: form.querySelector('[data-field="audience"]')
    };

    var setError = function (wrap, on) {
      if (!wrap) return;
      if (on) wrap.classList.add('form-field--error');
      else wrap.classList.remove('form-field--error');
    };

    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var validate = function () {
      var ok = true;

      var name = form.fullname.value.trim();
      if (!name) { setError(fields.fullname, true); ok = false; }
      else setError(fields.fullname, false);

      var email = form.email.value.trim();
      if (!emailRegex.test(email)) { setError(fields.email, true); ok = false; }
      else setError(fields.email, false);

      var audience = form.querySelector('input[name="audience"]:checked');
      if (!audience) { setError(fields.audience, true); ok = false; }
      else setError(fields.audience, false);

      // Company is required only for sponsor / advisor selections (per brief).
      var company = form.company.value.trim();
      var requireCompany = audience && (audience.value === 'sponsor' || audience.value === 'advisor');
      if (requireCompany && !company) { setError(fields.company, true); ok = false; }
      else setError(fields.company, false);

      return ok;
    };

    // Re-validate live once the user has tried to submit.
    var dirty = false;
    Array.prototype.forEach.call(form.elements, function (el) {
      el.addEventListener('input', function () { if (dirty) validate(); });
      el.addEventListener('change', function () { if (dirty) validate(); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      dirty = true;

      // Honeypot — bots fill the hidden "website" field.
      if (form.elements['website'] && form.elements['website'].value) {
        return; // silently drop
      }

      if (!validate()) {
        // Scroll the first error into view for keyboard users.
        var firstError = form.querySelector('.form-field--error');
        if (firstError) {
          var input = firstError.querySelector('input, textarea, select');
          if (input && typeof input.focus === 'function') input.focus();
        }
        return;
      }

      var payload = {
        fullname: form.fullname.value.trim(),
        email:    form.email.value.trim(),
        company:  form.company.value.trim(),
        audience: (form.querySelector('input[name="audience"]:checked') || {}).value || '',
        message:  form.message.value.trim()
      };

      /* --------------------------------------------------------
         [OPEN DECISION #12 — wire to backend]
         When Corey selects a backend (Cloudflare Workers /
         Formspree / Netlify Forms / etc.), replace the console.log
         + setTimeout below with a real fetch() POST to the
         submission endpoint. On success, show the confirmation
         block. On failure, surface an inline error above the
         submit button rather than redirecting.
         -------------------------------------------------------- */
      console.log('[stay-in-touch] submission payload:', payload);

      // Simulate network latency, then show the confirmation block.
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

      window.setTimeout(function () {
        form.hidden = true;
        if (heading) heading.hidden = true;
        if (confirmation) {
          confirmation.hidden = false;
          // Move focus to the confirmation so screen readers announce it.
          confirmation.setAttribute('tabindex', '-1');
          confirmation.focus();
        }
      }, 250);
    });
  }

  /* --------------------------------------------------------
     5. Theme toggle — light / dark, persisted to localStorage
        The <head> inline script applies the data-theme attribute
        synchronously to avoid a flash; this function only wires
        the button interaction.
     -------------------------------------------------------- */
  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    var html = document.documentElement;

    var applyTheme = function (dark) {
      if (dark) {
        html.setAttribute('data-theme', 'dark');
        btn.setAttribute('aria-label', 'Switch to light mode');
      } else {
        html.removeAttribute('data-theme');
        btn.setAttribute('aria-label', 'Switch to dark mode');
      }
    };

    // Sync button label with the state set by the inline <head> script.
    applyTheme(html.getAttribute('data-theme') === 'dark');

    btn.addEventListener('click', function () {
      var dark = html.getAttribute('data-theme') !== 'dark';
      applyTheme(dark);
      try { localStorage.setItem('tvfi-theme', dark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* --------------------------------------------------------
     Init
     -------------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initTopNav();
      initTabs();
      initBioModal();
      initContactForm();
      initThemeToggle();
    });
  } else {
    initTopNav();
    initTabs();
    initBioModal();
    initContactForm();
    initThemeToggle();
  }

})();
