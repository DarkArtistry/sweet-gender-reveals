// ========================================
// Logo Animation - GSAP animations
// ========================================

function initLogoAnimation(logoElement) {
  if (!logoElement || typeof gsap === 'undefined') return;

  // Initial state
  gsap.set(logoElement, {
    opacity: 0,
    scale: 0.5,
    rotation: -15
  });

  // Main timeline
  const tl = gsap.timeline();

  // Bounce in
  tl.to(logoElement, {
    opacity: 1,
    scale: 1,
    rotation: 0,
    duration: 1,
    ease: 'elastic.out(1, 0.5)'
  });

  // Subtle float animation
  gsap.to(logoElement, {
    y: -10,
    duration: 2,
    ease: 'power1.inOut',
    yoyo: true,
    repeat: -1
  });

  return tl;
}

// Create animated SVG logo with GSAP
function createAnimatedLogo(container) {
  if (!container || typeof gsap === 'undefined') return;

  // SVG elements to animate
  const elements = container.querySelectorAll('path, circle, ellipse, rect, text');

  if (elements.length === 0) return;

  // Set initial states
  gsap.set(elements, {
    opacity: 0,
    y: 20
  });

  // Stagger animation
  gsap.to(elements, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    stagger: 0.05,
    ease: 'back.out(1.7)'
  });

  // Add sparkle effect to cupcakes
  const cupcakes = container.querySelectorAll('[class*="cupcake"], [id*="cupcake"]');
  cupcakes.forEach((cupcake, index) => {
    gsap.to(cupcake, {
      scale: 1.05,
      duration: 0.5,
      ease: 'power1.inOut',
      yoyo: true,
      repeat: -1,
      delay: index * 0.2
    });
  });
}

// Celebration animation for reveal
function celebrationAnimation(element, gender) {
  if (!element || typeof gsap === 'undefined') return;

  const color = gender === 'pink' ? '#d63384' : '#0d6efd';

  // Initial burst
  gsap.fromTo(element,
    {
      scale: 0,
      rotation: -180,
      opacity: 0
    },
    {
      scale: 1,
      rotation: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'elastic.out(1, 0.5)'
    }
  );

  // Pulsing glow effect
  gsap.to(element, {
    textShadow: `0 0 40px ${color}, 0 0 80px ${color}`,
    duration: 0.5,
    ease: 'power2.inOut',
    yoyo: true,
    repeat: 4
  });

  // Continuous pulse
  gsap.to(element, {
    scale: 1.05,
    duration: 0.4,
    ease: 'power1.inOut',
    yoyo: true,
    repeat: -1,
    delay: 2
  });
}

// Button hover effect
function initButtonHoverEffects() {
  if (typeof gsap === 'undefined') return;

  document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      gsap.to(btn, {
        scale: 1.05,
        duration: 0.2,
        ease: 'power2.out'
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        scale: 1,
        duration: 0.2,
        ease: 'power2.out'
      });
    });
  });
}

// Page transition
function pageTransition(element, direction = 'in') {
  if (!element || typeof gsap === 'undefined') return Promise.resolve();

  return new Promise(resolve => {
    if (direction === 'in') {
      gsap.fromTo(element,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          onComplete: resolve
        }
      );
    } else {
      gsap.to(element, {
        opacity: 0,
        y: -20,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: resolve
      });
    }
  });
}

// Step counter animation
function animateStepNumbers() {
  if (typeof gsap === 'undefined') return;

  const stepNumbers = document.querySelectorAll('.step-number');

  stepNumbers.forEach((step, index) => {
    gsap.fromTo(step,
      {
        scale: 0,
        rotation: -180
      },
      {
        scale: 1,
        rotation: 0,
        duration: 0.6,
        delay: index * 0.15,
        ease: 'back.out(1.7)',
        scrollTrigger: step
      }
    );
  });
}
