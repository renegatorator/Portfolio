# 🚀 Rene Krajnc - Portfolio

> A modern, performant, and accessible portfolio website built with Next.js, featuring multilingual support, dark mode, and comprehensive SEO optimization.

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Live Demo:** [renekrajnc.com](https://renekrajnc.com)

---

## ✨ Features

### 🌍 **Internationalization**

- Full multilingual support (English, Slovenian, German)
- Dynamic language switching with next-i18next
- Proper hreflang tags and locale-specific meta tags for SEO
- Separate locale files for UI copy (`common.json`) and email copy (`email.json`)

### ✉️ **Contact & Email**

- The contact send route checks reCAPTCHA v3 on the server before any email is sent
- Resend delivers the inquiry to the site owner and a confirmation email to the submitted address
- Branded React Email templates for the inquiry and the confirmation
- Confirmation emails use fixed text in the submitter's language and do not include the submitted name or message

### 🎨 **Theme System**

- Custom dark/light theme with smooth transitions
- Persistent theme preference (localStorage)
- Material-UI integration with dynamic theme switching
- No flash on page load (SSR-friendly)

### 🔒 **Security & SEO**

- Comprehensive security headers (CSP, HSTS, Permissions-Policy)
- RFC 9116 compliant security.txt
- Robots.txt and XML sitemap with multilingual support
- Canonical URLs, Open Graph metadata, and JSON-LD `Person` / `WebSite` schemas for Google Search entity recognition
- Host-based `www` → apex 308 redirect so all crawler traffic resolves to a single canonical origin
- Perfect score on securityheaders.com

### 📜 **Privacy**

- Privacy page in English, Slovenian, and German
- Cookie notice with one acknowledgment button. It does not load or block scripts, and it has no Reject button
- Theme and the notice flag are stored in the browser (`localStorage` keys `theme` and `cookie-consent-v1`)
- Google reCAPTCHA v3 loads on the contact page whether or not the visitor has acknowledged the notice
- The footer "Cookie preferences" link opens the notice again

### 🎯 **Performance**

- Optimized bundle size with tree shaking
- Image optimization with Next.js Image component
- Code splitting and lazy loading
- Responsive design with mobile-first approach

### 🛠️ **Developer Experience**

- TypeScript for type safety
- ESLint with flat config for code quality
- SCSS modules with centralized responsive design mixins
- Automated sorting of imports
- Hot reload in development

---

## 🏗️ Tech Stack

### **Core**

- **Framework:** [Next.js 16.1.6](https://nextjs.org/) (Pages Router)
- **React:** 19.2.4
- **TypeScript:** 5.7.2
- **Styling:** SCSS Modules + [Material-UI 7.2.0](https://mui.com/)

### **Internationalization**

- [next-i18next 15.4.2](https://github.com/i18next/next-i18next)
- i18next for translation management

### **Forms & Validation**

- [React Hook Form 7.54.2](https://react-hook-form.com/)
- Client-side validation
- Google reCAPTCHA v3 checked on the server inside the contact send route before email is sent

### **Email Delivery**

- [Resend](https://resend.com/) for sending contact and confirmation emails
- [@react-email/components](https://react.email/docs/components) for email templates

### **Code Quality**

- ESLint 9.39.2 (Flat Config)
- Prettier 3.4.2
- TypeScript Strict Mode

### **Deployment**

- [Vercel](https://vercel.com/) (Continuous Deployment)
- Automatic deployments on main branch

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20.9.0 or higher
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/portfolio.git
cd portfolio

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

---

## 📦 Available Scripts

```bash
# Development
npm run dev          # Start dev server with hot reload

# Production
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run tsc          # TypeScript type checking
npm test             # Contact security regression tests
npm run test:smoke   # Playwright smoke tests on a local server
```

`npm test` does not read `.env.local` and does not call Upstash, Google, or Resend. Details are in [tests/contact-security/README.md](tests/contact-security/README.md).

`npm run test:smoke` installs Chromium if needed, builds an allowlisted copy with no environment file, and opens the public pages on that local server. An empty contact submit is not posted. The command does not call Upstash, Resend, reCAPTCHA, or Vercel. The GitHub Actions workflow does not run it yet.

---

## 🗂️ Project Structure

```
portfolio/
├── public/
│   ├── .well-known/
│   │   └── security.txt      # Security contact info
│   ├── locales/              # Translation files
│   │   ├── en/               # common.json + email.json
│   │   ├── sl/               # common.json + email.json
│   │   └── de/               # common.json + email.json
│   ├── robots.txt            # Crawler instructions
│   └── sitemap.xml           # SEO sitemap
├── src/
│   ├── components/
│   │   ├── forms/            # Form components
│   │   ├── layouts/          # Page layouts
│   │   └── UI/               # Reusable UI components
│   ├── emails/               # React Email templates
│   ├── constants/            # App constants
│   ├── context/              # React contexts (Theme, CookieConsent)
│   ├── pages/                # Next.js pages and API routes
│   ├── styles/               # Global styles & mixins
│   └── utils/                # Helper hooks and utilities
├── .env.example              # Environment template
├── next.config.ts            # Next.js configuration
└── tsconfig.json             # TypeScript config
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory:

```env
# Site URL (used for canonical URLs and sitemaps)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Google reCAPTCHA (Contact form)
RECAPTCHA_SITE_KEY=your_recaptcha_site_key
RECAPTCHA_SECRET_KEY=your_recaptcha_secret_key
# Optional: reCAPTCHA v3 score threshold (defaults to 0.5 if omitted/invalid)
RECAPTCHA_MIN_SCORE=0.5
# Comma-separated hostnames reCAPTCHA v3 may report. Local: localhost. Production: renekrajnc.com.
RECAPTCHA_ALLOWED_HOSTNAMES=localhost

# Resend (Contact emails)
RESEND_API_KEY=your_resend_api_key
# Optional: sender identity (must be configured in Resend)
RESEND_FROM_EMAIL=Rene Krajnc <onboarding@resend.dev>
# Optional: sender display name used when RESEND_FROM_EMAIL is only an address
RESEND_FROM_NAME=Rene Info
# Optional: public base URL for assets in emails (do not use localhost)
EMAIL_ASSET_BASE_URL=https://renekrajnc.com

# Contact abuse protection. Mail is not sent until all three are set for that environment.
# One free-tier Upstash Redis primary. These are server-only.
UPSTASH_REDIS_REST_URL=https://your-database.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token
CONTACT_ABUSE_HASH_SECRET=replace-with-a-random-32-byte-secret
```

For production deployment on Vercel:

1. Go to **Project Settings** → **Environment Variables**
2. Add `NEXT_PUBLIC_SITE_URL` with your production domain
3. Add `RECAPTCHA_ALLOWED_HOSTNAMES` as `renekrajnc.com` for production. Local development uses `localhost`. Verification fails closed until a hostname can be evaluated.
4. Add `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `CONTACT_ABUSE_HASH_SECRET` for Production, Preview, and local development. The free tier includes one database. Use that same database in every environment. The route prefixes keys with `production`, `preview`, or `development`, so those counters stay separate. The contact route sends no mail while any of the three is missing.
5. Redeploy the application

---

## 🎨 Styling Architecture

### Responsive Design

Built with a mobile-first approach using centralized breakpoint mixins:

```scss
@use 'styles';

.component {
  // Mobile styles (default)
  padding: 1rem;

  // Tablet and up
  @include mq(sm) {
    padding: 2rem;
  }
}
```

### Theme System

- CSS custom properties for dynamic theming
- Material-UI theme integration
- Smooth transitions between themes
- Persistent user preference

---

## 🌐 Internationalization

### Adding a New Language

1. Create translation file:

   ```bash
   cp public/locales/en/common.json public/locales/fr/common.json
   cp public/locales/en/email.json public/locales/fr/email.json
   ```

2. Update `next-i18next.config.js`:

   ```js
   locales: ['en', 'sl', 'de', 'fr'];
   ```

3. Add locale to sitemap and hreflang tags in `PageHead.tsx`

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com/new)
3. Configure environment variables
4. Deploy automatically on push to main

### Manual Deployment

```bash
npm run build
npm run start
```

The app will be available on port 3000.

---

## 🔒 Security Features

- **Content-Security-Policy:** Prevents XSS attacks
- **Strict-Transport-Security:** Forces HTTPS
- **Permissions-Policy:** Disables unused browser features
- **X-Frame-Options:** Prevents clickjacking
- **Security.txt:** Responsible disclosure contact

Test your deployment: [securityheaders.com](https://securityheaders.com)

---

## 📊 Performance

- **Lighthouse Score:** 95+ across all metrics
- **Bundle Size:** Optimized with code splitting
- **Image Optimization:** WebP/AVIF with responsive sizes
- **TTI:** < 3s on 3G networks

---

## 🤝 Contributing

This is a personal portfolio project, but suggestions and feedback are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Rene Krajnc**

- Website: [renekrajnc.com](https://renekrajnc.com)
- GitHub: [@renegatorator](https://github.com/renegatorator)
- LinkedIn: [Rene Krajnc](https://linkedin.com/in/rene-krajnc)

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Material-UI](https://mui.com/) - React component library
- [Vercel](https://vercel.com/) - Hosting platform
- [next-i18next](https://github.com/i18next/next-i18next) - Internationalization

---

<p align="center">Made with ❤️ by Rene Krajnc</p>
