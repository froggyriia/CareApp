import { createContext, useContext, useState, type ReactNode } from 'react';

export type Message = { id: string; fromMe: boolean; text: string; time: string };

type ChatsContextValue = {
  conversations: Record<string, Message[]>; //key = caregiverId, value = array of messages (e.g. 'mb' for Maria Borg)
  sendMessage: (caregiverId: string, text: string) => void;
  replyAsCaregiver: (caregiverId: string, text: string) => void; //caregiver side no auto-reply
};

const ChatsContext = createContext<ChatsContextValue | null>(null);

const now = () => new Date().toTimeString().slice(0, 5); // ex : "14:32"

//start conversations : 3 messages between Anna and Maria (mb)
const initialConversations: Record<string, Message[]> = {
  mb: [
    { id: '1', fromMe: false, text: 'Hi Anna! Thanks for the request, I can come on Tuesday at 10.', time: '09:12' },
    { id: '2', fromMe: true, text: 'Great! Leo has his medication at 11, the box is in the kitchen.', time: '09:15' },
    { id: '3', fromMe: false, text: 'Noted. I will remind him and mark it in the visit notes.', time: '09:16' },
  ],
};

export function ChatsProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState(initialConversations);

  const addMessage = (caregiverId: string, message: Message) =>
    setConversations((prev) => ({ ...prev, [caregiverId]: [...(prev[caregiverId] ?? []), message] }));

  const sendMessage = (caregiverId: string, text: string) => {
    addMessage(caregiverId, { id: String(Date.now()), fromMe: true, text, time: now() });
    //false auto-reply from the caregiver after 1.5s in waiting for the real chat (Firebase)
    setTimeout(
      () => addMessage(caregiverId, { id: String(Date.now()), fromMe: false, text: "Thanks for your message, I'll get back to you shortly!", time: now() }),
      1500,
    );
  };

  // message written by the caregiver (shown on the left in the client chat)
  const replyAsCaregiver = (caregiverId: string, text: string) =>
    addMessage(caregiverId, {id: String(Date.now()), fromMe: false, text, time: now() });
  return <ChatsContext.Provider value={{ conversations, sendMessage, replyAsCaregiver }}>{children}</ChatsContext.Provider>;
}

export function useChats() {
  const ctx = useContext(ChatsContext);
  if (!ctx) throw new Error('useChats must be used inside ChatsProvider');
  return ctx;
}