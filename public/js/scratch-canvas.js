// ========================================
// Scratch Canvas - Interactive scratch-to-reveal
// ========================================

function initScratchCanvas(canvas, options = {}) {
  const ctx = canvas.getContext('2d');
  const { onProgress, onComplete } = options;

  // Set canvas size to match container
  const container = canvas.parentElement;
  const size = Math.min(container.offsetWidth, container.offsetHeight);
  canvas.width = size * 2; // 2x for retina
  canvas.height = size * 2;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';

  let scratching = false;
  const radius = size * 0.08; // Scratch brush size
  let lastProgress = 0;

  // Create cover image
  const coverImage = createCoverImage(canvas.width, canvas.height);

  // Draw cover
  ctx.drawImage(coverImage, 0, 0);

  function getPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function scratch(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Also draw along path for smoother scratching
    if (scratch.lastX !== undefined) {
      const dx = x - scratch.lastX;
      const dy = y - scratch.lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const steps = Math.ceil(dist / (radius / 2));

      for (let i = 1; i < steps; i++) {
        const px = scratch.lastX + (dx * i / steps);
        const py = scratch.lastY + (dy * i / steps);
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    scratch.lastX = x;
    scratch.lastY = y;

    // Calculate progress
    checkProgress();
  }

  function checkProgress() {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;
    const total = pixels.length / 4;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 128) {
        transparent++;
      }
    }

    const progress = (transparent / total) * 100;

    if (progress !== lastProgress) {
      lastProgress = progress;
      if (onProgress) {
        onProgress(progress);
      }

      if (progress >= 60 && onComplete) {
        onComplete();
      }
    }
  }

  // Mouse events
  canvas.addEventListener('mousedown', (e) => {
    scratching = true;
    const p = getPos(e.clientX, e.clientY);
    scratch(p.x, p.y);
  });

  window.addEventListener('mouseup', () => {
    scratching = false;
    scratch.lastX = undefined;
    scratch.lastY = undefined;
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!scratching) return;
    const p = getPos(e.clientX, e.clientY);
    scratch(p.x, p.y);
  });

  // Touch events
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    scratching = true;
    const t = e.touches[0];
    const p = getPos(t.clientX, t.clientY);
    scratch(p.x, p.y);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const t = e.touches[0];
    const p = getPos(t.clientX, t.clientY);
    scratch(p.x, p.y);
  }, { passive: false });

  window.addEventListener('touchend', () => {
    scratching = false;
    scratch.lastX = undefined;
    scratch.lastY = undefined;
  });

  return {
    reset: () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(coverImage, 0, 0);
      lastProgress = 0;
    },
    reveal: () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (onComplete) onComplete();
    }
  };
}

// Create the cover image (frosting/scratch overlay)
function createCoverImage(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background gradient (pastel mystery color)
  const gradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, width / 2
  );
  gradient.addColorStop(0, '#f8e1ef');
  gradient.addColorStop(0.5, '#e8d4f0');
  gradient.addColorStop(1, '#d4e1f5');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add sparkle pattern
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 4 + 2;
    drawSparkle(ctx, x, y, size);
  }

  // Add "?" pattern
  ctx.font = `bold ${width * 0.3}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillText('?', width / 2, height / 2);

  // Add border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  return canvas;
}

function drawSparkle(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);

  // Four-point star
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI / 2);
    const innerAngle = angle + Math.PI / 4;

    if (i === 0) {
      ctx.moveTo(Math.cos(angle) * size, Math.sin(angle) * size);
    } else {
      ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
    }
    ctx.lineTo(Math.cos(innerAngle) * size * 0.3, Math.sin(innerAngle) * size * 0.3);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
