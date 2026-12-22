// =========================================================
// Tabito Personal Pages — 新デザイン（叩き台）
// ハッシュルーティング（#/robot など）で main#view を描画する
// =========================================================

const DATA_FILES = {
    timeline: 'timeline.json',
    travel: 'travel.json',
    projects: 'projects.json',
    blogs: 'blogs.json',
    links: 'links.json',
    awards: 'awards.json',
    certifications: 'certifications.json',
    prefectures: 'prefectures.json',
};

const PROFILE = {
    name: 'たびと（Yu Nakano）',
    sub: '電気通信大学 情報理工学域 / フロントエンジニア / ロボット製作',
    text: 'こんにちは！たびとという名前で活動しています。主にサークルなどでフロントをメインにアプリ開発を行っています。また、ロボット開発では、回路の制作やプログラムの作成を行い、国内大会、国際大会に出場しています。最近はロボットアームによるManipulationをやってます。好きなアーティストはずっと真夜中でいいのにです',
    image: 'img/profile.png',
    // 行ったことのある国（国旗の絵文字）
    countries: [
        { flag: '🇧🇷', name: 'ブラジル' },
        { flag: '🇫🇷', name: 'フランス' },
        { flag: '🇰🇷', name: '韓国' },
    ],
};

// プロフィール欄に並べるSNS（ロゴは各社の公式ロゴ）
const SNS = [
    { name: 'GitHub', id: 'TabitoStudio', url: 'https://github.com/TabitoStudio', logo: 'img/logo/github.svg' },
    { name: 'X', id: '@tabito1419_New', url: 'https://x.com/tabito1419_New', logo: 'img/logo/x.svg' },
];

const TECH = [
    { label: 'プログラミング言語', items: ['Python', 'JavaScript', 'TypeScript', 'C++', 'C'] },
    { label: 'フロントエンド', items: ['HTML', 'CSS', 'React', 'React Native'] },
    { label: 'バックエンド', items: ['GCP', 'Firebase'] },
    { label: 'ハードウェア', items: ['回路設計', 'KiCad', 'マイコン', 'Arduino', 'Raspberry Pi'] },
];

// カテゴリページの定義（サイドバーの画像カード）
const CATEGORIES = {
    robot: {
        title: 'ロボット開発・ハードウェア開発',
        lead: 'RoboCup などの大会に向けて、ロボットの回路設計・製作やプログラムを担当しています。',
        gallery: ['img/hometop2.png', 'img/project/project1.png', 'img/news/n1.png', 'img/blog/b8.png', 'img/robot/home-robot.png', 'img/robot/kabi-pcb.png', 'img/robot/paper-robot.png'],
        // YouTube の動画ID（https://youtu.be/<ID> の <ID> 部分）
        videos: ['GRTE5Ziq57o', 'JrFp2T-8DOY', 'SQjv1Vi8TNU'],
        projects: 'robot',   // projects.json の category
        awards: 'robot',     // awards.json の category
    },
    app: {
        title: 'アプリ開発',
        lead: 'サークルや趣味で Web アプリ・スマホアプリ・Windows 用ソフトを開発しています。',
        // ショート動画は { id, vertical: true } で縦長表示
        videos: ['wXLeJNrqnXQ', 'gX72I75pj4M', { id: '7T5uEmk3q0k', vertical: true }],
        projects: 'app',
        awards: 'app',
    },
    travel: {
        title: '旅行記',
        lead: '鉄道を使った旅や、大会の合間の観光の記録です。',
        gallery: [
            'img/news/n2.png',
            'img/travel/nemuro.jpg',
            'img/travel/bay.jpg',
            'img/travel/night-aerial.jpg',
            'img/travel/korea.jpg',
            'img/travel/shurijo.jpg',
            'img/travel/hakodate-night.jpg',
            'img/travel/beach.jpg',
        ],
        travel: true,
        map: true,
    },
};

// 日本地図。到達・未到とコメントは prefectures.json で管理する
const JAPAN_MAP_SVG = 'img/map/japan.svg';

const state = { data: {}, homeTab: 'career' };

// ---------- ユーティリティ ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// http(s) と相対パス以外（javascript: など）は無効化する
const safeUrl = (u) => {
    const s = String(u ?? '').trim();
    if (!s || s === '#') return '';
    return /^(https?:\/\/|\.{0,2}\/|[\w-]+\/|[\w-]+\.html)/i.test(s) ? s : '';
};

const extLink = (url, label) => {
    const u = safeUrl(url);
    return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
};

async function loadData() {
    const entries = await Promise.all(
        Object.entries(DATA_FILES).map(async ([key, file]) => {
            try {
                const res = await fetch(file);
                if (!res.ok) throw new Error(res.status);
                return [key, await res.json()];
            } catch (e) {
                console.warn(`${file} の読み込みに失敗しました`, e);
                return [key, []];
            }
        })
    );
    state.data = Object.fromEntries(entries);
}

// ---------- 部品 ----------
const ICONS = {
    products: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    blog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    links: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
};

function timelineList(items) {
    if (!items.length) return '<p class="empty">データがありません</p>';
    return `<ul class="list">${items.map((t) => `
        <li>
            <span class="when">${esc(t.year)}</span>
            <div><h3>${esc(t.event)}</h3>${t.description ? `<p>${esc(t.description)}</p>` : ''}</div>
        </li>`).join('')}</ul>`;
}

function awardsList(items) {
    if (!items.length) return '<p class="empty">データがありません</p>';
    return `<ul class="list">${items.map((a) => `
        <li>
            <span class="when">${esc(a.year)}</span>
            <div>
                <h3>${esc(a.title)}</h3>
                ${a.description ? `<p>${esc(a.description)}</p>` : ''}
            </div>
        </li>`).join('')}</ul>`;
}

function certList(items) {
    return `<ul class="list">${items.map((c) => `
        <li>
            <span class="when">${esc(c.date)}</span>
            <div><h3>${esc(c.name)}</h3><p>${esc(c.issuer)}</p></div>
        </li>`).join('')}</ul>`;
}

function techList() {
    return TECH.map((t) => `
        <h3 class="sub-heading">${esc(t.label)}</h3>
        <ul class="chips">${t.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
}

function projectCards(items) {
    if (!items.length) return '<p class="empty">データがありません</p>';
    return `<div class="cards">${items.map((p) => `
        <article class="card">
            ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ''}
            <div class="card-body">
                <h3>${esc(p.title)}</h3>
                <p class="meta">${esc(p.tech)}</p>
                <p>${esc(p.description)}</p>
                <div class="card-actions">${extLink(p.demo, 'サイトを見る →')}${extLink(p.url, 'GitHub →')}</div>
            </div>
        </article>`).join('')}</div>`;
}

function blogCards(items) {
    if (!items.length) return '<p class="empty">データがありません</p>';
    return `<div class="cards">${items.map((b) => {
        const u = safeUrl(b.url);
        const tag = u ? 'a' : 'article';
        const attrs = u ? ` href="${esc(u)}" target="_blank" rel="noopener noreferrer"` : '';
        return `
        <${tag} class="card"${attrs}>
            ${b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : ''}
            <div class="card-body">
                <h3>${esc(b.title)}</h3>
                <p class="meta">${esc(b.date)}</p>
                ${b.description ? `<p>${esc(b.description)}</p>` : ''}
            </div>
        </${tag}>`;
    }).join('')}</div>`;
}

// ---------- ページ ----------
const HOME_TABS = [
    { id: 'career', label: '経歴', render: () => timelineList(state.data.timeline) },
    { id: 'certs', label: '資格', render: () => certList(state.data.certifications) },
    { id: 'awards', label: 'コンテスト・受賞歴', render: () => awardsList(state.data.awards) },
    { id: 'tech', label: '興味のある技術', render: techList },
];

function renderHome() {
    const tab = HOME_TABS.find((t) => t.id === state.homeTab) || HOME_TABS[0];
    return `
        <section class="profile">
            <img class="avatar" src="${esc(PROFILE.image)}" alt="プロフィール画像">
            <div>
                <h1 class="profile-name">${esc(PROFILE.name)}</h1>
                <p class="profile-sub">${esc(PROFILE.sub)}</p>
                <p class="profile-text">${esc(PROFILE.text)}</p>
                <p class="countries">
                    <span class="countries-label">行ったことのある国</span>
                    ${PROFILE.countries.map((c) => `<span class="flag" role="img" aria-label="${esc(c.name)}" title="${esc(c.name)}">${c.flag}</span>`).join('')}
                </p>
                <div class="profile-links">
                    <nav class="quick-links" aria-label="クイックリンク">
                        <a href="#/products"><span class="dot">${ICONS.products}</span>Products</a>
                        <a href="#/blog"><span class="dot">${ICONS.blog}</span>Blog</a>
                        <a href="#/links"><span class="dot">${ICONS.links}</span>Links</a>
                    </nav>
                    <ul class="sns" aria-label="SNS">
                        ${SNS.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(s.logo)}" alt="${esc(s.name)}" width="18" height="18">${esc(s.id)}</a></li>`).join('')}
                    </ul>
                </div>
            </div>
        </section>
        <div class="tabs" role="tablist">
            ${HOME_TABS.map((t) => `<button class="tab" role="tab" data-tab="${t.id}" aria-selected="${t.id === tab.id}">${esc(t.label)}</button>`).join('')}
        </div>
        <section class="tab-panel" role="tabpanel">${tab.render()}</section>`;
}

// 横スクロール領域。はみ出すときは左右の矢印ボタンでも移動できる
function scroller(className, label, inner) {
    return `
        <div class="scroller">
            <button class="scroll-btn prev" type="button" aria-label="${esc(label)}を左へ" disabled>‹</button>
            <div class="${className}" role="region" aria-label="${esc(label)}" tabindex="0">${inner}</div>
            <button class="scroll-btn next" type="button" aria-label="${esc(label)}を右へ" disabled>›</button>
        </div>`;
}

function videoEmbeds(videos = []) {
    return videos
        .map((v) => (typeof v === 'string' ? { id: v } : v))
        .filter((v) => /^[\w-]{11}$/.test(v.id))
        .map(({ id, vertical }, i) => `
            <iframe class="${vertical ? 'is-vertical' : ''}" src="https://www.youtube-nocookie.com/embed/${id}" title="動画 ${i + 1}" loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`)
        .join('');
}

// 日本地図（SVG）を読み込んでページに埋め込み、都道府県ごとに色分けする
async function renderJapanMap() {
    const box = document.getElementById('japan-map');
    if (!box) return;
    try {
        if (!state.mapSvg) {
            const res = await fetch(JAPAN_MAP_SVG);
            if (!res.ok) throw new Error(res.status);
            state.mapSvg = (await res.text()).replace(/<\?xml[^>]*>/, '');
        }
        if (!document.body.contains(box)) return; // 読み込み中に別ページへ移動した
        box.innerHTML = state.mapSvg;
        // 標準のツールチップは使わない（自前のツールチップを出す）
        box.querySelectorAll('title').forEach((t) => t.remove());
        const prefs = new Map((state.data.prefectures || []).map((p) => [p.code, p]));
        box.querySelectorAll('.prefecture[data-code]').forEach((g) => {
            const p = prefs.get(Number(g.dataset.code));
            g.classList.add(p?.visited ? 'is-visited' : 'is-unvisited');
        });
        initMapTooltip(box, prefs);
    } catch (e) {
        console.warn('日本地図の読み込みに失敗しました', e);
        box.textContent = '地図を読み込めませんでした';
    }
}

// 県の上にマウスを置く（スマホではタップする）と、県名・到達/未到・コメントを表示
function initMapTooltip(box, prefs) {
    const wrap = box.closest('.map-wrap');
    const tip = wrap.querySelector('.map-tip');

    const show = (e) => {
        const g = e.target.closest('.prefecture[data-code]');
        if (!g) { tip.hidden = true; return; }
        const p = prefs.get(Number(g.dataset.code));
        if (!p) { tip.hidden = true; return; }
        tip.querySelector('.tip-name').textContent = p.name;
        const status = tip.querySelector('.tip-status');
        status.textContent = p.visited ? '到達' : '未到';
        status.classList.toggle('is-unvisited', !p.visited);
        tip.querySelector('.tip-comment').textContent = p.comment || '';
        tip.hidden = false;

        // マウス位置の少し上に出し、枠からはみ出さないようにする
        const r = wrap.getBoundingClientRect();
        const x = Math.min(Math.max(e.clientX - r.left - tip.offsetWidth / 2, 0), r.width - tip.offsetWidth);
        const y = e.clientY - r.top - tip.offsetHeight - 14;
        tip.style.left = `${x}px`;
        tip.style.top = `${y < 0 ? e.clientY - r.top + 18 : y}px`;
    };

    box.addEventListener('pointermove', show);
    box.addEventListener('pointerdown', show);
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') tip.hidden = true; });
}

// 矢印ボタンの有効・無効（端まで来たら無効）
function updateScrollers() {
    document.querySelectorAll('.scroller').forEach((sc) => {
        const track = sc.querySelector('.gallery, .videos');
        const max = track.scrollWidth - track.clientWidth;
        sc.querySelector('.prev').disabled = track.scrollLeft <= 8;
        sc.querySelector('.next').disabled = track.scrollLeft >= max - 8;
    });
}

function renderCategory(key) {
    const c = CATEGORIES[key];
    const { projects = [], awards = [], travel = [] } = state.data;
    const photos = c.gallery || [];
    const gallery = photos.map((src, i) => `<img src="${esc(src)}" alt="" loading="lazy" class="${i === 0 ? 'is-selected' : ''}">`).join('');
    const placeholders = Array.from({ length: Math.max(0, 5 - photos.length) }, () => '<div class="ph">写真を追加</div>').join('');

    let body = '';
    if (c.map) {
        const visited = (state.data.prefectures || []).filter((p) => p.visited).length;
        body += `
            <h2 class="section-title">行ったことのある都道府県 <span class="count">${visited} / 47</span></h2>
            <div class="map-wrap">
                <div class="japan-map" id="japan-map" role="img" aria-label="日本地図：到達 ${visited} / 47">読み込み中…</div>
                <div class="map-tip" hidden>
                    <p class="tip-head"><span class="tip-name"></span><span class="tip-status"></span></p>
                    <p class="tip-comment"></p>
                </div>
                <ul class="map-legend">
                    <li><span class="swatch visited"></span>到達</li>
                    <li><span class="swatch unvisited"></span>未到</li>
                </ul>
                <p class="map-credit">地図：<a href="https://github.com/geolonia/japanese-prefectures" target="_blank" rel="noopener noreferrer">Geolonia japanese-prefectures</a>（Wikipedia「日本地図.svg」を元に作成、GFDL）</p>
            </div>`;
    }
    if (c.travel) {
        body += `<h2 class="section-title">旅の記録</h2><div class="section">${timelineList([...travel].reverse())}</div>`;
    }
    if (c.awards) {
        body += `<h2 class="section-title">大会・受賞</h2><div class="section">${awardsList(awards.filter((a) => a.category === c.awards))}</div>`;
    }
    if (c.projects) {
        body += `<h2 class="section-title">プロジェクト</h2>${projectCards(projects.filter((p) => p.category === c.projects))}`;
    }

    return `
        <h1 class="page-title">${esc(c.title)}</h1>
        <p class="page-lead">${esc(c.lead)}</p>
        ${photos.length ? scroller('gallery', '写真', gallery + placeholders) : ''}
        ${c.videos?.length ? scroller('videos', '動画', videoEmbeds(c.videos)) : ''}
        ${body}`;
}

function renderProducts() {
    return `<h1 class="page-title">Products</h1>
        <p class="page-lead">これまでに作ったアプリ・ロボット・ツールの一部記録</p>
        ${projectCards(state.data.projects)}`;
}

function renderBlog() {
    return `<h1 class="page-title">Blog</h1>
        <p class="page-lead">開発や大会の記録</p>
        ${blogCards(state.data.blogs)}`;
}

function renderLinks() {
    const list = (items) => `<ul class="list">${items.map((l) => `
        <li><span class="when">${esc(l.name)}</span>
            <div><h3>${extLink(l.url, l.url)}</h3>${l.description ? `<p>${esc(l.description)}</p>` : ''}</div>
        </li>`).join('')}</ul>`;
    return `<h1 class="page-title">Links</h1>
        <p class="page-lead">ぜひお気軽に～！交流しましょう！</p>
        <h2 class="section-title">相互リンク</h2><div class="section">${list(state.data.links)}</div>`;
}

const ROUTES = {
    '': renderHome,
    robot: () => renderCategory('robot'),
    app: () => renderCategory('app'),
    travel: () => renderCategory('travel'),
    products: renderProducts,
    blog: renderBlog,
    links: renderLinks,
};

// ---------- サイドバーのアクティブ表示 ----------
function updateSidebar(route) {
    const sidebar = document.getElementById('sidebar');
    sidebar.querySelectorAll('[data-route]').forEach((el) => {
        const active = el.dataset.route === route;
        el.classList.toggle('is-active', active);
        if (active) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
    });

    const card = sidebar.querySelector(`.side-card[data-route="${route}"]`);
    if (card) {
        // 選択中カードの周りだけ白抜きにする（上のカードは黒地のまま）
        const nav = sidebar.querySelector('.sidebar-nav');
        const top = card.offsetTop - nav.scrollTop;
        sidebar.style.setProperty('--cut-top', `${Math.max(0, top - 4)}px`);
        sidebar.style.setProperty('--cut', `${top + card.offsetHeight + 4}px`);
    }
    sidebar.classList.toggle('has-active', Boolean(card));
}

// ---------- パンくずリスト ----------
const ROUTE_LABELS = {
    robot: CATEGORIES.robot.title,
    app: CATEGORIES.app.title,
    travel: CATEGORIES.travel.title,
    products: 'Products',
    blog: 'Blog',
    links: 'Links',
};

function updateBreadcrumb(route) {
    const list = document.getElementById('breadcrumb-list');
    list.innerHTML = route === ''
        ? '<li><span aria-current="page">ホーム</span></li>'
        : `<li><a href="#/">ホーム</a></li>
           <li><span aria-current="page">${esc(ROUTE_LABELS[route])}</span></li>`;
}

// ---------- ルーター ----------
function currentRoute() {
    const r = location.hash.replace(/^#\/?/, '');
    return r in ROUTES ? r : '';
}

function render() {
    const route = currentRoute();
    const view = document.getElementById('view');
    view.innerHTML = ROUTES[route]();
    updateBreadcrumb(route);
    updateSidebar(route);
    updateScrollers();
    renderJapanMap();
}

function onNavigate() {
    render();
    window.scrollTo({ top: 0 });
    document.getElementById('view').focus({ preventScroll: true });
}

// タブ・ギャラリーのクリック（イベント委譲）
document.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab[data-tab]');
    if (tab) {
        state.homeTab = tab.dataset.tab;
        render();
        document.querySelector(`.tab[data-tab="${tab.dataset.tab}"]`)?.focus();
        return;
    }
    const btn = e.target.closest('.scroll-btn');
    if (btn) {
        const track = btn.parentElement.querySelector('.gallery, .videos');
        const dir = btn.classList.contains('next') ? 1 : -1;
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: 'smooth' });
        return;
    }
    const img = e.target.closest('.gallery img');
    if (img) {
        img.parentElement.querySelectorAll('img').forEach((i) => i.classList.toggle('is-selected', i === img));
    }
});

// ---------- 名刺読み込みバー（?c=RRGGBB&id=xxx） ----------
function initBusinessCardBar() {
    const params = new URLSearchParams(location.search);
    const color = params.get('c');
    const id = params.get('id');
    if (color && id && /^[0-9A-Fa-f]{6}$/.test(color)) {
        const bar = document.getElementById('businesscard-bar');
        bar.hidden = false;
        bar.style.backgroundColor = `#${color}`;
        document.getElementById('businesscard-id').textContent = id;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    initBusinessCardBar();
    await loadData();
    render();
    window.addEventListener('hashchange', onNavigate);
    window.addEventListener('resize', () => { updateSidebar(currentRoute()); updateScrollers(); });
    // scroll はバブリングしないのでキャプチャで拾う
    document.addEventListener('scroll', (e) => {
        if (e.target.closest?.('.scroller')) updateScrollers();
    }, true);
    // 画像の読み込みで幅が変わるので、読み込み後にも更新
    document.addEventListener('load', (e) => {
        if (e.target.closest?.('.scroller')) updateScrollers();
    }, true);
    document.querySelector('.sidebar-nav').addEventListener('scroll', () => updateSidebar(currentRoute()));
});
