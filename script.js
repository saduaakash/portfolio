document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    /* ==========================================================================
       1. Mobile Navigation & Scroll Header
       ========================================================================== */
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const menuIcon = document.getElementById('menu-icon');
    const navMenu = document.getElementById('navigation-menu');
    const mainHeader = document.getElementById('navbar-header');

    // Toggle menu
    menuToggleBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const isOpened = navMenu.classList.contains('active');
        
        // Change icon name
        if (isOpened) {
            menuIcon.setAttribute('data-lucide', 'x');
        } else {
            menuIcon.setAttribute('data-lucide', 'menu');
        }
        lucide.createIcons(); // refresh lucide
    });

    // Close menu when clicking nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuIcon.setAttribute('data-lucide', 'menu');
            lucide.createIcons();
        });
    });

    // Header scroll background effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }
    });

    /* ==========================================================================
       2. Canvas Particle Background & Rolling Physics Balls
       ========================================================================== */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    let physicsBalls = [];
    const particleCount = 60;
    const connectionDistance = 120;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            // Mouse interaction (repulsion force)
            if (mouse.x != null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    let force = (mouse.radius - dist) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(142, 98, 255, 0.35)'; // matches primary indigo
            ctx.fill();
        }
    }

    class PhysicsBall {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.vx = (Math.random() - 0.5) * 8; // Random horizontal velocity
            this.vy = -Math.random() * 5 - 4;    // Upward launch velocity
            this.radius = Math.random() * 4 + 10; // 10px to 14px size
            this.gravity = 0.25;
            this.bounce = 0.7;
            this.friction = 0.99;
            this.color = color || '#00f0ff';
            this.life = 360; // lifetime in frames (6 seconds at 60fps)
            this.alpha = 1;
        }

        update() {
            this.vy += this.gravity;
            this.vx *= this.friction;
            this.x += this.vx;
            this.y += this.vy;

            // Collision with bottom
            if (this.y + this.radius > height) {
                this.y = height - this.radius;
                this.vy = -this.vy * this.bounce;
                this.vx *= 0.95; // extra friction on bottom floor
            }

            // Collision with left/right
            if (this.x - this.radius < 0) {
                this.x = this.radius;
                this.vx = -this.vx * this.bounce;
            } else if (this.x + this.radius > width) {
                this.x = width - this.radius;
                this.vx = -this.vx * this.bounce;
            }

            this.life--;
            if (this.life < 60) {
                this.alpha = this.life / 60; // fade out
            }
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.globalAlpha = this.alpha;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 12;
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.restore();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        
        // Background particles
        particles.forEach((p) => {
            p.update();
            p.draw();
        });

        // Connection lines between particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let p1 = particles[i];
                let p2 = particles[j];
                let dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);

                if (dist < connectionDistance) {
                    let opacity = (connectionDistance - dist) / connectionDistance * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(142, 98, 255, ${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }

        // Active physical rolling balls
        physicsBalls = physicsBalls.filter(ball => ball.life > 0);
        physicsBalls.forEach((b) => {
            b.update();
            b.draw();
        });

        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();

    /* ==========================================================================
       3. Typing Text Animation
       ========================================================================== */
    const typingText = document.getElementById('typing-text');
    const words = [
        "Computer Science & Engineering",
        "Full-Stack Web Architectures",
        "IoT Systems Development",
        "Adaptive Deep Learning Models"
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typingText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // faster deletion
        } else {
            typingText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120; // natural typing speed
        }

        if (!isDeleting && charIndex === currentWord.length) {
            typingSpeed = 2000; // wait before deleting
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1000);

    /* ==========================================================================
       4. Scroll-Triggered Reveal Animations & Skills Progress
       ========================================================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // If it's a skill category card, trigger child skill items
                if (entry.target.classList.contains('skill-category')) {
                    const items = entry.target.querySelectorAll('.skill-item');
                    items.forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.add('animated');
                            
                            // Get target left percentage from styles
                            const ball = item.querySelector('.skill-ball');
                            const targetLeftPercent = ball.style.getPropertyValue('--target-left') || '0%';
                            ball.style.left = targetLeftPercent;
                            
                            // Spawn rolling physical ball
                            const rect = item.getBoundingClientRect();
                            const canvasX = rect.left + rect.width / 2;
                            const canvasY = rect.top + rect.height / 2;
                            const color = item.getAttribute('data-color');
                            physicsBalls.push(new PhysicsBall(canvasX, canvasY, color));
                        }, index * 180); // sequential waterfall
                    });
                }
                
                observer.unobserve(entry.target); // trigger once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // Interactive Hover & Click trigger for Skills
    const skillItemsList = document.querySelectorAll('.skill-item');
    skillItemsList.forEach(item => {
        const triggerBallRoll = () => {
            const rect = item.getBoundingClientRect();
            const canvasX = rect.left + rect.width / 2;
            const canvasY = rect.top + rect.height / 2;
            const color = item.getAttribute('data-color');
            physicsBalls.push(new PhysicsBall(canvasX, canvasY, color));
        };

        item.addEventListener('click', triggerBallRoll);
        item.addEventListener('mouseenter', triggerBallRoll);
    });

    /* ==========================================================================
       5. Project Card 3D Tilt Effect
       ========================================================================== */
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const midX = rect.width / 2;
            const midY = rect.height / 2;
            
            // max angles
            const angleX = (midY - y) / 15;
            const angleY = (x - midX) / 15;
            
            card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-6px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
        });
    });

    /* ==========================================================================
       6. Clipboard Copy Functionality
       ========================================================================== */
    const copyBtns = document.querySelectorAll('.copy-btn');
    
    copyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const textToCopy = btn.getAttribute('data-copy');
            const copyIcon = btn.querySelector('.copy-icon');
            const checkIcon = btn.querySelector('.check-icon');
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                // Show success status
                copyIcon.classList.add('hidden');
                checkIcon.classList.remove('hidden');
                
                btn.style.borderColor = 'hsl(120, 70%, 50%)';
                
                setTimeout(() => {
                    copyIcon.classList.remove('hidden');
                    checkIcon.classList.add('hidden');
                    btn.style.borderColor = '';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy: ', err);
            });
        });
    });

    /* ==========================================================================
       7. Scroll Active Navigation Link Tracking
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= (sectionTop - varHeaderHeightScrollThreshold())) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
    
    function varHeaderHeightScrollThreshold() {
        return window.innerWidth <= 768 ? 100 : 150;
    }
});
