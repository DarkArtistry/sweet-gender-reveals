// ========================================
// Confetti - Celebration animation
// ========================================

function initConfetti(canvas, primaryColor = '#d63384') {
  const ctx = canvas.getContext('2d');

  // Set canvas size
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Generate color palette based on primary color
  const colors = generateColorPalette(primaryColor);

  // Confetti pieces
  const confettiCount = 200;
  const confetti = [];

  // Shapes
  const shapes = ['square', 'circle', 'rectangle', 'triangle'];

  // Initialize confetti pieces
  for (let i = 0; i < confettiCount; i++) {
    confetti.push(createConfettiPiece(colors, shapes));
  }

  // Animation
  let animationId;
  let startTime = Date.now();
  const duration = 5000; // 5 seconds

  function animate() {
    const elapsed = Date.now() - startTime;

    if (elapsed > duration) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confetti.forEach((piece) => {
      updateConfetti(piece);
      drawConfetti(ctx, piece);
    });

    animationId = requestAnimationFrame(animate);
  }

  animate();

  // Also trigger explosion burst
  createExplosionBurst(ctx, canvas, colors);

  // Handle resize
  function handleResize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', handleResize);

  return {
    stop: () => {
      cancelAnimationFrame(animationId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener('resize', handleResize);
    }
  };
}

function generateColorPalette(primaryColor) {
  // Parse primary color
  let r, g, b;

  if (primaryColor.startsWith('#')) {
    const hex = primaryColor.slice(1);
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else {
    // Default pink
    r = 214; g = 51; b = 132;
  }

  // Create palette with variations
  const colors = [
    primaryColor,
    `rgba(${r}, ${g}, ${b}, 0.8)`,
    `rgba(${Math.min(255, r + 50)}, ${Math.min(255, g + 50)}, ${Math.min(255, b + 50)}, 1)`,
    `rgba(${Math.max(0, r - 30)}, ${Math.max(0, g - 30)}, ${Math.max(0, b - 30)}, 1)`,
    '#ffffff',
    '#ffd700', // Gold
    '#ff69b4', // Hot pink (if blue) or light blue (if pink)
    primaryColor === '#0d6efd' ? '#87ceeb' : '#ffb6c1'
  ];

  return colors;
}

function createConfettiPiece(colors, shapes) {
  return {
    x: Math.random() * window.innerWidth,
    y: Math.random() * -window.innerHeight,
    size: Math.random() * 10 + 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    shape: shapes[Math.floor(Math.random() * shapes.length)],
    rotation: Math.random() * 360,
    rotationSpeed: (Math.random() - 0.5) * 10,
    velocityX: (Math.random() - 0.5) * 4,
    velocityY: Math.random() * 3 + 2,
    wobble: Math.random() * 10,
    wobbleSpeed: Math.random() * 0.1,
    opacity: 1
  };
}

function updateConfetti(piece) {
  piece.y += piece.velocityY;
  piece.x += piece.velocityX + Math.sin(piece.wobble) * 0.5;
  piece.rotation += piece.rotationSpeed;
  piece.wobble += piece.wobbleSpeed;

  // Add gravity effect
  piece.velocityY += 0.05;

  // Fade out near bottom
  if (piece.y > window.innerHeight - 200) {
    piece.opacity = Math.max(0, (window.innerHeight - piece.y) / 200);
  }

  // Reset if off screen
  if (piece.y > window.innerHeight) {
    piece.y = Math.random() * -100;
    piece.x = Math.random() * window.innerWidth;
    piece.velocityY = Math.random() * 3 + 2;
    piece.opacity = 1;
  }
}

function drawConfetti(ctx, piece) {
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate((piece.rotation * Math.PI) / 180);
  ctx.globalAlpha = piece.opacity;
  ctx.fillStyle = piece.color;

  const halfSize = piece.size / 2;

  switch (piece.shape) {
    case 'square':
      ctx.fillRect(-halfSize, -halfSize, piece.size, piece.size);
      break;

    case 'circle':
      ctx.beginPath();
      ctx.arc(0, 0, halfSize, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'rectangle':
      ctx.fillRect(-halfSize, -halfSize / 2, piece.size, piece.size / 2);
      break;

    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(0, -halfSize);
      ctx.lineTo(halfSize, halfSize);
      ctx.lineTo(-halfSize, halfSize);
      ctx.closePath();
      ctx.fill();
      break;
  }

  ctx.restore();
}

function createExplosionBurst(ctx, canvas, colors) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const particles = [];
  const particleCount = 100;

  // Create particles
  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.5;
    const speed = Math.random() * 15 + 5;

    particles.push({
      x: centerX,
      y: centerY,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      decay: Math.random() * 0.02 + 0.01
    });
  }

  let animationId;

  function animate() {
    let allDone = true;

    particles.forEach((p) => {
      if (p.opacity <= 0) return;
      allDone = false;

      // Update
      p.x += p.velocityX;
      p.y += p.velocityY;
      p.velocityY += 0.2; // Gravity
      p.velocityX *= 0.98; // Air resistance
      p.opacity -= p.decay;

      // Draw
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (!allDone) {
      animationId = requestAnimationFrame(animate);
    }
  }

  animate();
}

// Sparkle effect for logo
function createSparkles(container) {
  const sparkleCount = 20;
  const sparkles = [];

  for (let i = 0; i < sparkleCount; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.cssText = `
      position: absolute;
      width: 10px;
      height: 10px;
      background: radial-gradient(circle, #ffd700 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      opacity: 0;
    `;

    container.appendChild(sparkle);
    sparkles.push(sparkle);

    // Animate sparkle
    animateSparkle(sparkle, container);
  }

  function animateSparkle(sparkle, parent) {
    const rect = parent.getBoundingClientRect();

    function burst() {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;

      sparkle.style.left = x + 'px';
      sparkle.style.top = y + 'px';

      if (typeof gsap !== 'undefined') {
        gsap.fromTo(sparkle,
          { opacity: 1, scale: 0 },
          {
            opacity: 0,
            scale: 2,
            duration: 0.8,
            ease: 'power2.out',
            onComplete: () => {
              setTimeout(burst, Math.random() * 2000 + 500);
            }
          }
        );
      }
    }

    setTimeout(burst, Math.random() * 1000);
  }
}
