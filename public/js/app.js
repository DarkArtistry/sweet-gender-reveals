// ========================================
// Sweet Gender Reveals - Main App
// ========================================

// Detect if running on emulator or production
const isEmulator = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
const API_BASE = isEmulator
  ? 'http://127.0.0.1:5001/sweet-gender-reveals-6032c/us-central1'
  : '/api';

// Main Alpine.js App
function app() {
  return {
    // State
    route: 'home',
    routeParams: {},
    loading: false,
    toast: {
      show: false,
      message: '',
      type: 'success'
    },

    // Create form
    form: {
      gender: null,
      recipientName: '',
      senderName: '',
      customMessage: '',
      recipientEmail: '',
      emailSubject: ''
    },

    // Success page
    revealUrl: '',
    qrCodeUrl: '',

    // Initialize
    init() {
      this.handleRoute();
      window.addEventListener('hashchange', () => this.handleRoute());

      // Initialize logo animation on home page
      this.$watch('route', (value) => {
        if (value === 'home') {
          setTimeout(() => this.animateLogo(), 100);
        }
      });

      // Initial animation if on home
      if (this.route === 'home') {
        setTimeout(() => this.animateLogo(), 100);
      }
    },

    // Hash-based routing
    handleRoute() {
      const hash = window.location.hash.slice(1) || '/';
      const parts = hash.split('/').filter(Boolean);

      if (parts.length === 0 || parts[0] === '') {
        this.route = 'home';
      } else if (parts[0] === 'create') {
        this.route = 'create';
      } else if (parts[0] === 'success' && parts[1]) {
        this.route = 'success';
        this.routeParams.shortCode = parts[1];
        this.loadSuccessData();
      } else if ((parts[0] === 'r' || parts[0] === 'reveal') && parts[1]) {
        this.route = 'reveal';
        this.routeParams.shortCode = parts[1];
      } else {
        this.route = '404';
      }
    },

    // Show toast notification
    showToast(message, type = 'success') {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.show = true;
      setTimeout(() => {
        this.toast.show = false;
      }, 3000);
    },

    // Animate logo on home page
    animateLogo() {
      const logo = document.getElementById('hero-logo');
      if (!logo || typeof gsap === 'undefined') return;

      gsap.fromTo(logo,
        { scale: 0.5, opacity: 0, rotation: -10 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.8,
          ease: 'elastic.out(1, 0.5)'
        }
      );
    },

    // Submit create form
    async submitCreate() {
      // Validate
      if (!this.form.gender) {
        this.showToast('Please select a gender', 'error');
        return;
      }
      if (!this.form.recipientName.trim()) {
        this.showToast('Please enter recipient name', 'error');
        return;
      }
      if (!this.form.senderName.trim()) {
        this.showToast('Please enter your name', 'error');
        return;
      }
      if (!this.form.recipientEmail.trim() || !this.form.recipientEmail.includes('@')) {
        this.showToast('Please enter a valid email', 'error');
        return;
      }

      this.loading = true;

      try {
        const response = await fetch(`${API_BASE}/createCupcake`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            gender: this.form.gender,
            recipientName: this.form.recipientName.trim(),
            senderName: this.form.senderName.trim(),
            customMessage: this.form.customMessage.trim(),
            recipientEmail: this.form.recipientEmail.trim(),
            emailSubject: this.form.emailSubject.trim() || undefined
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to create cupcake');
        }

        // Redirect to Stripe Checkout
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          throw new Error('No checkout URL returned');
        }
      } catch (error) {
        console.error('Error creating cupcake:', error);
        this.showToast(error.message || 'Something went wrong. Please try again.', 'error');
      } finally {
        this.loading = false;
      }
    },

    // Load success page data
    async loadSuccessData() {
      const shortCode = this.routeParams.shortCode;
      if (!shortCode) return;

      // Construct reveal URL
      const baseUrl = window.location.origin;
      this.revealUrl = `${baseUrl}/r/${shortCode}`;

      // Try to fetch cupcake data for QR code
      try {
        const response = await fetch(`${API_BASE}/getCupcake/${shortCode}`);
        if (response.ok) {
          const data = await response.json();
          this.qrCodeUrl = data.qrCodeUrl || '';
        }
      } catch (error) {
        console.error('Error loading cupcake data:', error);
      }
    },

    // Copy link to clipboard
    copyLink() {
      const input = document.getElementById('share-url');
      if (input) {
        input.select();
        document.execCommand('copy');
        this.showToast('Link copied!', 'success');
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(this.revealUrl).then(() => {
          this.showToast('Link copied!', 'success');
        });
      }
    }
  };
}

// Reveal Page Component
function revealPage() {
  return {
    loading: true,
    error: null,
    cupcake: null,
    revealed: false,
    gender: null,
    scratchProgress: 0,
    showCelebration: false,
    scratchController: null,
    cupcake3D: null,

    async initReveal() {
      const shortCode = this.getShortCode();
      if (!shortCode) {
        this.error = 'Invalid reveal link';
        this.loading = false;
        return;
      }

      try {
        // Fetch cupcake data
        const response = await fetch(`${API_BASE}/getCupcake/${shortCode}`);
        const data = await response.json();

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('This cupcake doesn\'t exist');
          } else if (response.status === 402) {
            throw new Error('Payment not completed');
          }
          throw new Error(data.error || 'Failed to load');
        }

        this.cupcake = data;

        // If already revealed, show the result
        if (data.isRevealed && data.gender) {
          this.revealed = true;
          this.gender = data.gender;
        }

        this.loading = false;

        // Initialize interactive elements after DOM updates
        this.$nextTick(() => {
          this.initScratchCanvas();
          this.init3DCupcake();
        });
      } catch (error) {
        console.error('Error loading cupcake:', error);
        this.error = error.message;
        this.loading = false;
      }
    },

    getShortCode() {
      const hash = window.location.hash.slice(1);
      const parts = hash.split('/').filter(Boolean);
      if ((parts[0] === 'r' || parts[0] === 'reveal') && parts[1]) {
        return parts[1].toUpperCase();
      }
      return null;
    },

    initScratchCanvas() {
      if (this.revealed) return;

      const canvas = document.getElementById('scratch-canvas');
      if (!canvas) return;

      this.scratchController = initScratchCanvas(canvas, {
        onProgress: (progress) => {
          this.scratchProgress = progress;
          if (progress >= 60 && !this.revealed) {
            this.doReveal();
          }
        },
        onComplete: () => {
          if (!this.revealed) {
            this.doReveal();
          }
        }
      });
    },

    init3DCupcake() {
      const container = document.getElementById('cupcake-3d');
      if (!container) return;

      // Get gender color if already revealed
      const color = this.revealed ? this.gender : null;

      this.cupcake3D = initCupcake3D(container, color);
    },

    async doReveal() {
      if (this.revealed) return;
      this.revealed = true;

      const shortCode = this.getShortCode();

      try {
        const response = await fetch(`${API_BASE}/revealCupcake/${shortCode}`, {
          method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to reveal');
        }

        this.gender = data.gender;

        // Update 3D cupcake color
        if (this.cupcake3D && this.cupcake3D.setColor) {
          this.cupcake3D.setColor(this.gender);
        }

        // Show celebration
        setTimeout(() => {
          this.showCelebration = true;
          this.triggerConfetti();
        }, 500);
      } catch (error) {
        console.error('Error revealing cupcake:', error);
        // Fallback - just show celebration anyway
        this.showCelebration = true;
        this.triggerConfetti();
      }
    },

    triggerConfetti() {
      const canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;

      const color = this.gender === 'pink' ? '#d63384' : '#0d6efd';
      initConfetti(canvas, color);
    }
  };
}
