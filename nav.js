(function () {
    const PAGES = [
        { href: 'index.html',      label: 'Home',       icon: '🏠', id: 'home'       },
        { href: 'planner.html',    label: 'Planner',    icon: '🗺', id: 'planner'    },
        { href: 'dashboard.html',  label: 'Dashboard',  icon: '📊', id: 'dashboard'  },
        { href: 'membership.html', label: 'Membership', icon: '⭐', id: 'membership' },
    ];

    // Detect current page from pathname.
    // npx serve strips .html extensions, so '/membership' must match 'membership.html'.
    const rawFile = window.location.pathname.split('/').pop() || '';
    const file = rawFile.includes('.') ? rawFile : rawFile ? rawFile + '.html' : 'index.html';
    const activePage = PAGES.find(p => p.href === file) || PAGES[0];

    const items = PAGES.map(p => `
        <li class="snav__item">
            <a href="${p.href}"
               class="snav__link${p.id === activePage.id ? ' snav__link--active' : ''}"
               ${p.id === activePage.id ? 'aria-current="page"' : ''}>
                <span class="snav__icon" aria-hidden="true">${p.icon}</span>
                <span class="snav__label">${p.label}</span>
            </a>
        </li>`).join('');

    const html = `
        <nav class="snav" id="snav" role="navigation" aria-label="Main navigation">
            <a href="index.html" class="snav__brand" aria-label="Road Trip Planner home">
                <span class="snav__brand-logo" aria-hidden="true">◈</span>
                <span class="snav__brand-name">RoadTrip</span>
            </a>
            <ul class="snav__list" role="list">${items}</ul>
            <div class="snav__foot">
                <span class="snav__badge">Beta v1.0</span>
            </div>
        </nav>
        <div class="snav-overlay" id="snavOverlay" role="presentation"></div>
        <button class="snav-toggle" id="snavToggle"
                aria-label="Toggle navigation" aria-expanded="false" aria-controls="snav">
            <span></span><span></span><span></span>
        </button>`;

    document.body.insertAdjacentHTML('afterbegin', html);
    document.body.classList.add('has-sidenav');

    const snav    = document.getElementById('snav');
    const overlay = document.getElementById('snavOverlay');
    const toggle  = document.getElementById('snavToggle');

    function openNav() {
        snav.classList.add('snav--open');
        overlay.classList.add('snav-overlay--on');
        toggle.classList.add('snav-toggle--open');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeNav() {
        snav.classList.remove('snav--open');
        overlay.classList.remove('snav-overlay--on');
        toggle.classList.remove('snav-toggle--open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    toggle.addEventListener('click', () =>
        snav.classList.contains('snav--open') ? closeNav() : openNav());
    overlay.addEventListener('click', closeNav);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
}());
