import createEmotionServer from '@emotion/server/create-instance';
import type { DocumentContext, DocumentInitialProps } from 'next/document';
import { Head, Html, Main, NextScript } from 'next/document';
import React from 'react';

import createEmotionCache from '@/utils/createEmotionCache';
import { themeInitScript } from '@/utils/themeUtils';

const Document = ({ locale }: { locale: string }) => {
  return (
    <Html lang={locale || 'en'} data-theme="dark">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

Document.getInitialProps = async (
  ctx: DocumentContext,
): Promise<DocumentInitialProps & { locale: string }> => {
  const originalRenderPage = ctx.renderPage;
  // Create a fresh Emotion cache per request so styles are isolated.
  const cache = createEmotionCache();
  const { extractCriticalToChunks } = createEmotionServer(cache);

  // Inject the cache into the App so Emotion captures every style rendered
  // during this SSR pass — required for extractCriticalToChunks to work.
  ctx.renderPage = () =>
    originalRenderPage({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      enhanceApp: (App: any) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        function EnhancedApp(props: any) {
          return <App emotionCache={cache} {...props} />;
        },
    });

  const initialProps = await ctx.defaultGetInitialProps(ctx);
  // Extract the critical CSS gathered during the render above.
  const emotionStyles = extractCriticalToChunks(initialProps.html);
  const emotionStyleTags = emotionStyles.styles.map((style) => (
    <style
      data-emotion={`${style.key} ${style.ids.join(' ')}`}
      key={style.key}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: style.css }}
    />
  ));

  return {
    ...initialProps,
    locale: ctx.locale || 'en',
    // Prepend Emotion style tags so they arrive before the page JS executes.
    styles: [...React.Children.toArray(initialProps.styles), ...emotionStyleTags],
  };
};

export default Document;
