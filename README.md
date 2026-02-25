# Sweet Gender Reveals

A full-stack Firebase web application where users purchase virtual cupcakes ($2.99), customize them with a gender (pink/blue), and share via email/WhatsApp/QR code. Recipients scratch the cupcake to reveal the gender with a celebration animation.

## Tech Stack

- **Frontend:** Alpine.js, Three.js, GSAP
- **Backend:** Firebase Cloud Functions (TypeScript)
- **Database:** Firestore
- **Storage:** Firebase Storage (QR codes)
- **Hosting:** Firebase Hosting
- **Payments:** Stripe
- **Email:** SendGrid

## Project Structure

```
sweet-gender-reveals/
├── public/                      # Firebase Hosting root
│   ├── index.html               # SPA entry point
│   ├── css/styles.css           # All styles
│   ├── js/
│   │   ├── app.js               # Alpine.js app + router
│   │   ├── scratch-canvas.js    # Scratch interaction
│   │   ├── cupcake-3d.js        # Three.js cupcake
│   │   ├── confetti.js          # Celebration effects
│   │   └── logo-animation.js    # GSAP logo animation
│   └── assets/
│       ├── logo.svg             # Animated SVG logo
│       ├── cupcake-cover.svg    # Scratch overlay
│       └── cupcake-butter.glb   # 3D model
│
├── functions/                   # Firebase Cloud Functions
│   ├── src/
│   │   ├── index.ts             # Function exports
│   │   ├── createCupcake.ts     # Create cupcake + Stripe checkout
│   │   ├── stripeWebhook.ts     # Handle payments
│   │   ├── getCupcake.ts        # Fetch cupcake data
│   │   ├── revealCupcake.ts     # Mark revealed, return gender
│   │   ├── sendEmail.ts         # SendGrid email
│   │   └── generateQR.ts        # QR code generation
│   ├── package.json
│   └── tsconfig.json
│
├── firebase.json                # Firebase config
├── firestore.rules              # Security rules
├── firestore.indexes.json       # Indexes
└── storage.rules                # Storage security
```

## Setup Instructions

### 1. Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable these services:
   - Authentication (Anonymous)
   - Firestore Database
   - Storage
   - Hosting
   - Functions

3. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

4. Update `.firebaserc` with your project ID

### 2. Stripe Setup

1. Create account at [stripe.com](https://stripe.com)
2. Get your API keys from Dashboard → Developers → API keys
3. Set up webhook endpoint:
   - URL: `https://your-domain.com/api/stripeWebhook`
   - Events: `checkout.session.completed`
4. Copy webhook signing secret

### 3. SendGrid Setup

1. Create account at [sendgrid.com](https://sendgrid.com)
2. Verify sender domain
3. Create API key with Mail Send permission
4. (Optional) Create dynamic email template

### 4. Environment Variables

Set Firebase Functions config:

```bash
firebase functions:config:set \
  stripe.secret_key="sk_live_..." \
  stripe.webhook_secret="whsec_..." \
  sendgrid.api_key="SG...." \
  sendgrid.from_email="noreply@yourdomain.com" \
  sendgrid.template_id="d-..." \
  app.base_url="https://yourdomain.com"
```

Or create `functions/.env` for local development:

```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
SENDGRID_API_KEY=SG....
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_TEMPLATE_ID=d-...
BASE_URL=http://localhost:5000
```

### 5. Install Dependencies

```bash
# Root dependencies
npm install

# Functions dependencies
cd functions
npm install
```

### 6. Build & Deploy

```bash
# Build functions
cd functions
npm run build

# Deploy everything
cd ..
firebase deploy

# Or deploy separately
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

### 7. Local Development

```bash
# Start emulators
npm run serve

# Or manually
firebase emulators:start
```

Access at `http://localhost:5000`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/createCupcake` | POST | Create cupcake, return Stripe checkout URL |
| `/api/stripeWebhook` | POST | Stripe webhook handler |
| `/api/getCupcake/{shortCode}` | GET | Get cupcake data (no gender until revealed) |
| `/api/revealCupcake/{shortCode}` | POST | Reveal cupcake, return gender |

## URLs

| Route | Description |
|-------|-------------|
| `/#/` | Landing page |
| `/#/create` | Purchase form |
| `/#/success/{shortCode}` | Share page after purchase |
| `/#/r/{shortCode}` | Reveal page |
| `/r/{shortCode}` | Direct reveal URL (redirects to hash route) |

## Features

- **Gender Selection:** Pink (girl) or Blue (boy)
- **Personalization:** Custom recipient name, sender name, message
- **Stripe Payments:** Secure $2.99 checkout
- **Email Delivery:** Beautiful HTML email with QR code
- **Share Options:** WhatsApp, SMS, Telegram, Email, QR code
- **Interactive Reveal:** Scratch-to-reveal canvas
- **3D Cupcake:** Three.js rendered with gender color
- **Celebration:** Confetti animation on reveal
- **Rate Limiting:** 10 reveals/min per IP

## Security

- Firestore rules prevent direct writes (admin SDK only)
- Gender is never exposed until reveal API is called
- Rate limiting prevents abuse
- Stripe webhook signature verification
