document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. AMBIENT BACKGROUND PARTICLE CANVAS (HERO)
    // ==========================================
    const canvas = document.getElementById('canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const particles = [];
        const particleCount = 45;
        const colors = [
            'rgba(255, 42, 85, 0.7)',   // Molten Crimson
            'rgba(255, 158, 0, 0.6)',   // Solar Amber
            'rgba(255, 255, 255, 0.3)'  // Subtle White
        ];

        class Particle {
            constructor() {
                this.reset(true);
            }
            reset(initial = false) {
                this.x = Math.random() * width;
                this.y = initial ? Math.random() * height : height + 10;
                this.size = Math.random() * 2.2 + 0.8;
                this.speedY = -(Math.random() * 0.6 + 0.25);
                this.speedX = (Math.random() - 0.5) * 0.4;
                this.color = colors[Math.floor(Math.random() * colors.length)];
                this.alpha = Math.random() * 0.7 + 0.3;
                this.fadeSpeed = Math.random() * 0.003 + 0.0015;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.alpha -= this.fadeSpeed;
                if (this.y < -10 || this.alpha <= 0) {
                    this.reset(false);
                }
            }
            draw() {
                ctx.save();
                ctx.globalAlpha = Math.max(0, this.alpha);
                ctx.fillStyle = this.color;
                ctx.shadowBlur = 12;
                ctx.shadowColor = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function renderCanvas() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }
            requestAnimationFrame(renderCanvas);
        }
        renderCanvas();

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    // ==========================================
    // 2. SMOOTH PANDA CURSOR TRACKING
    // ==========================================
    const pandaCursor = document.getElementById('panda-cursor') || document.querySelector('.panda-cursor');
    if (pandaCursor) {
        let mouseX = -100, mouseY = -100;
        let cursorX = -100, cursorY = -100;
        let isHovered = false;
        let hasMoved = false;

        pandaCursor.style.opacity = '0';

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!hasMoved) {
                cursorX = mouseX;
                cursorY = mouseY;
                pandaCursor.style.opacity = '1';
                hasMoved = true;
            }
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            pandaCursor.style.opacity = '0';
        });

        function animateCursor() {
            if (hasMoved) {
                const dx = mouseX - cursorX;
                const dy = mouseY - cursorY;
                cursorX += dx * 0.18; // Lerp 0.18
                cursorY += dy * 0.18;

                const tilt = Math.max(-15, Math.min(15, dx * 0.4)); // Tilt max ±15deg
                const scale = isHovered ? 1.35 : 1.0;

                pandaCursor.style.transform = `translate3d(${cursorX - 16}px, ${cursorY - 16}px, 0) rotate(${tilt}deg) scale(${scale})`;
            }
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Cursor scaling on interactives
        const updateInteractives = () => {
            const interactives = document.querySelectorAll('a, button, input, textarea, video, .accordion-header');
            interactives.forEach(el => {
                el.addEventListener('mouseenter', () => { isHovered = true; });
                el.addEventListener('mouseleave', () => { isHovered = false; });
            });
        };
        updateInteractives();
    }

    // ==========================================
    // 3. PRESERVED LOGIC: SCROLL SHRINK HERO
    // ==========================================
    const heroHeadline = document.querySelector('.hero-content h1');
    if (heroHeadline) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            const scale = Math.max(0.72, 1 - scrolled / 1400);
            const opacity = Math.max(0, 1 - scrolled / 650);
            heroHeadline.style.transform = `scale(${scale})`;
            heroHeadline.style.opacity = opacity;
        }, { passive: true });
    }

    // ==========================================
    // 4. PRESERVED LOGIC: 3D CARD TILT
    // ==========================================
    const cards = document.querySelectorAll('.card-3d-wrapper');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / (rect.height / 6);
            const rotateY = (centerX - x) / (rect.width / 6);
            card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1200px) rotateX(0deg) rotateY(0deg)`;
        });
    });

    // ==========================================
    // 5. PRESERVED LOGIC: ACCORDION TOGGLE
    // ==========================================
    const accordions = document.querySelectorAll('.accordion');
    accordions.forEach(acc => {
        const header = acc.querySelector('.accordion-header');
        if (header) {
            header.addEventListener('click', () => {
                const isOpen = acc.classList.contains('open');
                accordions.forEach(a => a.classList.remove('open'));
                if (!isOpen) acc.classList.add('open');
            });
        }
    });

    // ==========================================
    // 6. PRESERVED LOGIC: CATEGORY FILTERING
    // ==========================================
    const filterChips = document.querySelectorAll('.filter-chip, .filter-btn');
    const items = document.querySelectorAll('.accordion, .case-study-feature');
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const filter = chip.getAttribute('data-filter');
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            items.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filter === 'all' || category === filter || !category) {
                    item.style.display = 'block';
                    setTimeout(() => { item.style.opacity = '1'; }, 10);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => { item.style.display = 'none'; }, 250);
                }
            });
        });
    });

    // ==========================================
    // 7. PRESERVED LOGIC: CONTACT FORM
    // ==========================================
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const details = document.getElementById('details').value;
            const subject = encodeURIComponent(`Project Inquiry: ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${details}`);
            window.location.href = `mailto:sparshprahladka@gmail.com?subject=${subject}&body=${body}`;
        });
    }

    // ==========================================
    // 8. PRESERVED LOGIC: LIGHTBOX
    // ==========================================
    document.addEventListener('click', (e) => {
        const cardImg = e.target.closest('.card-img-container')?.querySelector('img');
        const lightbox = document.getElementById('image-lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        if (cardImg && lightbox && lightboxImg) {
            lightboxImg.src = cardImg.src;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else if (e.target.closest('.lightbox-close') || e.target.id === 'image-lightbox') {
            lightbox?.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const lightbox = document.getElementById('image-lightbox');
            if (lightbox?.classList.contains('active')) {
                lightbox.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
});