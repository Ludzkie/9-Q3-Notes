(function () {
    const STORAGE_KEY = 'ludzkie_q3_theme';
    const DEFAULT_THEME = 'cyber';
    const ALLOWED_THEMES = [
        'cyber', 'sunset', 'emerald', 'royal', 'solar',
        'berry', 'ocean', 'crimson', 'lime', 'lavender',
        'coral', 'ice', 'magma', 'mint', 'grape',
        'amber', 'teal', 'sakura', 'cobalt', 'aurora'
    ];

    function getSavedTheme() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return ALLOWED_THEMES.includes(saved) ? saved : DEFAULT_THEME;
        } catch (e) {
            return DEFAULT_THEME;
        }
    }

    function syncSwatches(activeTheme) {
        document.querySelectorAll('.swatch-option').forEach((btn) => {
            const isSelected = btn.getAttribute('data-theme') === activeTheme;
            btn.classList.toggle('active', isSelected);
            btn.setAttribute('aria-pressed', String(isSelected));
        });
    }

    function applyTheme(themeName) {
        const validTheme = ALLOWED_THEMES.includes(themeName) ? themeName : DEFAULT_THEME;
        document.documentElement.setAttribute('data-theme', validTheme);

        try {
            localStorage.setItem(STORAGE_KEY, validTheme);
        } catch (e) {
            // Ignore storage errors
        }

        syncSwatches(validTheme);
    }

    function mount3DStageAndFX() {
        if (!document.querySelector('.crh-stage-3d')) {
            const stage = document.createElement('div');
            stage.className = 'crh-stage-3d';
            stage.setAttribute('aria-hidden', 'true');
            stage.innerHTML = `
                <div class="crh-orb crh-orb-1"></div>
                <div class="crh-orb crh-orb-2"></div>
                <div class="crh-orb crh-orb-3"></div>
                <div class="crh-poly crh-poly-1"></div>
                <div class="crh-poly crh-poly-2"></div>
                <div class="crh-grid-floor"></div>
            `;
            document.body.prepend(stage);
        }

        // Scroll Progress Bar
        const progressBar = document.createElement('div');
        progressBar.className = 'crh-scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);

        // Floating Back to Top button
        const backTop = document.createElement('button');
        backTop.type = 'button';
        backTop.className = 'crh-back-top';
        backTop.title = 'Back to top';
        backTop.setAttribute('aria-label', 'Back to top');
        backTop.innerHTML = '&uarr;';
        backTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(backTop);

        const updateScrollUI = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
            progressBar.style.width = `${pct}%`;
            backTop.classList.toggle('visible', scrollTop > 320);
        };

        window.addEventListener('scroll', updateScrollUI, { passive: true });
        updateScrollUI();

        // Interactive 3D Tilt & Specular Sheen for Subject Cards & Swatches
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) {
            document.querySelectorAll('.subject-card').forEach((card) => {
                card.addEventListener('pointermove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const normX = (x / rect.width) - 0.5;
                    const normY = (y / rect.height) - 0.5;
                    const rotateY = (normX * 14).toFixed(2);
                    const rotateX = (-normY * 14).toFixed(2);

                    card.style.setProperty('--rx', `${rotateX}deg`);
                    card.style.setProperty('--ry', `${rotateY}deg`);
                    card.style.setProperty('--mx', `${x.toFixed(0)}px`);
                    card.style.setProperty('--my', `${y.toFixed(0)}px`);
                });

                card.addEventListener('pointerleave', () => {
                    card.style.setProperty('--rx', '0deg');
                    card.style.setProperty('--ry', '0deg');
                });
            });
        }

        // Wrap wide tables cleanly for mobile horizontal scrolling
        document.querySelectorAll('.container table').forEach((table) => {
            if (!table.parentElement.classList.contains('crh-table-wrap')) {
                const wrap = document.createElement('div');
                wrap.className = 'crh-table-wrap';
                table.parentNode.insertBefore(wrap, table);
                wrap.appendChild(table);
            }
        });
    }

    applyTheme(getSavedTheme());

    document.addEventListener('DOMContentLoaded', () => {
        const current = getSavedTheme();
        applyTheme(current);
        mount3DStageAndFX();

        document.querySelectorAll('.swatch-option').forEach((btn) => {
            btn.addEventListener('click', () => {
                const chosen = btn.getAttribute('data-theme');
                applyTheme(chosen);
            });
        });
    });
})();
