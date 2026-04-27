(() => {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMobile');
    if (toggle && menu) {
        toggle.addEventListener('click', () => menu.classList.toggle('is-open'));
        menu.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => menu.classList.remove('is-open'));
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
            const id = link.getAttribute('href');
            if (!id || id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
})();
