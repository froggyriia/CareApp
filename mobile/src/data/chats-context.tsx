import { createContext, useContext, type ReactNode } from 'react';
import { useAuth, type Account } from '@/data/auth-context';
import { useUserState } from '@/data/use-user-state';

export type Message = { id: string; fromMe: boolean; text: string; time: string };

type ChatsContextValue = {
  //key = the other person: caregiverId for a client ('mb'), clientId for a caregiver ('demo-anna').
  //fromMe in a message always means "sent by the client"
  conversations: Record<string, Message[]>;
  sendMessage: (caregiverId: string, text: string) => void; //client side
  replyAsCaregiver: (clientId: string, text: string) => void; //caregiver side, no auto-reply
};

const ChatsContext = createContext<ChatsContextValue | null>(null);

const now = () => new Date().toTimeString().slice(0, 5); // ex : "14:32"

//start conversation for the demo, made for the signed-in user
//TODO Firebase: chats/{clientId_caregiverId}/messages
function demoConversations(me: Account | null): Record<string, Message[]> {
  if (!me) return {};
  const clientFirstName = me.role === 'client' ? me.name.split(' ')[0] : 'Anna';
  const messages: Message[] = [
    { id: '1', fromMe: false, text: `Hi ${clientFirstName}! Thanks for the request, I can come on Tuesday at 10.`, time: '09:12' },
    { id: '2', fromMe: true, text: 'Great! Leo has his medication at 11, the box is in the kitchen.', time: '09:15' },
    { id: '3', fromMe: false, text: 'Noted. I will remind him and mark it in the visit notes.', time: '09:16' },
  ];
  //a client talks with Maria Borg, a caregiver with the demo client Anna
  return me.role === 'client' ? { mb: messages } : { 'demo-anna': messages };
}

export function ChatsProvider({ children }: { children: ReactNode }) {
  const { account } = useAuth();
  //starts again for every account. A late auto-reply after sign out is dropped by useUserState
  const [conversations, setConversations] = useUserState(account?.uid ?? null, () => demoConversations(account));

  const addMessage = (otherId: string, message: Message) =>
    setConversations((prev) => ({ ...prev, [otherId]: [...(prev[otherId] ?? []), message] }));

  const sendMessage = (caregiverId: string, text: string) => {
    addMessage(caregiverId, { id: String(Date.now()), fromMe: true, text, time: now() });
    //false auto-reply from the caregiver after 1.5s in waiting for the real chat (Firebase)
    setTimeout(
      () => addMessage(caregiverId, { id: String(Date.now()), fromMe: false, text: "Thanks for your message, I'll get back to you shortly!", time: now() }),
      1500,
    );
  };

  // message written by the caregiver (shown on the left in the client chat)
  const replyAsCaregiver = (clientId: string, text: string) =>
    addMessage(clientId, {id: String(Date.now()), fromMe: false, text, time: now() });
  return <ChatsContext.Provider value={{ conversations, sendMessage, replyAsCaregiver }}>{children}</ChatsContext.Provider>;
}

export function useChats() {
  const ctx = useContext(ChatsContext);
  if (!ctx) throw new Error('useChats must be used inside ChatsProvider');
  return ctx;
}