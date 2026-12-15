import type { NextPage } from 'next';
import Head from 'next/head';
import React, { useMemo, useSyncExternalStore } from 'react';
import Chats from '../components/Chats';
import styles from './index.module.scss';

// Le site est exporté en statique : une seule page sert toutes les adresses.
// Les chaînes se lisent donc dans l'adresse du navigateur, pas dans le routeur.
const lireChaines = (chemin: string): string[] =>
  chemin
    .split('/')
    .map((segment) => decodeURIComponent(segment).trim().toLowerCase())
    .filter((segment) => /^[a-z0-9_]{1,25}$/.test(segment));

// L'adresse ne change pas sans rechargement : rien à écouter.
const sAbonner = () => () => {};
const lireAdresse = () => window.location.href;
// Pendant l'export statique, aucune adresse n'existe encore.
const adresseAuBuild = () => null;

const Home: NextPage = () => {
  const adresse = useSyncExternalStore(sAbonner, lireAdresse, adresseAuBuild);
  const chaines = useMemo(
    () => (adresse === null ? null : lireChaines(new URL(adresse).pathname)),
    [adresse]
  );
  const exemple =
    adresse === null
      ? '/zerator/mistermv/ponce'
      : `${new URL(adresse).origin}/zerator/mistermv/ponce`;

  // Avant la lecture de l'adresse : rien, pour éviter un éclair de l'accueil.
  if (chaines === null) return null;

  if (chaines.length > 0) return <Chats channels={chaines} />;

  return (
    <main className={styles.page}>
      <Head>
        <title>Multichat</title>
      </Head>
      <h1>MultiChat Twitch</h1>
      <p>
        Enter Twitch usernames in the URL separated by forward slashes to view
        multiple chats at once.
      </p>
      <p>
        ex: <code className={styles.url}>{exemple}</code>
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

export default Home;
