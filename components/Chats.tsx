import {
  buildEmoteImageUrl,
  ChatClient,
  parseChatMessage,
} from '@twurple/chat';
import Head from 'next/head';
import React, { useEffect, useRef, useState } from 'react';
import Message, { MessageType } from './Message';
import styles from './Chats.module.scss';

// Un overlay tourne des heures : on ne garde que les derniers messages.
const MESSAGES_MAX = 200;

const Chats: React.FC<{ channels: string[] }> = ({ channels }) => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [connected, setConnected] = useState<boolean>(false);
  const bottomRef = useRef<HTMLDivElement>(null);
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
                <img
                  src={buildEmoteImageUrl(part.id, {
                    size: '2.0',
                    animationSettings: 'default',
                    backgroundType: 'light',
                  })}
                  alt={part.name}
                  height={28}
                  width={28}
                />
              </span>
            );
          }
          if (part.type === 'cheer') {
            return <span key={`cheer-${index}`}>{part.name + part.amount}</span>;
          }
          return <span key={`text-${index}`}>{part.text}</span>;
        }
      );

      setMessages((m) =>
        [
          ...m,
          {
            id: msg.id,
            userName: msg.userInfo.displayName,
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
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <main className={styles.feed} role='log'>
      <Head>
        <title>chats | multichat</title>
      </Head>
      {connected || messages.length > 0 ? (
        messages.map((m) => <Message key={m.id} message={m} />)
      ) : (
        <div>Connecting...</div>
      )}
      <div ref={bottomRef} />
    </main>
  );
};

export default Chats;
