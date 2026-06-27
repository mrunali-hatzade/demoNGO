/* AuraGreen NGO Website - Interaction & Animations Controller */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Theme Toggle & Initialization
  // ==========================================
  const themeToggle = document.getElementById('theme-toggle');
  const htmlElement = document.documentElement;

  // Retrieve theme preference from localStorage or check system theme
  const getSavedTheme = () => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  };

  const applyTheme = (theme) => {
    htmlElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  };

  // Set initial theme
  applyTheme(getSavedTheme());

  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  });

  // ==========================================
  // 2. Header Scroll Effect
  // ==========================================
  const header = document.getElementById('main-header');
  const handleHeaderScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleHeaderScroll);
  handleHeaderScroll(); // Trigger immediately in case page loads scrolled down

  // ==========================================
  // 3. Mobile Navigation Drawer
  // ==========================================
  const mobileMenuTrigger = document.getElementById('mobile-menu-trigger');
  const mobileMenuClose = document.getElementById('mobile-menu-close');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileBackdrop = document.getElementById('mobile-menu-backdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const openMobileMenu = () => {
    mobileMenu.classList.add('open');
    mobileBackdrop.classList.add('open');
    mobileMenuTrigger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Lock background scrolling
  };

  const closeMobileMenu = () => {
    mobileMenu.classList.remove('open');
    mobileBackdrop.classList.remove('open');
    mobileMenuTrigger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Unlock background scrolling
  };

  mobileMenuTrigger.addEventListener('click', openMobileMenu);
  mobileMenuClose.addEventListener('click', closeMobileMenu);
  mobileBackdrop.addEventListener('click', closeMobileMenu);
  
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // ==========================================
  // 4. Scroll Reveal & Stats Counter
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  const statsElements = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  // Linear progression counter animation
  const animateStats = () => {
    if (statsAnimated) return;
    statsAnimated = true;

    statsElements.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const duration = 2000; // 2 seconds total animation
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out quadratic function
        const easeProgress = progress * (2 - progress);
        const currentValue = Math.floor(easeProgress * target);
        
        stat.textContent = currentValue.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          stat.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(updateCounter);
    });
  };

  const animateTransparencyBars = () => {
    const bars = document.querySelectorAll('.bar-fill');
    bars.forEach(bar => {
      const targetWidth = bar.getAttribute('data-width');
      bar.style.width = `${targetWidth}%`;
    });
  };

  // Scroll observer config
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        
        // Check if hero stats dashboard entered the viewport
        if (entry.target.classList.contains('hero-dashboard')) {
          animateStats();
        }

        // Check if transparency section entered
        if (entry.target.classList.contains('transparency-chart-box')) {
          animateTransparencyBars();
        }
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Fallback in case observer fails or scroll isn't triggered
  setTimeout(() => {
    const heroDashboard = document.querySelector('.hero-dashboard');
    if (heroDashboard && heroDashboard.classList.contains('revealed')) {
      animateStats();
    }
  }, 1000);

  // ==========================================
  // 5. Interactive Impact Calculator
  // ==========================================
  const donationSlider = document.getElementById('donation-slider');
  const amountDisplay = document.getElementById('calc-amount-display');
  const treesCount = document.getElementById('calc-trees-count');
  const waterCount = document.getElementById('calc-water-count');
  const seedsCount = document.getElementById('calc-seeds-count');
  const calcDonateTrigger = document.getElementById('calc-donate-trigger');

  const updateCalculatorValues = (val) => {
    amountDisplay.textContent = `₹${Number(val * 50).toLocaleString('en-IN')}`;
    
    // Impact multipliers:
    // ₹250 = 1 tree
    // ₹50 = 5 liters clean water
    // ₹500 = 1 seed kit
    const trees = Math.floor(val / 5);
    const water = val * 5;
    const seeds = Math.floor(val / 10);

    treesCount.textContent = trees.toLocaleString();
    waterCount.textContent = water.toLocaleString();
    seedsCount.textContent = seeds.toLocaleString();
  };

  donationSlider.addEventListener('input', (e) => {
    updateCalculatorValues(e.target.value);
  });

  // Initialize values
  updateCalculatorValues(donationSlider.value);

  // ==========================================
  // 6. Active Initiative Projects Filtering
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  // Pillar links inside About section can also trigger filters
  const pillarLinks = document.querySelectorAll('.pillar-link');

  const filterProjects = (category) => {
    projectCards.forEach(card => {
      const cardCategory = card.getAttribute('data-category');
      
      // Start exit animation
      card.style.opacity = '0';
      card.style.transform = 'scale(0.95)';
      
      setTimeout(() => {
        if (category === 'all' || cardCategory === category) {
          card.classList.remove('hidden');
          // Trigger entering layout frame
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.classList.add('hidden');
        }
      }, 300);
    });
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const target = btn.getAttribute('data-target');
      filterProjects(target);
    });
  });

  pillarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetCategory = link.getAttribute('data-filter');
      
      // Match the filter button and click it
      const matchingBtn = document.querySelector(`.filter-btn[data-target="${targetCategory}"]`);
      if (matchingBtn) {
        matchingBtn.click();
      }
    });
  });

  // ==========================================
  // 7. Testimonials Auto-Carousel
  // ==========================================
  const slides = document.querySelectorAll('.testimonial-card');
  const indicators = document.querySelectorAll('.indicator-btn');
  let currentSlide = 0;
  let carouselInterval;

  const showSlide = (index) => {
    slides.forEach(slide => slide.classList.remove('active'));
    indicators.forEach(ind => ind.classList.remove('active'));

    slides[index].classList.add('active');
    indicators[index].classList.add('active');
    currentSlide = index;
  };

  const nextSlide = () => {
    let nextIdx = currentSlide + 1;
    if (nextIdx >= slides.length) nextIdx = 0;
    showSlide(nextIdx);
  };

  const startCarouselTimer = () => {
    clearInterval(carouselInterval);
    carouselInterval = setInterval(nextSlide, 6000); // Shift every 6s
  };

  indicators.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetIdx = parseInt(btn.getAttribute('data-slide'), 10);
      showSlide(targetIdx);
      startCarouselTimer(); // Reset timer upon manual interact
    });
  });

  // Start carousel
  startCarouselTimer();

  // ==========================================
  // 8. Contact Form Floating Labels & Submit
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const formSuccessOverlay = document.getElementById('contact-success');
  const formResetBtn = document.getElementById('contact-success-reset');
  const contactFields = contactForm.querySelectorAll('input, textarea');

  // Custom regex validation check
  const validateField = (field) => {
    const group = field.parentElement;
    let isValid = true;

    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
    }

    if (field.type === 'email' && field.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      isValid = emailRegex.test(field.value.trim());
    }

    if (isValid) {
      group.classList.remove('invalid');
    } else {
      group.classList.add('invalid');
    }

    return isValid;
  };

  // Attach live change listeners
  contactFields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.parentElement.classList.contains('invalid')) {
        validateField(field);
      }
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isFormValid = true;

    contactFields.forEach(field => {
      const isValid = validateField(field);
      if (!isValid) isFormValid = false;
    });

    if (isFormValid) {
      // Simulate API submit delay
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending Message...';

      setTimeout(() => {
        formSuccessOverlay.classList.add('active');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
        contactForm.reset();
      }, 1200);
    }
  });

  formResetBtn.addEventListener('click', () => {
    formSuccessOverlay.classList.remove('active');
  });

  // ==========================================
  // 8.5. Join Form Floating Labels & Submit
  // ==========================================
  const joinForm = document.getElementById('join-form');
  const joinSuccessOverlay = document.getElementById('join-success');
  const joinResetBtn = document.getElementById('join-success-reset');
  const joinFields = joinForm.querySelectorAll('input, select, textarea');

  const validateJoinField = (field) => {
    const group = field.parentElement;
    let isValid = true;

    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
    }

    if (field.type === 'email' && field.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      isValid = emailRegex.test(field.value.trim());
    }

    if (isValid) {
      group.classList.remove('invalid');
    } else {
      group.classList.add('invalid');
    }

    return isValid;
  };

  joinFields.forEach(field => {
    field.addEventListener('blur', () => validateJoinField(field));
    field.addEventListener('change', () => validateJoinField(field));
    field.addEventListener('input', () => {
      if (field.parentElement.classList.contains('invalid')) {
        validateJoinField(field);
      }
    });
  });

  joinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isFormValid = true;

    joinFields.forEach(field => {
      const isValid = validateJoinField(field);
      if (!isValid) isFormValid = false;
    });

    if (isFormValid) {
      const submitBtn = joinForm.querySelector('button[type="submit"]');
      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending Application...';

      setTimeout(() => {
        joinSuccessOverlay.classList.add('active');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
        joinForm.reset();
      }, 1200);
    }
  });

  joinResetBtn.addEventListener('click', () => {
    joinSuccessOverlay.classList.remove('active');
  });

  // ==========================================
  // 9. Interactive Secure Donation Modal
  // ==========================================
  const donationModal = document.getElementById('donation-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCloseBackdrop = document.getElementById('modal-close-backdrop');
  
  const headerDonateBtn = document.getElementById('donate-btn-header');
  const mobileDonateBtn = document.getElementById('donate-btn-mobile');
  const heroDonateBtn = document.getElementById('hero-cta-donate');
  
  const projectDonateBtns = document.querySelectorAll('.project-donate-action');

  let donationAmount = 2500; // default initial amount (INR)

  const openDonationModal = (prefilledAmount = null) => {
    donationModal.classList.add('open');
    donationModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Set step 1 visual layout reset
    resetModalFlow();

    if (prefilledAmount) {
      donationAmount = prefilledAmount;
      syncAmountSelection(donationAmount);
    }
  };

  const closeDonationModal = () => {
    donationModal.classList.remove('open');
    donationModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    stopConfetti();
  };

  // Open actions
  headerDonateBtn.addEventListener('click', () => openDonationModal());
  if (mobileDonateBtn) mobileDonateBtn.addEventListener('click', () => openDonationModal());
  heroDonateBtn.addEventListener('click', () => openDonationModal());
  calcDonateTrigger.addEventListener('click', () => openDonationModal(donationSlider.value));

  projectDonateBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const amt = parseInt(btn.getAttribute('data-amount'), 10);
      openDonationModal(amt);
    });
  });

  // Close actions
  modalCloseBtn.addEventListener('click', closeDonationModal);
  modalCloseBackdrop.addEventListener('click', closeDonationModal);

  // Modal Step Switch Controller
  const stepPanes = document.querySelectorAll('.modal-step-pane');
  const stepDots = document.querySelectorAll('.step-dot');
  const stepLines = document.querySelectorAll('.step-line');
  
  const amountOptionBtns = document.querySelectorAll('.amount-option-btn');
  const customAmtInput = document.getElementById('custom-donation-amount');
  
  const checkoutAmtDisplay = document.getElementById('checkout-amount-display');
  const donorNameInput = document.getElementById('donor-name');
  const donorEmailInput = document.getElementById('donor-email');
  
  const nextStepBtns = document.querySelectorAll('.next-step-btn');
  const prevStepBtns = document.querySelectorAll('.prev-step-btn');
  
  const confirmDonationBtn = document.getElementById('confirm-donation-btn');

  // Card validation references
  const ccNum = document.getElementById('cc-number');
  const ccExpiry = document.getElementById('cc-expiry');
  const ccCvv = document.getElementById('cc-cvv');

  const showModalStep = (stepNumber) => {
    // Hide all step screens
    stepPanes.forEach(pane => pane.classList.remove('active'));
    
    // Show active screen
    const targetPane = document.getElementById(`modal-pane-${stepNumber}`);
    if (targetPane) targetPane.classList.add('active');

    // Update steps tracker visuals
    stepDots.forEach(dot => {
      const dotStep = parseInt(dot.getAttribute('data-step'), 10);
      dot.classList.remove('active', 'completed');
      if (dotStep === stepNumber) {
        dot.classList.add('active');
      } else if (dotStep < stepNumber) {
        dot.classList.add('completed');
      }
    });

    stepLines.forEach((line, index) => {
      line.classList.remove('completed');
      if (index < stepNumber - 1) {
        line.classList.add('completed');
      }
    });
  };

  const resetModalFlow = () => {
    showModalStep(1);
    stopConfetti();
    document.getElementById('modal-title').textContent = 'Secure Donation';
    document.querySelector('.modal-step-tracker').style.display = 'flex';
    
    // Clear validations
    document.querySelectorAll('.form-group').forEach(g => g.classList.remove('invalid'));
    ccNum.value = '';
    ccExpiry.value = '';
    ccCvv.value = '';
  };

  // Step 1: Manage Amount Button Options
  const syncAmountSelection = (amt) => {
    let buttonMatched = false;
    amountOptionBtns.forEach(btn => {
      btn.classList.remove('active');
      if (parseInt(btn.getAttribute('data-value'), 10) === amt) {
        btn.classList.add('active');
        buttonMatched = true;
      }
    });

    if (buttonMatched) {
      customAmtInput.value = '';
    } else {
      customAmtInput.value = amt;
    }

    checkoutAmtDisplay.textContent = `₹${Number(amt).toLocaleString('en-IN')}`;
  };

  amountOptionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      donationAmount = parseInt(btn.getAttribute('data-value'), 10);
      syncAmountSelection(donationAmount);
    });
  });

  customAmtInput.addEventListener('input', (e) => {
    amountOptionBtns.forEach(b => b.classList.remove('active'));
    const val = parseInt(e.target.value, 10);
    donationAmount = isNaN(val) || val <= 0 ? 0 : val;
    checkoutAmtDisplay.textContent = `₹${Number(donationAmount).toLocaleString('en-IN')}`;
  });

  // Modal Step Navigations
  nextStepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStep = parseInt(btn.getAttribute('data-next'), 10);
      
      // Step 2 details validate check before going to step 3
      if (nextStep === 3) {
        const isNameOk = validateDonorField(donorNameInput, 'donor-name-error');
        const isEmailOk = validateDonorField(donorEmailInput, 'donor-email-error');
        
        if (!isNameOk || !isEmailOk) return;
      }

      showModalStep(nextStep);
    });
  });

  prevStepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const prevStep = parseInt(btn.getAttribute('data-prev'), 10);
      showModalStep(prevStep);
    });
  });

  const validateDonorField = (field, errorId) => {
    const isRequiredFilled = field.value.trim().length > 0;
    let isEmailPatternOk = true;

    if (field.type === 'email' && isRequiredFilled) {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      isEmailPatternOk = regex.test(field.value.trim());
    }

    const group = field.parentElement;
    if (isRequiredFilled && isEmailPatternOk) {
      group.classList.remove('invalid');
      return true;
    } else {
      group.classList.add('invalid');
      return false;
    }
  };

  // Listen to step 2 inputs on blur
  donorNameInput.addEventListener('blur', () => validateDonorField(donorNameInput, 'donor-name-error'));
  donorEmailInput.addEventListener('blur', () => validateDonorField(donorEmailInput, 'donor-email-error'));

  // Step 3 Payment Validation Helper Formatting
  ccNum.addEventListener('input', (e) => {
    // Auto insert space every 4 digits for standard card formatting
    let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let matches = val.match(/\d{4,16}/g);
    let match = matches && matches[0] || '';
    let parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      e.target.value = parts.join(' ');
    } else {
      e.target.value = val;
    }
  });

  ccExpiry.addEventListener('input', (e) => {
    // MM/YY format auto inserting slash
    let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (val.length >= 2) {
      e.target.value = val.substring(0, 2) + '/' + val.substring(2, 4);
    } else {
      e.target.value = val;
    }
  });

  ccCvv.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/gi, '');
  });

  // Final Step: Complete Donation Trigger
  confirmDonationBtn.addEventListener('click', () => {
    // Check fields
    const isCcOk = ccNum.value.replace(/\s+/g, '').length === 16;
    const isExpOk = /^\d{2}\/\d{2}$/.test(ccExpiry.value);
    const isCvvOk = ccCvv.value.length >= 3;

    ccNum.parentElement.classList.toggle('invalid', !isCcOk);
    ccExpiry.parentElement.classList.toggle('invalid', !isExpOk);
    ccCvv.parentElement.classList.toggle('invalid', !isCvvOk);

    if (isCcOk && isExpOk && isCvvOk) {
      // Simulate Stripe/Gateway payment checkout
      confirmDonationBtn.disabled = true;
      confirmDonationBtn.textContent = 'Processing Securely...';

      setTimeout(() => {
        confirmDonationBtn.disabled = false;
        confirmDonationBtn.textContent = `Complete Donation of ₹${Number(donationAmount).toLocaleString('en-IN')}`;

        // Populate Success Pane variables
        document.getElementById('success-donor-name').textContent = donorNameInput.value.trim().split(' ')[0];
        document.getElementById('success-amount-display').textContent = `₹${Number(donationAmount).toLocaleString('en-IN')}`;
        document.getElementById('success-donor-email').textContent = donorEmailInput.value.trim();

        // Switch to success slide
        showModalStep('success');

        // Clean UI header details
        document.getElementById('modal-title').textContent = 'Donation Success';
        document.querySelector('.modal-step-tracker').style.display = 'none';

        // Trigger particles celebration
        startConfetti();
      }, 1600);
    }
  });

  // Close from success overlay button
  document.getElementById('close-success-modal-btn').addEventListener('click', closeDonationModal);

  // ==========================================
  // 10. Custom Confetti Canvas Animation
  // ==========================================
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let particles = [];

  const resizeCanvas = () => {
    const container = canvas.parentElement;
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
  };

  class ConfettiParticle {
    constructor() {
      this.x = canvas.width / 2;
      this.y = canvas.height - 40; // shoot upward from bottom/center
      this.size = Math.random() * 8 + 6;
      
      const angle = (Math.random() * 60 + 60) * Math.PI / 180; // 60 to 120 deg
      const speed = Math.random() * 12 + 10;
      
      this.vx = Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1);
      this.vy = -Math.sin(angle) * speed;
      
      this.gravity = 0.28;
      this.friction = 0.985;
      
      this.colors = [
        '#10b981', '#34d399', '#60a5fa', '#3b82f6', 
        '#fbbf24', '#f59e0b', '#f472b6', '#a78bfa'
      ];
      this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
      
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 10 - 5;
      this.opacity = 1.0;
    }

    update() {
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      
      this.x += this.vx;
      this.y += this.vy;
      
      this.rotation += this.rotationSpeed;
      
      // Slow fadeout when falling past half screen
      if (this.y > canvas.height / 2) {
        this.opacity -= 0.015;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, this.opacity);
      ctx.fillStyle = this.color;
      
      // Draw rectangular confetti flakes
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
  }

  const animateConfetti = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Add new bursts during first 1.5 seconds
    if (particles.length < 150) {
      for (let i = 0; i < 4; i++) {
        particles.push(new ConfettiParticle());
      }
    }

    particles.forEach((p, idx) => {
      p.update();
      p.draw();
      
      // Remove dead particles
      if (p.opacity <= 0 || p.y > canvas.height + 20 || p.x < -20 || p.x > canvas.width + 20) {
        particles.splice(idx, 1);
      }
    });

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(animateConfetti);
    }
  };

  const startConfetti = () => {
    stopConfetti();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animateConfetti();
  };

  const stopConfetti = () => {
    cancelAnimationFrame(animationFrameId);
    window.removeEventListener('resize', resizeCanvas);
    particles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // ==========================================
  // 11. Footer Newsletter Form Simulation
  // ==========================================
  const newsForm = document.getElementById('newsletter-form');
  const newsMsg = document.getElementById('newsletter-msg');
  const newsEmail = document.getElementById('newsletter-email');

  newsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailVal = newsEmail.value.trim();

    if (emailVal) {
      // Simulate newsletter API submit
      newsMsg.className = 'newsletter-msg';
      newsMsg.textContent = 'Subscribing...';

      setTimeout(() => {
        newsMsg.classList.add('success');
        newsMsg.textContent = 'Thank you for subscribing!';
        newsEmail.value = '';
        
        setTimeout(() => {
          newsMsg.textContent = '';
          newsMsg.className = 'newsletter-msg';
        }, 4000);
      }, 800);
    }
  });

  // ==========================================
  // 12. Outreach Event Registration Hook
  // ==========================================
  const eventRegBtns = document.querySelectorAll('.event-register-action');
  const programSelect = document.getElementById('join-interest');
  const commitmentSelect = document.getElementById('join-commitment');

  eventRegBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetInterest = btn.getAttribute('data-interest');
      
      if (programSelect) {
        programSelect.value = targetInterest;
        programSelect.dispatchEvent(new Event('change'));
      }

      if (commitmentSelect) {
        commitmentSelect.value = 'volunteer';
        commitmentSelect.dispatchEvent(new Event('change'));
      }

      const joinSection = document.getElementById('join');
      if (joinSection) {
        joinSection.scrollIntoView({ behavior: 'smooth' });
      }
      
      showToastNotification(`Registered details pre-filled for the Program Form!`);
    });
  });

  // ==========================================
  // 13. Transparency Annual Reports Downloads & Custom Toast
  // ==========================================
  const reportBtns = document.querySelectorAll('.report-download-btn');
  
  const showToastNotification = (message) => {
    const toast = document.createElement('div');
    toast.className = 'glass-card toast-alert-message';
    toast.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width: 20px; height: 20px; color: var(--primary); flex-shrink: 0;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
      <span>${message}</span>
    `;
    
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      zIndex: '1000',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px 24px',
      opacity: '0',
      transform: 'translateY(10px)',
      transition: 'opacity 0.3s ease, transform 0.3s ease',
      borderLeft: '4px solid var(--primary)',
      pointerEvents: 'none'
    });
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    }, 50);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3500);
  };

  reportBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const origText = btn.innerHTML;
      const reportName = btn.getAttribute('data-report');
      
      btn.disabled = true;
      btn.innerHTML = `Preparing Document...`;
      
      setTimeout(() => {
        btn.innerHTML = `Downloading...`;
        
        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = origText;
          showToastNotification(`"${reportName}" download started successfully!`);
        }, 800);
      }, 1000);
    });
  });

});
