/** JT Smart Links | GPL-2.0-or-later */
const options = window.Joomla?.getOptions('plg_system_jtsmartlinks');
if (options && document.body) init(options);

function init(o) {
    const prefix = 'jt-smartlinks';
    const icons = {link:'↗', globe:'◎', copy:'⧉', check:'✓'};
    const labels = o.labels;
    const triggers = new Map();
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        n.className = `${prefix}-${cls}`;
        if (text) n.textContent = text;
        return n;
    };
    const panel = el('div', 'panel');
    panel.id = `${prefix}-panel`;
    panel.dataset.theme = ['light','dark'].includes(o.theme) ? o.theme : 'auto';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', labels.preview);
    const native = typeof panel.showPopover === 'function';
    if (native) panel.setAttribute('popover', 'manual');
    panel.hidden = true;
    const globe = el('span', 'globe', icons.globe);
    globe.setAttribute('aria-hidden', 'true');
    const favicon = el('img', 'favicon');
    favicon.alt = ''; favicon.hidden = true; favicon.referrerPolicy = 'no-referrer';
    favicon.addEventListener('load', () => {favicon.hidden = false; globe.hidden = true;});
    favicon.addEventListener('error', () => {favicon.hidden = true; globe.hidden = false;});
    const url = el('a', 'url');
    url.target = '_blank'; url.rel = 'noopener noreferrer';
    const open = el('a', 'action', icons.link);
    open.target = '_blank'; open.rel = 'noopener noreferrer';
    open.setAttribute('aria-label', labels.open); open.title = labels.open;
    const copy = el('button', 'action', icons.copy);
    copy.type = 'button'; copy.title = labels.copy; copy.setAttribute('aria-label', labels.copy);
    const status = el('span', 'status'); status.setAttribute('role', 'status');
    panel.append(globe, favicon, url, open, copy, status);
    document.body.append(panel);
    let active = null, enter, leave, feedback, pinned = false;
    const hardExclude = 'form, [contenteditable]:not([contenteditable="false"]), [data-jt-smartlinks-ignore], [inert], [role="button"], .jt-smartlinks-panel';
    const validSelector = (s, fallback) => { try { document.querySelector(s); return s; } catch { return fallback; } };
    const scope = validSelector(o.scope || 'body', 'body');
    const exclude = validSelector(o.exclude || ':not(*)', ':not(*)');
    function destination(a) {
        if (!a || !a.matches('a[href]') || !a.closest(scope) || a.closest(hardExclude) || a.closest(exclude) || a.hasAttribute('download') || a.getAttribute('href').trim().startsWith('#')) return null;
        try {
            const u = new URL(a.href, document.baseURI);
            if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
            if (u.origin === location.origin ? !o.internal : !o.external) return null;
            return u;
        } catch { return null; }
    }
    function scan() {
        for (const [a,b] of triggers) {
            if (!a.isConnected || !destination(a) || a.nextElementSibling !== b) {
                if (active === a) close();
                b.remove(); triggers.delete(a);
            }
        }
        document.querySelectorAll('a[href]').forEach(a => {
            if (triggers.has(a) || !destination(a)) return;
            const b = el('button','trigger',icons.link);
            b.type = 'button'; b.title = labels.preview;
            b.setAttribute('aria-label', `${labels.preview}: ${a.textContent.trim() || a.href}`);
            b.setAttribute('aria-controls', panel.id); b.setAttribute('aria-expanded','false');
            a.after(b); triggers.set(a,b);
        });
    }
    function anchor(target) {
        if (!(target instanceof Element)) return null;
        const a = target.closest('a[href]');
        if (a && triggers.has(a)) return a;
        const b = target.closest(`.${prefix}-trigger`);
        return b && triggers.get(b.previousElementSibling) === b ? b.previousElementSibling : null;
    }
    function position() {
        if (!active) return;
        const r = active.getBoundingClientRect(), p = panel.getBoundingClientRect();
        const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
        if (r.bottom < 0 || r.top > h || r.right < 0 || r.left > w) { close(); return; }
        panel.style.left = `${Math.max(8, Math.min(r.left, w-p.width-8))}px`;
        panel.style.top = `${Math.max(8, Math.min(r.top >= p.height+8 ? r.top-p.height-4 : r.bottom+4, h-p.height-8))}px`;
    }
    function close(restore = false) {
        clearTimeout(enter); clearTimeout(leave); clearTimeout(feedback);
        if (!active) return;
        const b = triggers.get(active);
        b?.setAttribute('aria-expanded','false');
        if (native && panel.matches(':popover-open')) panel.hidePopover();
        panel.hidden = true; active = null; pinned = false;
        favicon.removeAttribute('src'); favicon.hidden = true; globe.hidden = false;
        if (restore) b?.focus();
    }
    function show(a, lock = false) {
        clearTimeout(enter); clearTimeout(leave);
        const u = destination(a);
        if (!u) return;
        if (active === a) { pinned ||= lock; return; }
        close(); active = a; pinned = lock;
        url.href = open.href = u.href; url.textContent = url.title = u.href;
        if (o.favicon && u.protocol === 'https:') favicon.src = new URL('/favicon.ico', u.origin).href;
        copy.textContent = icons.copy; status.textContent = '';
        triggers.get(a)?.setAttribute('aria-expanded','true');
        panel.hidden = false;
        if (native) panel.showPopover();
        position();
    }
    function scheduleClose() {
        clearTimeout(enter); clearTimeout(leave);
        if (!pinned) leave = setTimeout(() => { if (!panel.contains(document.activeElement)) close(); }, 250);
    }
    document.addEventListener('pointerover', e => {
        if (e.pointerType === 'touch') return;
        if (panel.contains(e.target)) { clearTimeout(leave); return; }
        const a = anchor(e.target);
        if (!a || (pinned && active !== a)) return;
        clearTimeout(enter); clearTimeout(leave);
        if (a !== active) enter = setTimeout(() => show(a), o.delay);
    });
    document.addEventListener('pointerout', e => {
        if (e.pointerType === 'touch') return;
        if ((anchor(e.target) || panel.contains(e.target)) && !panel.contains(e.relatedTarget) && (!active || anchor(e.relatedTarget) !== active)) scheduleClose();
    });
    document.addEventListener('click', e => {
        const b = e.target instanceof Element && e.target.closest(`.${prefix}-trigger`);
        if (b) {
            const a = anchor(b);
            if (active === a && pinned) close(true);
            else { show(a, true); if (active === a) url.focus({preventScroll:true}); }
        } else if (active && !panel.contains(e.target) && !anchor(e.target)) close();
    });
    document.addEventListener('keydown', e => {
        if (!active) return;
        if (e.key === 'Escape') { e.preventDefault(); close(panel.contains(document.activeElement)); }
        if (e.key === 'Tab' && panel.contains(document.activeElement)) {
            if (e.shiftKey && document.activeElement === url || !e.shiftKey && document.activeElement === copy) {
                const b = triggers.get(active); close(); b?.focus();
                if (e.shiftKey) e.preventDefault();
            }
        }
    });
    copy.addEventListener('click', async () => {
        const a = active, u = destination(a);
        if (!u) return;
        try {
            await navigator.clipboard.writeText(u.href);
            if (active !== a) return;
            copy.textContent = icons.check; status.textContent = labels.copied;
        } catch {
            if (active !== a) return;
            status.textContent = labels.failed;
        }
        clearTimeout(feedback);
        feedback = setTimeout(() => {copy.textContent = icons.copy; status.textContent = '';}, 2200);
    });
    window.addEventListener('resize', position);
    document.addEventListener('scroll', position, {capture:true, passive:true});
    scan();
    let scheduled = false;
    new MutationObserver(records => {
        if (scheduled || records.every(r => panel.contains(r.target) || (r.type === 'childList' && [...r.addedNodes,...r.removedNodes].every(n => n instanceof Element && n.classList.contains(`${prefix}-trigger`))))) return;
        scheduled = true;
        requestAnimationFrame(() => {scheduled = false; scan();});
    }).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['href','class','download','data-jt-smartlinks-ignore','contenteditable']});
}
