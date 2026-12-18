import { icon } from './icons.js';
export { icon };
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const dom = Object.fromEntries(
  ['content', 'controls', 'tools', 'modal', 'popup', 'toast'].map((k) => [k, $('#' + k)]),
);
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const num = (v) => Number(v).toLocaleString('en-US');
export const bytes = (v) =>
  v >= 1e9 ? (v / 1e9).toFixed(2) + ' GB' : (v / 1e6).toFixed(1) + ' MB';
export const fmt = (v) => Number(v).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const pad = (n) => String(n).padStart(2, '0');
export const time = (v, decimals = 0) => {
  if (v === null || v === undefined || !Number.isFinite(+v)) return '—';
  const t = Math.max(0, decimals ? Math.round(v * 10 ** decimals) / 10 ** decimals : Math.floor(v));
  return (
    (t >= 3600 ? Math.floor(t / 3600) + ':' : '') +
    pad(Math.floor(t / 60) % 60) +
    ':' +
    (t % 60).toFixed(decimals).padStart(decimals ? 3 + decimals : 2, '0')
  );
};
export const timeValue = (s) => {
  if (!/^\d+(?::\d{1,2}){0,2}(?:\.\d+)?$/.test(s.trim()))
    throw Error('Enter seconds or a timecode like 01:23.50');
  return s
    .trim()
    .split(':')
    .reduce((n, x) => n * 60 + Number(x), 0);
};
export function param(values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item != null && item !== '') query.append(key, item);
    }
  }
  return query.toString();
}

export function searchField(id, label, hint, query) {
  $('#find').innerHTML = `<label class="search-field">${icon('search')}
    <input type="search" id="${id}" placeholder="${hint}" aria-label="${label}" aria-keyshortcuts="Control+k /" autocomplete="off" value="${esc(query)}">
    <kbd>Ctrl K</kbd></label>`;
  return $('#' + id);
}

export function nextFilter(key, active, value) {
  if (!value) return [];
  if (key === 'game') return [value];
  return active.includes(value) ? active.filter((id) => id !== value) : [...active, value];
}

export function indexGroup(key, title, labels, counts, active, covers = {}) {
  const game = key === 'game';
  const reset = `type="button" data-${key}="" aria-pressed="${!active.length}" aria-label="${title} 전체"`;
  const heading = game
    ? `<h2><button ${reset} class="game-reset" title="전체 게임 보기">${icon('shots')}${title}</button></h2>`
    : `<h2>${icon('layers')}${title}</h2><button ${reset}>전체</button>`;
  const entries = Object.entries(labels).map(([id, label]) => {
    const selected = active.includes(id);
    const count = counts[id] || 0;
    const mark = game
      ? covers[id]
        ? `<img class="game-icon" alt="" src="${esc(covers[id])}" width="18" height="18">`
        : `<i class="game-icon">${icon('shots')}</i>`
      : `<i class="tick">${icon('check')}</i>`;
    return `<button type="button" class="index-entry${selected ? ' selected' : ''}"
      data-${key}="${esc(id)}" aria-pressed="${selected}" aria-label="${esc(label)}">
      ${mark}<span>${esc(label)}</span><small>${num(count)}</small></button>`;
  });
  return `<section class="index-group" aria-label="${title}">
    <div class="index-heading">${heading}</div>
    <div class="index-list">${entries.join('')}</div></section>`;
}

export function updateIndex(html) {
  const lists = $('#index-lists');
  if (lists.lastHTML === html) return;
  const focused = document.activeElement;
  const scroll = dom.controls.scrollTop;
  const key = focused.hasAttribute('data-game') ? 'game' : 'tag';
  const id = lists.contains(focused) ? focused.dataset[key] : undefined;
  lists.innerHTML = html;
  lists.lastHTML = html;
  if (id !== undefined) {
    $$('button', lists)
      .find((b) => b.dataset[key] === id)
      ?.focus({ preventScroll: true });
  }
  dom.controls.scrollTop = scroll;
}
export const btn = (name, label, cmd, extra = '') =>
  `<button class="icon-btn" title="${esc(label)}" aria-label="${esc(label)}" data-cmd="${cmd}" ${extra}>${icon(name)}</button>`;
export const opts = (choices, selected) =>
  Object.entries(choices)
    .map(
      ([id, name]) =>
        `<option value="${esc(id)}" ${id === selected ? 'selected' : ''}>${esc(name)}</option>`,
    )
    .join('');
export const stampLink = (item, at = 0) =>
  item.url ? esc(item.url + (item.url.includes('?') ? '&' : '?') + 't=' + Math.floor(at)) : '';
export const stopVideo = (v) => {
  if (!v) return;
  v.pause();
  v.removeAttribute('src');
  v.load();
};
let toastTimer;
export function toast(message, error = false) {
  clearTimeout(toastTimer);
  dom.toast.classList.toggle('error', error);
  dom.toast.innerHTML = icon(error ? 'close' : 'check') + '<span>' + esc(message) + '</span>';
  dom.toast.hidden = false;
  const parent = dom.modal.open ? dom.modal : document.body;
  parent.append(dom.toast);
  toastTimer = setTimeout(() => (dom.toast.hidden = true), error ? 6500 : 2500);
}
export const fail = (err) => toast(err.message || String(err), true);
export function empty(title, details, iconName, action = '') {
  return `<div class="empty">${icon(iconName)}<h2>${esc(title)}</h2><p>${esc(details)}</p>${action}</div>`;
}

export function closePopup() {
  dom.popup.hidden = true;
  dom.popup.replaceChildren();
  $$('[aria-expanded="true"]:not(#index-toggle)').forEach((b) =>
    b.setAttribute('aria-expanded', 'false'),
  );
}
export function popup(anchor, title, entries, active, onChange) {
  const open = anchor.getAttribute('aria-expanded') === 'true';
  closePopup();
  if (open) return;
  anchor.setAttribute('aria-expanded', 'true');
  const p = dom.popup;
  p.innerHTML =
    `<div class="eyebrow">${esc(title)}</div>` +
    entries
      .map(
        ([id, name, ico, amount]) =>
          `<button class="menu-row ${id === active ? 'chosen' : ''}" data-value="${esc(id)}">${ico ? icon(ico) : ''}<span>${esc(name)}</span>${amount != null ? '<small>' + num(amount) + '</small>' : ''}${active === id ? icon('check') : ''}</button>`,
      )
      .join('');
  const b = anchor.getBoundingClientRect();
  p.hidden = false;
  p.style.left = Math.max(8, Math.min(b.left, innerWidth - p.offsetWidth - 10)) + 'px';
  p.style.top = b.bottom + 8 + 'px';
  p.style.maxHeight = Math.max(120, innerHeight - b.bottom - 24) + 'px';
  p.onclick = (e) => {
    const el = e.target.closest('[data-value]');
    if (el) {
      closePopup();
      onChange(el.dataset.value);
    }
  };
  if (anchor.matches(':focus-visible')) $('button.chosen,button', p)?.focus();
}
document.addEventListener('pointerdown', (e) => {
  if (!dom.popup.contains(e.target) && !e.target.closest('[aria-expanded]:not(#index-toggle)'))
    closePopup();
});
window.addEventListener('resize', closePopup);

let cleanup;
export function closeModal() {
  if (dom.modal.open) dom.modal.close();
  if (cleanup) cleanup();
  cleanup = null;
  document.body.append(dom.toast);
  dom.modal.replaceChildren();
  document.body.classList.remove('locked');
  if (dom.modal.className) document.dispatchEvent(new Event('viewerchange'));
  dom.modal.className = '';
}
export function showModal(kind, html, onClose) {
  closePopup();
  closeModal();
  const m = dom.modal;
  m.className = kind;
  m.innerHTML = html;
  m.setAttribute('aria-label', m.querySelector('h2')?.textContent || 'Cut inspector');
  cleanup = onClose;
  m.showModal();
  document.dispatchEvent(new Event('viewerchange'));
  document.body.classList.add('locked');
  m.onclick = (e) => {
    if (e.target.closest('[data-cmd="close"]')) closeModal();
    if (e.target === m) {
      const rect = m.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        closeModal();
    }
  };
  return m;
}
dom.modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeModal();
});
export const modalTitle = (title, meta = '') =>
  `<div class="modal-head"><div>${meta ? `<div class="eyebrow">${esc(meta)}</div>` : ''}<h2>${esc(title)}</h2></div>${btn('close', 'Close', 'close')}</div>`;
