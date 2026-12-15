import '../styles/globals.scss';
import type { AppProps } from 'next/app';
import Head from 'next/head';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        {/* Sans initial-scale, Safari iOS dézoome toute la page dès qu'un contenu déborde.
            viewport-fit=cover : le fond passe sous l'encoche, les marges en env(safe-area-*). */}
        <meta
          name='viewport'
          content='width=device-width, initial-scale=1, viewport-fit=cover'
        />
      </Head>
      <Component {...pageProps} />
    </>
  );
}

export default MyApp;
