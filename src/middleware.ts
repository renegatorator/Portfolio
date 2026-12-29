import { NextRequest, NextResponse } from 'next/server';

import { publicProjectsVisible } from '@/constants/publicSite';
import {
  isHostedOnVercel,
  publicPathForDefaultLocaleRedirect,
} from '@/utils/defaultLocaleRedirect';

// Next.js i18n routing serves the default locale (/en) at root (/) — any request
// that reaches /en or /en/* is a duplicate that must be permanently redirected to
// the unprefixed canonical path. This must live in middleware rather than
// next.config.ts redirects() because i18n locale detection runs before that layer,
// so the /en prefix is already matched and served before redirects() can act.
//
// The file sits in src/ because pages live in src/pages. Next only detects
// middleware beside that directory. A copy at the repository root is ignored.
//
// skipProxyUrlNormalize lets middleware see a public /en prefix. Vercel also
// rewrites default-locale pages and public files onto /en, so a /en redirect
// on that host would send / and /images/* back to themselves.
//
// config.matcher only accepts static strings, so it cannot reference DEFAULT_LOCALE
// at build time. Keep the matcher below in sync with src/constants/locales.ts
// if the default locale ever changes.
export const middleware = (request: NextRequest): NextResponse => {
  const { pathname, locale } = request.nextUrl;
  const redirectUrl = request.nextUrl.clone();

  // i18n removes the locale prefix before this runs, so the public German URL
  // /de/impressum arrives as pathname /impressum with locale de. getStaticProps
  // cannot return a redirect while the page is prerendered.
  if (pathname === '/impressum' && locale !== 'de') {
    redirectUrl.pathname = '/legal-notice';
    return NextResponse.redirect(redirectUrl, { status: 308 });
  }

  if (pathname === '/legal-notice' && locale === 'de') {
    redirectUrl.pathname = '/impressum';
    return NextResponse.redirect(redirectUrl, { status: 308 });
  }

  // Locale is already stripped here, so /sl/projects arrives as /projects.
  // Temporary while Projects stays off the public site. See publicProjectsVisible.
  if (!publicProjectsVisible && (pathname === '/projects' || pathname.startsWith('/projects/'))) {
    redirectUrl.pathname = '/';
    redirectUrl.hash = 'experience';
    return NextResponse.redirect(redirectUrl, { status: 307 });
  }

  // i18n prefixes other matchers with a locale, so /en would never match itself.
  // locale: false on those sources keeps the public /en path visible here.
  // Vercel already prefixes the default locale internally, including public files.
  // A /en redirect there would send / and /images/* back to themselves.
  const incomingPath = new URL(request.url).pathname;
  const canonicalPath = publicPathForDefaultLocaleRedirect(
    incomingPath,
    isHostedOnVercel(process.env.VERCEL, request.headers.get('x-vercel-id')),
  );
  if (canonicalPath) {
    redirectUrl.pathname = canonicalPath;
    return NextResponse.redirect(redirectUrl, { status: 308 });
  }

  return NextResponse.next();
};

export const config = {
  // Keep in sync with DEFAULT_LOCALE in src/constants/locales.ts.
  // locale: false stops Next from prefixing these sources, so /en stays visible.
  // A broad matcher is required because an /en source never sees the default-locale prefix.
  matcher: [
    { source: '/', locale: false },
    {
      source: '/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)',
      locale: false,
    },
  ],
};
