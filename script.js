// Horde RP V5 — Manuale Vampiri
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    const sections = document.querySelectorAll('.section');
    const hamburger = document.getElementById('nav-hamburger');
    const navLinksContainer = document.getElementById('nav-links');

    function showSection(id) {
        sections.forEach(s => s.classList.remove('active'));
        navLinks.forEach(l => l.classList.remove('active'));
        const target = document.getElementById(id);
        if (target) {
            target.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        const activeLink = document.querySelector(`.nav-link[data-section="${id}"]`);
        if (activeLink) activeLink.classList.add('active');
        if (navLinksContainer) navLinksContainer.classList.remove('nav-open');
        if (hamburger) hamburger.classList.remove('is-open');
    }
    window.showSection = showSection;

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            if (section) showSection(section);
        });
    });

    if (hamburger && navLinksContainer) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('is-open');
            navLinksContainer.classList.toggle('nav-open');
        });
    }

    if (location.hash) {
        const id = location.hash.replace('#', '');
        if (document.getElementById(id)) showSection(id);
    }

    document.querySelectorAll('.storia-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const key = tab.getAttribute('data-storia');
            document.querySelectorAll('.storia-tab').forEach(t => t.classList.remove('is-active'));
            document.querySelectorAll('.storia-panel').forEach(p => p.classList.remove('is-active'));
            tab.classList.add('is-active');
            const panel = document.getElementById('storia-' + key);
            if (panel) panel.classList.add('is-active');
        });
    });

    initManuale();
});

function initManuale() {
    const coverView = document.getElementById('manuale-cover-view');
    const inside = document.getElementById('manuale-inside');
    const closeBtn = document.getElementById('manuale-close');
    const backTop = document.getElementById('manuale-back-top');
    if (!coverView || !inside) return;

    // Ordine pagine per volume
    const volumePages = {
        1: ['intro', 'sommario', 'cap1', 'cap1b', 'cap2', 'cap2b', 'cap2c', 'cap3', 'cap3b'],
        2: ['prologo', 'sommario', 'cap1', 'cap1b', 'cap1c', 'cap2', 'cap2b', 'cap3', 'cap3b', 'cap4', 'cap4b', 'cap5', 'epilogo'],
        3: [] // Work in Progress
    };

    let currentVol = 1;
    let currentPageIndex = 0;

    function setVolume(vol) {
        currentVol = vol;
        document.querySelectorAll('.manuale-vol-pane').forEach(p => {
            p.classList.toggle('is-on', p.id === 'manuale-v' + vol);
        });
        const nav1 = document.getElementById('manuale-page-nav-v1');
        const nav2 = document.getElementById('manuale-page-nav-v2');
        const nav3 = document.getElementById('manuale-page-nav-v3');
        if (nav1) nav1.hidden = vol !== 1;
        if (nav2) {
            const hasPages = (volumePages[2] || []).length > 0;
            nav2.hidden = vol !== 2 || !hasPages;
        }
        if (nav3) {
            const hasPages = (volumePages[3] || []).length > 0;
            nav3.hidden = vol !== 3 || !hasPages;
        }
        const pages = volumePages[vol] || [];
        if (pages.length) {
            showPage(pages[0], false);
        } else {
            currentPageIndex = 0;
            updatePageNav();
        }
    }

    function openManuale(vol) {
        coverView.style.display = 'none';
        inside.hidden = false;
        inside.style.display = 'block';
        setVolume(vol || 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        updateBackTop();
    }

    function closeManuale() {
        inside.hidden = true;
        inside.style.display = 'none';
        coverView.style.display = 'flex';
        if (backTop) backTop.classList.remove('is-visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Bind cover buttons for all volumes
    [1, 2, 3].forEach(vol => {
        const openBtn = document.getElementById('manuale-open-v' + vol);
        const ctaBtn = document.getElementById('manuale-cta-v' + vol);
        if (openBtn) openBtn.addEventListener('click', () => openManuale(vol));
        if (ctaBtn) ctaBtn.addEventListener('click', () => openManuale(vol));
    });
    if (closeBtn) closeBtn.addEventListener('click', closeManuale);

    function updatePageNav() {
        const pages = volumePages[currentVol] || [];
        const total = pages.length;
        const idx = currentPageIndex;
        const indicator = document.getElementById('manuale-indicator-v' + currentVol);
        const prevBtn = document.getElementById('manuale-prev-v' + currentVol);
        const nextBtn = document.getElementById('manuale-next-v' + currentVol);

        if (indicator) {
            indicator.textContent = total ? (idx + 1) + ' / ' + total : '—';
        }
        if (prevBtn) {
            prevBtn.disabled = !total || idx <= 0;
        }
        if (nextBtn) {
            nextBtn.disabled = !total || idx >= total - 1;
        }
    }

    function showPage(id, scrollToContent) {
        const pages = volumePages[currentVol] || [];
        const idx = pages.indexOf(id);
        if (idx === -1) return;
        currentPageIndex = idx;

        const activePane = document.getElementById('manuale-v' + currentVol);
        if (activePane) {
            activePane.querySelectorAll('.manuale-nav-btn').forEach(b => {
                b.classList.toggle('is-on', b.getAttribute('data-page') === id);
            });
        }

        // Hide all pages in current volume, show the target
        if (activePane) {
            activePane.querySelectorAll('.manuale-page').forEach(p => {
                p.classList.toggle('is-on', p.id === 'mp-v' + currentVol + '-' + id);
            });
        }

        updatePageNav();

        if (scrollToContent !== false) {
            requestAnimationFrame(() => {
                const pageEl = document.getElementById('mp-v' + currentVol + '-' + id);
                if (pageEl) {
                    const top = pageEl.getBoundingClientRect().top + window.scrollY - 90;
                    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
                }
            });
        }
    }

    document.querySelectorAll('.manuale-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-page');
            if (id) showPage(id);
        });
    });

    document.querySelectorAll('.manuale-toc button[data-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-goto');
            if (id) showPage(id);
        });
    });

    [1, 2, 3].forEach(vol => {
        const prev = document.getElementById('manuale-prev-v' + vol);
        const next = document.getElementById('manuale-next-v' + vol);
        if (prev) {
            prev.addEventListener('click', () => {
                if (currentVol !== vol) return;
                const pages = volumePages[vol] || [];
                if (currentPageIndex > 0) showPage(pages[currentPageIndex - 1]);
            });
        }
        if (next) {
            next.addEventListener('click', () => {
                if (currentVol !== vol) return;
                const pages = volumePages[vol] || [];
                if (currentPageIndex < pages.length - 1) showPage(pages[currentPageIndex + 1]);
            });
        }
    });

// --- PROTEZIONE INTERFACCIA ---
document.addEventListener('contextmenu', event => event.preventDefault());

document.onkeydown = function(e) {
    if (e.keyCode == 123) return false; 
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) return false; 
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'C'.charCodeAt(0)) return false; 
    if (e.ctrlKey && e.shiftKey && e.keyCode == 'J'.charCodeAt(0)) return false; 
    if (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) return false; 
};

    function updateBackTop() {
        if (!backTop) return;
        const libro = document.getElementById('libro');
        const inLibro = libro && libro.classList.contains('active') && !inside.hidden;
        const scrolled = window.scrollY > 280;
        backTop.classList.toggle('is-visible', inLibro && scrolled);
    }

    if (backTop) {
        backTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        window.addEventListener('scroll', updateBackTop, { passive: true });
    }

    document.addEventListener('keydown', (e) => {
        const sec = document.getElementById('libro');
        if (!sec || !sec.classList.contains('active')) return;
        if (inside.hidden) return;

        if (e.key === 'Escape') {
            closeManuale();
            return;
        }

        const pages = volumePages[currentVol] || [];
        if (!pages.length) return;

        if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
            e.preventDefault();
            if (currentPageIndex > 0) showPage(pages[currentPageIndex - 1]);
        } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
            e.preventDefault();
            if (currentPageIndex < pages.length - 1) showPage(pages[currentPageIndex + 1]);
        }
    });

    closeManuale();
    updatePageNav();
}
