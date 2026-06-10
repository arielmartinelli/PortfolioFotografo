document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       HEADER SCROLL EFFECT & SCROLL SPY
       ========================================================================== */
    const header = document.querySelector('.main-header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const handleScroll = () => {
        // Scroll style
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Scroll Spy (Active nav highlighting)
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // Offset for sticky header
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}` || 
                (currentSectionId === 'inicio' && link.getAttribute('href') === '#')) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    /* ==========================================================================
       MOBILE NAVIGATION MENU
       ========================================================================== */
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const body = document.body;

    const toggleMenu = () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        // Prevent scrolling background when menu is open
        if (navMenu.classList.contains('active')) {
            body.style.overflow = 'hidden';
        } else {
            body.style.overflow = '';
        }
    };

    navToggle.addEventListener('click', toggleMenu);

    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    /* ==========================================================================
       PORTFOLIO FILTERING
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    let visibleItems = Array.from(galleryItems); // Tracks currently filtered items for lightbox

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and add to clicked
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');
            visibleItems = [];

            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');
                
                if (filterValue === 'all' || category === filterValue) {
                    item.classList.remove('hide');
                    visibleItems.push(item);
                    // Trigger dynamic entry animation
                    item.style.animation = 'fadeIn 0.6s ease forwards';
                } else {
                    item.classList.add('hide');
                    item.style.animation = 'none';
                }
            });
        });
    });

    /* ==========================================================================
       CUSTOM LIGHTBOX
       ========================================================================== */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCat = document.getElementById('lightboxCat');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    
    let currentImageIndex = 0;

    const openLightbox = (index) => {
        currentImageIndex = index;
        const targetItem = visibleItems[currentImageIndex];
        const img = targetItem.querySelector('img');
        const category = targetItem.querySelector('.gallery-item-category').textContent;
        const title = targetItem.querySelector('.gallery-item-title').textContent;

        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCat.textContent = category;
        lightboxTitle.textContent = title;

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        // Restore body scroll only if mobile menu is not active
        if (!navMenu.classList.contains('active')) {
            body.style.overflow = '';
        }
    };

    const navigateLightbox = (direction) => {
        if (visibleItems.length <= 1) return;
        
        // Add fade transition effect
        lightboxImg.style.opacity = '0';
        lightboxImg.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            currentImageIndex = (currentImageIndex + direction + visibleItems.length) % visibleItems.length;
            const targetItem = visibleItems[currentImageIndex];
            const img = targetItem.querySelector('img');
            const category = targetItem.querySelector('.gallery-item-category').textContent;
            const title = targetItem.querySelector('.gallery-item-title').textContent;

            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCat.textContent = category;
            lightboxTitle.textContent = title;
            
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transform = 'scale(1)';
        }, 200);
    };

    // Attach click events to gallery items
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const index = visibleItems.indexOf(item);
            if (index !== -1) {
                openLightbox(index);
            }
        });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
    lightboxNext.addEventListener('click', () => navigateLightbox(1));

    // Close on clicking backdrop (outside content)
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox(1);
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox(-1);
        }
    });

    /* ==========================================================================
       SERVICE CARD SELECTION LINK
       ========================================================================== */
    const serviceButtons = document.querySelectorAll('.select-service');
    const serviceSelect = document.getElementById('service');

    serviceButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const serviceName = button.getAttribute('data-service');
            if (serviceSelect) {
                serviceSelect.value = serviceName;
                // Trigger change event to update floating label state
                serviceSelect.dispatchEvent(new Event('change'));
            }
        });
    });

    /* ==========================================================================
       CONTACT FORM VALIDATION & SIMULATION
       ========================================================================== */
    const form = document.getElementById('contactForm');
    const formGroups = form.querySelectorAll('.form-group');
    const toast = document.getElementById('toastNotification');

    const validateEmail = (email) => {
        const re = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
        return re.test(String(email).toLowerCase());
    };

    const validateField = (group) => {
        const input = group.querySelector('input, select, textarea');
        if (!input) return true;

        let isValid = true;

        if (input.hasAttribute('required')) {
            if (input.value.trim() === '') {
                isValid = false;
            } else if (input.type === 'email' && !validateEmail(input.value)) {
                isValid = false;
            }
        }

        if (isValid) {
            group.classList.remove('invalid');
        } else {
            group.classList.add('invalid');
        }

        return isValid;
    };

    // Real-time validation on blur / input change
    formGroups.forEach(group => {
        const input = group.querySelector('input, select, textarea');
        if (!input) return;

        ['blur', 'change', 'input'].forEach(eventName => {
            input.addEventListener(eventName, () => {
                validateField(group);
            });
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let isFormValid = true;
        
        formGroups.forEach(group => {
            const isValid = validateField(group);
            if (!isValid) isFormValid = false;
        });

        if (isFormValid) {
            // Add submitting class to trigger loading spinner
            form.classList.add('submitting');
            const submitBtn = document.getElementById('submitBtn');
            submitBtn.disabled = true;

            // Simulate form submission delay
            setTimeout(() => {
                form.classList.remove('submitting');
                submitBtn.disabled = false;
                
                // Show success toast
                toast.classList.add('active');

                // Clear form fields
                form.reset();
                
                // Reset select placeholder state
                if (serviceSelect) {
                    serviceSelect.value = "";
                }

                // Hide success toast after 4 seconds
                setTimeout(() => {
                    toast.classList.remove('active');
                }, 4000);

            }, 1800);
        }
    });

    /* ==========================================================================
       SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
       ========================================================================== */
    // Add reveal class to sections, items dynamically
    const elementsToReveal = [];
    
    // Select headers
    document.querySelectorAll('.section-header').forEach(el => {
        el.classList.add('reveal');
        elementsToReveal.push(el);
    });

    // Select service cards with delay
    document.querySelectorAll('.service-card').forEach((el, index) => {
        el.classList.add('reveal');
        el.classList.add(`reveal-delay-${(index % 3) + 1}`);
        elementsToReveal.push(el);
    });

    // Select about contents
    const aboutImage = document.querySelector('.about-image-wrapper');
    const aboutContent = document.querySelector('.about-content');
    if (aboutImage) {
        aboutImage.classList.add('reveal');
        elementsToReveal.push(aboutImage);
    }
    if (aboutContent) {
        aboutContent.classList.add('reveal');
        aboutContent.classList.add('reveal-delay-1');
        elementsToReveal.push(aboutContent);
    }

    // Select contact grids
    const contactInfo = document.querySelector('.contact-info-card');
    const contactForm = document.querySelector('.contact-form-wrapper');
    if (contactInfo) {
        contactInfo.classList.add('reveal');
        elementsToReveal.push(contactInfo);
    }
    if (contactForm) {
        contactForm.classList.add('reveal');
        contactForm.classList.add('reveal-delay-1');
        elementsToReveal.push(contactForm);
    }

    // Intersection Observer setup
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.15
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); // Stop observing once animated
                }
            });
        }, observerOptions);

        elementsToReveal.forEach(el => observer.observe(el));
    } else {
        // Fallback for older browsers
        elementsToReveal.forEach(el => el.classList.add('active'));
    }
});
