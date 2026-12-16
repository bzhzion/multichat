import {
  buildEmoteImageUrl,
  ChatClient,
  parseChatMessage,
} from '@twurple/chat';
import Head from 'next/head';
import React, { useEffect, useState } from 'react';
import { nettoyerTexte } from '../utils/texte';
import Message, { MessageType } from './Message';
import styles from './Chats.module.scss';

// Un overlay tourne des heures : on ne garde que les derniers messages.
const MESSAGES_MAX = 200;

const Chats: React.FC<{ channels: string[] }> = ({ channels }) => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [connected, setConnected] = useState<boolean>(false);
  const cle = channels.join('/');

  // Connexion anonyme au chat Twitch, depuis le navigateur.
  useEffect(() => {
    const chatClient = new ChatClient({ channels: cle.split('/') });

    chatClient.onConnect(() => setConnected(true));
    chatClient.onDisconnect(() => setConnected(false));

    chatClient.onMessage((channel, _user, text, msg) => {
      const content = parseChatMessage(text, msg.emoteOffsets).map(
        (part, index) => {
          if (part.type === 'emote') {
            return (
              <span className='emoteWrapper' key={`${part.id}-${part.position}`}>
                {/* Taille réglée en CSS (1,25 em, jusqu'à 80 px) : l'image 3.0 (112 px) reste nette. */}
                <img
                  src={buildEmoteImageUrl(part.id, {
                    size: '3.0',
                    animationSettings: 'default',
                    backgroundType: 'light',
                  })}
                  alt={part.name}
                  height={112}
                  width={112}
                />
              </span>
            );
          }
          if (part.type === 'cheer') {
            return <span key={`cheer-${index}`}>{part.name + part.amount}</span>;
          }
          return <span key={`text-${index}`}>{nettoyerTexte(part.text)}</span>;
        }
      );

      setMessages((m) =>
        [
          ...m,
          {
            id: msg.id,
            userName: nettoyerTexte(msg.userInfo.displayName),
            channelName: channel,
            content,
          },
        ].slice(-MESSAGES_MAX)
      );
    });

    chatClient.connect();

    return () => {
      chatClient.quit();
    };
  }, [cle]);

  // Faire défiler jusqu'au dernier message une fois qu'il est affiché.
  // Défile la fenêtre seule : scrollIntoView ferait aussi défiler une page qui intègre l'overlay
  // dans une iframe. Sans animation si le système demande moins de mouvement.
  useEffect(() => {
    const sobre = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: sobre ? 'auto' : 'smooth',
    });
  }, [messages]);

  return (
    <main className={styles.feed} role='log'>
      <Head>
        <title>chats | multichat</title>
      </Head>
      {connected || messages.length > 0 ? (
        messages.map((m) => <Message key={m.id} message={m} />)
      ) : (
        <div className={styles.attente}>Connecting...</div>
      )}
    </main>
  );
};

export default Chats;
