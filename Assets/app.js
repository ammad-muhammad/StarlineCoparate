const mobileToggle = document.querySelector('.mobile-toggle');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-item');

// Mobile menu toggle
mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Mobile dropdown functionality
navItems.forEach(item => {
    const link = item.querySelector('.nav-link');
    const dropdown = item.querySelector('.dropdown');

    if (dropdown) {
        link.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                e.preventDefault();
                item.classList.toggle('mobile-open');

                // Close other dropdowns
                navItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('mobile-open');
                    }
                });
            }
        });
    }
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.navbar')) {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navItems.forEach(item => {
            item.classList.remove('mobile-open');
        });
    }
});

// Close mobile menu when resizing to desktop
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navItems.forEach(item => {
            item.classList.remove('mobile-open');
        });
    }
});

// Navbar scroll effect
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > lastScrollTop && scrollTop > 100) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }

    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});


// slider

class ModernSlider {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 9;
        this.isAutoPlay = true;
        this.autoPlaySpeed = 4000;
        this.speedOptions = [2000, 4000, 6000];
        this.currentSpeedIndex = 1;
        this.autoPlayInterval = null;

        this.sliderTrack = document.getElementById('sliderTrack');
        this.dotsContainer = document.getElementById('dotsContainer');
        this.thumbnailsContainer = document.getElementById('thumbnailsContainer');
        this.progressBar = document.getElementById('progressBar');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.speedBtn = document.getElementById('speedBtn');

        this.init();
    }

    init() {
        this.createDots();
        this.createThumbnails();
        this.bindEvents();
        this.startAutoPlay();
        this.updateSlider();
    }

    createDots() {
        for (let i = 0; i < this.totalSlides; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i));
            dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
            this.dotsContainer.appendChild(dot);
        }
    }

    createThumbnails() {
        const slides = document.querySelectorAll('.slide img');
        slides.forEach((img, index) => {
            const thumbnail = document.createElement('div');
            thumbnail.className = 'thumbnail';
            if (index === 0) thumbnail.classList.add('active');

            const thumbImg = document.createElement('img');
            thumbImg.src = img.src;
            thumbImg.alt = img.alt;
            thumbImg.loading = 'lazy';

            thumbnail.appendChild(thumbImg);
            thumbnail.addEventListener('click', () => this.goToSlide(index));
            thumbnail.setAttribute('aria-label', `Go to slide ${index + 1}`);
            this.thumbnailsContainer.appendChild(thumbnail);
        });
    }

    bindEvents() {
        document.getElementById('prevBtn').addEventListener('click', () => this.prevSlide());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextSlide());

        this.playPauseBtn.addEventListener('click', () => this.toggleAutoPlay());
        this.speedBtn.addEventListener('click', () => this.changeSpeed());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevSlide();
            if (e.key === 'ArrowRight') this.nextSlide();
            if (e.key === ' ') {
                e.preventDefault();
                this.toggleAutoPlay();
            }
        });

        // Touch/swipe support
        let startX = 0;
        let endX = 0;

        this.sliderTrack.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        });

        this.sliderTrack.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            this.handleSwipe();
        });

        // Mouse drag support
        let isDragging = false;
        let startPos = 0;

        this.sliderTrack.addEventListener('mousedown', (e) => {
            isDragging = true;
            startPos = e.clientX;
            this.sliderTrack.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
        });

        document.addEventListener('mouseup', (e) => {
            if (!isDragging) return;
            isDragging = false;
            endX = e.clientX;
            startX = startPos;
            this.handleSwipe();
            this.sliderTrack.style.cursor = 'grab';
        });

        // Pause on hover
        this.sliderTrack.addEventListener('mouseenter', () => {
            if (this.isAutoPlay) this.pauseAutoPlay();
        });

        this.sliderTrack.addEventListener('mouseleave', () => {
            if (this.isAutoPlay) this.startAutoPlay();
        });
    }

    handleSwipe() {
        const threshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                this.nextSlide();
            } else {
                this.prevSlide();
            }
        }
    }

    updateSlider() {
        // Move slider
        const translateX = -this.currentSlide * (100 / this.totalSlides);
        this.sliderTrack.style.transform = `translateX(${translateX}%)`;

        // Update dots
        document.querySelectorAll('.dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentSlide);
        });

        // Update thumbnails
        document.querySelectorAll('.thumbnail').forEach((thumb, index) => {
            thumb.classList.toggle('active', index === this.currentSlide);
        });

        // Update progress bar
        const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
        this.progressBar.style.width = `${progress}%`;

        // Add loading effect to current slide
        document.querySelectorAll('.slide').forEach((slide, index) => {
            slide.classList.toggle('loading', index === this.currentSlide);
            setTimeout(() => slide.classList.remove('loading'), 600);
        });
    }

    goToSlide(index) {
        this.currentSlide = index;
        this.updateSlider();
        this.restartAutoPlay();
    }

    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
        this.updateSlider();
    }

    prevSlide() {
        this.currentSlide = (this.currentSlide - 1 + this.totalSlides) % this.totalSlides;
        this.updateSlider();
    }

    startAutoPlay() {
        if (!this.isAutoPlay) return;
        this.autoPlayInterval = setInterval(() => this.nextSlide(), this.autoPlaySpeed);
    }

    pauseAutoPlay() {
        clearInterval(this.autoPlayInterval);
    }

    restartAutoPlay() {
        this.pauseAutoPlay();
        this.startAutoPlay();
    }

    toggleAutoPlay() {
        this.isAutoPlay = !this.isAutoPlay;

        if (this.isAutoPlay) {
            this.startAutoPlay();
            this.playPauseBtn.innerHTML = '⏸️ Pause';
            this.playPauseBtn.classList.remove('active');
        } else {
            this.pauseAutoPlay();
            this.playPauseBtn.innerHTML = '▶️ Play';
            this.playPauseBtn.classList.add('active');
        }
    }


}

// Initialize slider when DOM is loaded (guard for pages without slider)
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('sliderTrack')) {
        new ModernSlider();
    }
});

// Add intersection observer for performance
if ('IntersectionObserver' in window) {
    const images = document.querySelectorAll('img[loading="lazy"]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}


// Add smooth scrolling for the Learn More button (guard if not present)
const learnMoreBtn = document.querySelector('.learn-more-btn');
if (learnMoreBtn) {
    learnMoreBtn.addEventListener('click', function (e) {
        e.preventDefault();
        this.style.transform = 'translateY(-3px) scale(0.95)';
        setTimeout(() => {
            this.style.transform = 'translateY(-3px) scale(1)';
        }, 150);
        const nextSection = document.querySelector('#learn-more') ||
            document.querySelector('section:nth-of-type(2)') ||
            document.body;
        nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
}

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animationPlayState = 'running';
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.hero-content, .hero-image, .hero-stats').forEach(el => {
    observer.observe(el);
});



// Trigger counter animation when stats section is visible
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
    statsObserver.observe(statsSection);
}

// Add parallax effect to floating shapes
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const shapes = document.querySelectorAll('.floating-shape');

    shapes.forEach((shape, index) => {
        const speed = 0.5 + (index * 0.1);
        shape.style.transform = `translateY(${scrolled * speed}px)`;
    });
});

// Add mouse movement parallax effect
document.addEventListener('mousemove', (e) => {
    const mouseX = e.clientX / window.innerWidth;
    const mouseY = e.clientY / window.innerHeight;

    const shapes = document.querySelectorAll('.floating-shape');
    shapes.forEach((shape, index) => {
        const moveX = (mouseX - 0.5) * (20 + index * 5);
        const moveY = (mouseY - 0.5) * (20 + index * 5);
        shape.style.transform += ` translate(${moveX}px, ${moveY}px)`;
    });
});

// Preload images for better performance
const preloadImages = [
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&h=400&fit=crop&crop=center'
];

preloadImages.forEach(src => {
    const img = new Image();
    img.src = src;
});

// Footer year
(function footerYear() {
    const el = document.querySelector('.footer-year');
    if (el) el.textContent = new Date().getFullYear();
})();

// About page reveal
(function aboutReveal() {
    const items = document.querySelectorAll('.about-reveal');
    if (!items.length) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    items.forEach(i => io.observe(i));
})();

// Gallery reveal on scroll
(function galleryReveal() {
    const cards = document.querySelectorAll('.gallery-card');
    if (!cards.length) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal--visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    cards.forEach(c => io.observe(c));
})();
(function productsReveal() {
    const cards = document.querySelectorAll('.product-card');
    if (!cards.length) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal--visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    cards.forEach(c => io.observe(c));
})();