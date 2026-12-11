import { initAreaMap } from './area-map';

/* ===== Price tabs (Cars / Crossovers / Trucks) ===== */
async function initTabs() {
  const roots = document.querySelectorAll<HTMLElement>('[data-tabs]');
  if (!roots.length) return;

  // focusgroup attributes are set here rather than in markup so the HTML passes the validator
  roots.forEach((root) => {
    root.querySelector('[role="tablist"]')?.setAttribute('focusgroup', 'tablist nomemory');
    root.querySelector('[role="tab"][aria-selected="true"]')?.setAttribute('focusgroupstart', '');
  });

  // ←/→ arrows come from native focusgroup; where it is missing, a lightweight polyfill
  if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
    try {
      // shadowless: smaller bundle, there is no Shadow DOM on the page
      const { polyfill } = await import('@microsoft/focusgroup-polyfill/shadowless');
      roots.forEach((root) => polyfill(root));
    } catch {
      /* without the polyfill the tabs still work with click and Tab */
    }
  }

  for (const root of roots) {
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const panels = tabs.map((t) => root.querySelector<HTMLElement>(`[aria-labelledby="${t.id}"]`)!);

    const select = (selected: HTMLButtonElement) => {
      tabs.forEach((tab, i) => {
        const on = tab === selected;
        tab.setAttribute('aria-selected', String(on));
        tab.toggleAttribute('focusgroupstart', on);
        const panel = panels[i];
        if (on) {
          panel.hidden = false;
          panel.tabIndex = 0;
        } else {
          // until-found: the hidden price list is found by Ctrl+F and stays in search engine indexes
          panel.setAttribute('hidden', 'until-found');
          panel.removeAttribute('tabindex');
        }
      });
    };

    // Selection follows focus (like a radio group), click selects too
    root.addEventListener('click', (e) => {
      const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
      if (tab) select(tab);
    });
    root.addEventListener('focusin', (e) => {
      const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
      if (tab && tab.getAttribute('aria-selected') !== 'true') select(tab);
    });
    // Find-in-page revealed another panel, so sync the tab
    root.addEventListener('beforematch', (e) => {
      const i = panels.indexOf(e.target as HTMLElement);
      if (i >= 0) select(tabs[i]);
    });
  }
}

/* ===== Lead forms ===== */

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

/** form_success event for GTM. No phone number or other personal data. */
function trackFormSuccess(form: HTMLFormElement) {
  const fd = new FormData(form);
  const event: Record<string, unknown> = {
    event: 'form_success',
    form_type: form.dataset.formType,
  };
  const problem = fd.get('reason');
  if (typeof problem === 'string' && problem) event.problem = problem;
  const cars = Number.parseInt(String(fd.get('cars') ?? ''), 10);
  if (fd.has('cars') && Number.isInteger(cars) && cars > 0) event.cars_count = cars;
  event.page_language = fd.get('lang') === 'ru' ? 'ru' : 'uk';

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(event);
}

function initForms() {
  for (const form of document.querySelectorAll<HTMLFormElement>('[data-lead-form]')) {
    const wrap = form.closest<HTMLElement>('[data-lead]')!;
    const done = wrap.querySelector<HTMLElement>('[data-done]')!;
    const submitError = form.querySelector<HTMLElement>('[data-submit-error]')!;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const phone = form.querySelector<HTMLInputElement>('input[name="phone"]')!;
    const phoneError = form.querySelector<HTMLElement>(`#${CSS.escape(phone.id)}-error`)!;

    const digits = (v: string) => v.replace(/\D/g, '').length;
    const validatePhone = () => {
      const ok = phone.checkValidity() && digits(phone.value) >= 9;
      phone.setAttribute('aria-invalid', String(!ok));
      phoneError.textContent = ok ? '' : (form.dataset.msgPhone ?? '');
      return ok;
    };

    // Show the error after interaction (blur), clear it as soon as it is fixed
    phone.addEventListener('blur', () => {
      if (phone.value) validatePhone();
    });
    phone.addEventListener('input', () => {
      if (phone.getAttribute('aria-invalid') === 'true' && digits(phone.value) >= 9 && phone.checkValidity()) {
        phone.setAttribute('aria-invalid', 'false');
        phoneError.textContent = '';
      }
    });

    let sent = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sent || button.getAttribute('aria-disabled') === 'true') return;
      submitError.textContent = '';
      if (!validatePhone()) {
        phone.focus();
        return;
      }

      button.setAttribute('aria-disabled', 'true');
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        // Success only when the handler really replied {ok: true}: if PHP does not run on the host,
        // the server may return the file itself with status 200, and the lead would be silently lost
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.ok !== true) throw new Error(String(res.status));
        sent = true;
        // A bot that filled the trap also gets ok from the server, but we do not send the event for it
        const honeypot = form.querySelector<HTMLInputElement>('input[name="website"]');
        if (!honeypot?.value) trackFormSuccess(form);
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } catch {
        submitError.textContent = form.dataset.msgError ?? '';
        button.removeAttribute('aria-disabled');
      }
    });
  }
}

/* ===== Sticky bar: appears once the hero buttons leave the viewport ===== */
function initStickyBar() {
  const bar = document.querySelector<HTMLElement>('[data-sticky-bar]');
  const heroCta = document.querySelector('[data-hero-cta]');
  if (!bar || !heroCta) return;

  const setHidden = (hidden: boolean) => {
    bar.toggleAttribute('data-hidden', hidden);
    bar.inert = hidden;
  };

  new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { threshold: 0 }).observe(heroCta);
}

initTabs();
initForms();
/* ===== "Back to top" button ===== */
function initToTop() {
  const button = document.querySelector<HTMLAnchorElement>('[data-to-top]');
  if (!button) return;
  // First header link: focus moves here when the button disappears at the top of the page
  const topTarget = document.querySelector<HTMLElement>('.site-header a');

  // Firefox/Safari do not support scroll-state container queries yet, so show the button via the top marker
  if (!CSS.supports('container-type', 'scroll-state')) {
    const sentinel = document.querySelector('[data-scroll-sentinel]');
    if (sentinel) {
      const root = document.documentElement;
      root.setAttribute('data-scroll-fallback', '');
      new IntersectionObserver(([entry]) => root.toggleAttribute('data-scrolled', !entry.isIntersecting)).observe(
        sentinel,
      );
    }
  }

  button.addEventListener('click', (e) => {
    e.preventDefault(); // without #top in the URL; without JS a plain link works
    // behavior 'auto' follows CSS scroll-behavior: smooth, but instant with reduced motion
    window.scrollTo({ top: 0 });
    topTarget?.focus({ preventScroll: true });
  });

  // If the button is focused and the page is scrolled up with keys (Home/PgUp), it hides
  // and focus "falls" to body. Move it to the start of the page.
  button.addEventListener('focusout', (e) => {
    if (e.relatedTarget) return;
    requestAnimationFrame(() => {
      if (document.activeElement === document.body && getComputedStyle(button).visibility === 'hidden') {
        topTarget?.focus({ preventScroll: true });
      }
    });
  });
}

/* ===== Reviews slider. Scrolling and snap are native, this only adds buttons, dots and announcements ===== */
function initReviews() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-reviews]')) {
    const track = root.querySelector<HTMLElement>('[data-track]')!;
    const slides = [...track.children] as HTMLElement[];
    const prev = root.querySelector<HTMLButtonElement>('[data-direction="previous"]')!;
    const next = root.querySelector<HTMLButtonElement>('[data-direction="next"]')!;
    const nav = root.querySelector<HTMLElement>('[data-markers]')!;
    const status = root.querySelector<HTMLElement>('[data-status-region]')!;
    const m = slides.length;
    if (m < 2) continue;

    const markers = slides.map((slide, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', slide.dataset.markerName ?? String(i + 1));
      b.addEventListener('click', () => go(i));
      nav.append(b);
      return b;
    });
    prev.hidden = next.hidden = nav.hidden = false;
    root.dataset.ready = '';

    const max = () => track.scrollWidth - track.clientWidth;
    const offset = (i: number) =>
      slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    // Current review is measured from the left edge of the track; at the very end it is always the last one
    const nearest = () => {
      if (track.scrollLeft >= max() - 2) return m - 1;
      let best = 0;
      slides.forEach((_, i) => {
        if (Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft)) best = i;
      });
      return best;
    };

    let pending: number | null = null;
    let settled = -1;
    let frame = 0;

    const mark = (i: number) => {
      markers.forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
    };
    const go = (i: number) => {
      pending = Math.max(0, Math.min(m - 1, i));
      mark(pending);
      const left = Math.min(offset(pending), max());
      // If the track is already in place, scrollend will not fire, so finish right away
      if (Math.abs(left - track.scrollLeft) < 1) return settle();
      track.scrollTo({ left });
    };
    const settle = () => {
      pending = null;
      const i = nearest();
      mark(i);
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft >= max() - 2;
      // If the focused button became disabled, move focus to the opposite one
      if (atStart && document.activeElement === prev) next.focus();
      if (atEnd && document.activeElement === next) prev.focus();
      prev.disabled = atStart;
      next.disabled = atEnd;
      if (settled !== -1 && i !== settled) {
        status.textContent = (root.dataset.status ?? '').replace('{n}', String(i + 1)).replace('{m}', String(m));
      }
      settled = i;
    };

    // Step by position, not by index. On desktop two reviews are visible, and at the end of the track
    // the second-to-last and last share one position, so "index minus one" would not scroll anywhere
    const pos = (i: number) => Math.min(offset(i), max());
    const step = (dir: -1 | 1) => {
      const from = pending !== null ? pos(pending) : track.scrollLeft;
      const order = dir < 0 ? slides.map((_, i) => m - 1 - i) : slides.map((_, i) => i);
      const target = order.find((i) => (dir < 0 ? pos(i) < from - 1 : pos(i) > from + 1));
      if (target !== undefined) go(target);
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));

    track.addEventListener(
      'scroll',
      () => {
        if (pending !== null || frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          mark(nearest());
        });
      },
      { passive: true },
    );
    if ('onscrollend' in window) {
      track.addEventListener('scrollend', settle);
    } else {
      let t = 0;
      track.addEventListener('scroll', () => {
        clearTimeout(t);
        t = window.setTimeout(settle, 120);
      }, { passive: true });
    }
    settle();
  }
}

initReviews();
initStickyBar();
initToTop();
initAreaMap();
