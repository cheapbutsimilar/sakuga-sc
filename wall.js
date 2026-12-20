import {
  $,
  $$,
  btn,
  closeModal,
  closePopup,
  dom,
  empty,
  esc,
  icon,
  indexGroup,
  nextFilter,
  num,
  param,
  popup,
  searchField,
  showModal,
  stopVideo,
  time,
  toast,
  updateIndex,
} from './browse.js';
import { Previews } from './previews.js';

const previews = new Previews();
const orders = { recent: '최신순', length: '긴 컷순', game: '게임순', source: '원본순' };
const args = new URLSearchParams(location.search);
let order = Object.hasOwn(orders, args.get('order')) ? args.get('order') : 'recent';
let games, techniques, cuts, matches;
const byId = new Map();
const filters = { game: [], tag: [] };
const covers = {};
const search = searchField(
  'cut-search',
  '컷 검색',
  '게임, 기법, 영상 제목 검색',
  args.get('q') || '',
);
const slider = $('#columns');
const hash = (cut) => '#cut=' + cut.id;
const duration = (cut) => cut.end - cut.start;
const format = (value) => time(value, 2).replace(/\.00$/, '');
const clipRange = (cut) => format(cut.start) + ' – ' + format(cut.end);
const pageSize = 120;

function mediaRoot(baseUrl) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) throw Error('media-config.json');
  const root = new URL(baseUrl.trim(), document.baseURI);
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(root.hostname);
  if (
    root.search ||
    root.hash ||
    root.username ||
    root.password ||
    !(
      root.protocol === 'https:' ||
      (root.protocol === 'http:' && (local || root.origin === location.origin))
    )
  ) {
    throw Error('media-config.json');
  }
  if (!root.pathname.endsWith('/')) root.pathname += '/';
  return root;
}

function reflectUrl(fragment = '') {
  const query = param({
    ...filters,
    q: search.value.trim(),
    order: order === 'recent' ? '' : order,
  });
  history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + fragment);
}

async function share() {
  const url = location.href;
  try {
    await navigator.clipboard.writeText(url);
    toast('링크를 복사했습니다.');
  } catch {
    window.prompt('링크를 복사하세요.', url);
  }
}

function source(cut) {
  const title = esc(cut.provider + ' 원본 · ' + cut.channel + ' · ' + cut.title);
  return `<a class="credit" target="_blank" rel="noopener noreferrer" href="${esc(cut.source)}"
    title="${title}" aria-label="${title} · ${clipRange(cut)}">
    ${icon(cut.provider.toLowerCase())}<span>${esc(cut.channel)}</span>
    <time datetime="PT${cut.start}S">${clipRange(cut)}</time></a>`;
}

function makeTile(cut) {
  const item = document.createElement('article');
  item.className = 'tile';
  item.dataset.id = cut.id;
  item.innerHTML = `<a class="still" href="${hash(cut)}"
       aria-label="${esc(games[cut.game])} · ${esc(cut.title)} · ${format(cut.start)} 확대">
      <span class="frame">
        <img alt="" draggable="false" loading="lazy" src="${esc(cut.poster)}" />
        <video class="preview" autoplay muted loop playsinline preload="none"
          aria-hidden="true" disablepictureinpicture data-src="${esc(cut.loop)}"></video>
      </span>
    </a>${source(cut)}`;
  previews.observe($('video', item));
  return item;
}

const loader = new IntersectionObserver(
  ([entry]) => {
    if (entry?.isIntersecting && entry.target.isConnected) more();
  },
  { rootMargin: '320px 0px' },
);

function more(reset = false) {
  const grid = $('.contact');
  if (!grid) return;
  loader.disconnect();
  $('.load', dom.content)?.remove();
  const limit = (reset ? 0 : grid.childElementCount) + pageSize;
  const page = matches.slice(0, limit);
  const mounted = new Map([...grid.children].map((tile) => [tile.dataset.id, tile]));
  const keep = new Set(page.map((cut) => cut.id));
  for (const [id, tile] of mounted) if (!keep.has(id)) previews.remove(tile);
  page.forEach((cut, i) => {
    const tile = mounted.get(cut.id) || makeTile(cut);
    const at = grid.children[i] || null;
    if (tile === at) return;
    if (tile.isConnected && grid.moveBefore) grid.moveBefore(tile, at);
    else grid.insertBefore(tile, at);
  });
  if (page.length < matches.length) {
    dom.content.insertAdjacentHTML(
      'beforeend',
      `<div class="load"><button class="secondary" data-cmd="more">더 보기 · ${num(page.length)} / ${num(matches.length)}</button></div>`,
    );
    loader.observe($('.load', dom.content));
  }
}

function paint() {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const gameCounts = {},
    tags = {};
  matches = cuts.filter((c) => {
    if (!words.every((w) => c.search.includes(w))) return false;
    const game = !filters.game.length || filters.game.includes(c.game);
    const tag = !filters.tag.length || c.tags.some((t) => filters.tag.includes(t));
    if (tag) gameCounts[c.game] = (gameCounts[c.game] || 0) + 1;
    if (game) for (const t of c.tags) tags[t] = (tags[t] || 0) + 1;
    return game && tag;
  });
  if (order === 'length') matches.sort((a, b) => duration(b) - duration(a));
  if (order === 'game') matches.sort((a, b) => games[a.game].localeCompare(games[b.game], 'ko'));
  if (order === 'source')
    matches.sort((a, b) => a.title.localeCompare(b.title, 'ko') || a.start - b.start);
  updateIndex(
    indexGroup('game', '게임', games, gameCounts, filters.game, covers) +
      indexGroup('tag', '기법 · 카메라', techniques, tags, filters.tag),
  );
  $('#total').textContent = num(matches.length);
  const names = [
    ...filters.game.map((g) => games[g]),
    ...filters.tag.map((t) => techniques[t]),
    search.value.trim(),
  ].filter(Boolean);
  $('.selection').textContent = names.join(' / ');
  $('#reset-filters').disabled = !names.length;
  $('[data-cmd=clear]', dom.tools).hidden = !names.length;
  $('#order').innerHTML = icon('sort') + orders[order] + icon('down');
  if (!matches.length) {
    loader.disconnect();
    $$('.tile').forEach((tile) => previews.remove(tile));
    dom.content.innerHTML = names.length
      ? empty(
          '조건에 맞는 컷이 없습니다.',
          '다른 게임이나 기법을 선택해 보세요.',
          'search',
          '<button class="primary" data-cmd="clear">필터 초기화</button>',
        )
      : empty('Cuts Wall', '공개된 컷이 없습니다.', 'film');
    return;
  }
  if (!$('.contact')) dom.content.innerHTML = '<div class="contact"></div>';
  more(true);
}

function update() {
  reflectUrl();
  paint();
  window.scrollTo(0, 0);
}

function openCut() {
  const id = new URLSearchParams(location.hash.slice(1)).get('cut');
  const cut = byId.get(id);
  if (!cut) {
    closeModal();
    if (id) toast('공개 목록에 없는 컷입니다.', true);
    return;
  }
  if (id !== cut.id) history.replaceState(null, '', hash(cut));
  const list = matches.includes(cut) ? matches : cuts;
  const index = list.indexOf(cut);
  const viewer = `<div class="viewer-head"><h2>${esc(cut.title)}</h2>
      ${btn('left', '이전 컷', 'prev', index ? '' : 'disabled')}
      ${btn('right', '다음 컷', 'next', index + 1 < list.length ? '' : 'disabled')}
      ${btn('close', '닫기', 'close')}</div>
    <video id="player" autoplay muted loop playsinline controls src="${esc(cut.loop)}"
      poster="${esc(cut.poster)}" aria-label="${esc(cut.title)}"></video>
    <div class="viewer-foot">${source(cut)}
      <button data-cmd="share" aria-label="컷 링크 복사">${icon('link')}<span>컷 링크 복사</span></button>
    </div>`;
  const modal = showModal('viewer', viewer, () => {
    stopVideo($('#player'));
    if (location.hash === hash(cut)) reflectUrl();
  });
  const next = (item) => {
    if (!item) return;
    history.replaceState(null, '', hash(item));
    openCut();
  };
  $('[data-cmd=next]', modal).onclick = () => next(list[index + 1]);
  $('[data-cmd=prev]', modal).onclick = () => next(list[index - 1]);
  $('[data-cmd=share]', modal).onclick = share;
  modal.onkeydown = (e) => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') next(list[index - 1]);
    if (e.key === 'ArrowRight') next(list[index + 1]);
  };
}

async function load(name) {
  const response = await fetch(name, { cache: 'no-cache' });
  if (!response.ok) throw Error(name);
  return response.json();
}

async function start() {
  $$('[data-icon]').forEach((node) => (node.outerHTML = icon(node.dataset.icon)));
  const [config, catalog] = await Promise.all([load('./media-config.json'), load('./cuts.json')]);
  const root = mediaRoot(config.baseUrl);
  ({ games, techniques, cuts } = catalog);
  for (const cut of cuts) {
    if (/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}&t=\d+s$/.test(cut.source)) {
      cut.provider = 'YouTube';
    } else if (/^https:\/\/www\.bilibili\.com\/video\/BV[A-Za-z0-9]{10}\?(?:p=[1-9]\d{0,4}&)?t=\d+$/.test(cut.source)) {
      cut.provider = 'Bilibili';
    } else {
      throw Error('cuts.json');
    }
    if (
      !/^loops\/[a-f0-9]{24}\.mp4$/.test(cut.loop) ||
      !/^posters\/[a-f0-9]{24}\.jpg$/.test(cut.poster) ||
      !/^[a-f0-9]{16}$/.test(cut.id) ||
      byId.has(cut.id)
    )
      throw Error('cuts.json');
    byId.set(cut.id, cut);
    cut.loop = new URL(cut.loop, root).href;
    cut.poster = new URL(cut.poster, root).href;
    cut.search = [
      games[cut.game],
      cut.provider,
      cut.title,
      cut.channel,
      ...cut.tags,
      ...cut.tags.map((t) => techniques[t]),
    ]
      .join(' ')
      .toLowerCase();
    covers[cut.game] ||= cut.poster;
  }
  for (const [oldId, currentId] of Object.entries(catalog.aliases || {})) {
    const current = byId.get(currentId);
    if (!/^[a-f0-9]{16}$/.test(oldId) || byId.has(oldId) || !current || current.id !== currentId)
      throw Error('cuts.json');
    byId.set(oldId, current);
  }
  const requested = args.getAll('game');
  filters.game = requested.filter((id) => Object.hasOwn(games, id)).slice(0, 1);
  filters.tag = [...new Set(args.getAll('tag').filter((id) => Object.hasOwn(techniques, id)))];
  if (requested.length !== filters.game.length) reflectUrl(location.hash);
  const density = () => {
    dom.content.style.setProperty('--cols', slider.value);
    slider.setAttribute('aria-valuetext', slider.value + '열');
  };
  slider.value = matchMedia('(min-width: 1660px)').matches ? 5 : 4;
  density();
  slider.oninput = density;
  $('#index-toggle').onclick = (e) => {
    const hidden = (dom.controls.hidden = !dom.controls.hidden);
    e.currentTarget.setAttribute('aria-expanded', !hidden);
    e.currentTarget.title = e.currentTarget.ariaLabel = hidden
      ? '필터 색인 펼치기'
      : '필터 색인 접기';
  };
  dom.controls.onclick = (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    for (const key of ['game', 'tag']) {
      const value = button.dataset[key];
      if (value === undefined) continue;
      filters[key] = nextFilter(key, filters[key], value);
      update();
    }
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('#reset-filters,[data-cmd="clear"]')) {
      filters.game = [];
      filters.tag = [];
      search.value = '';
      update();
    }
    if (e.target.closest('[data-cmd="more"]')) more();
  });
  $('#order').onclick = (e) =>
    popup(e.currentTarget, '정렬', Object.entries(orders), order, (value) => {
      order = value;
      update();
    });
  $('#playback').onclick = (e) => {
    const button = e.currentTarget;
    previews.setPaused(!previews.paused);
    button.ariaLabel = button.title = previews.paused ? '전체 재생' : '전체 일시정지';
    button.innerHTML = previews.paused
      ? icon('play') + '<span>재생</span>'
      : icon('pause') + '<span>일시정지</span>';
  };
  $('#share').onclick = share;
  search.oninput = update;
  window.addEventListener('keydown', (e) => {
    if (dom.modal.open) return;
    if (e.key === 'Escape') closePopup();
    if ((e.key === '/' && e.target !== search) || ((e.ctrlKey || e.metaKey) && e.key === 'k')) {
      e.preventDefault();
      search.focus();
    }
  });
  window.addEventListener('hashchange', openCut);
  paint();
  openCut();
}

start().catch(() => {
  dom.content.innerHTML = empty(
    '목록을 불러올 수 없습니다.',
    '잠시 후 다시 시도해 주세요.',
    'film',
    '<a href="./" class="primary">다시 열기</a>',
  );
});
