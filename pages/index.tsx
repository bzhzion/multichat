import type { NextPage } from 'next';
import Head from 'next/head';
import styles from './index.module.scss';

interface HomeProps {
  url: string;
}

const Home: NextPage<HomeProps> = ({ url }) => {
  return (
    <main className={styles.page}>
      <Head>
        <title>Multichat</title>
      </Head>
      <h1>MultiChat Twitch</h1>
      <p>
        Enter Twitch usernames in the URL separated by forward slashes to
        view multiple chats at once.
      </p>
      <p>
        ex: <code className={styles.url}>{url}</code>
      </p>
      <p>
        <a
          href='https://github.com/painteau/multichat'
          target='_blank'
          rel='noreferrer'
        >
          GitHub
        </a>
      </p>
    </main>
  );
};

Home.getInitialProps = ({ req }) => {
  let url: string;
  if (req?.url) {
    url = `https://${req.headers.host}/painteau/fourmisix/camak`;
  } else {
    url = `${window.location.protocol}//${window.location.hostname}/painteau/fourmisix/camak`;
  }

  return { url };
};

export default Home;
