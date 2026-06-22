export interface Friend {
  id: string;
  name: string;
  avatar: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Challenge {
  id: string;
  creatorId: string;
  creatorName: string;
  receiverId: string;
  receiverName: string;
  title: string;
  description: string;
  stake: string; // The wager, e.g. "A cold Brew", "Dinner at Yannick's"
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  creatorProgress: number;
  receiverProgress: number;
  targetValue: number; // e.g. 10, 100
  unit: string; // e.g. 'pushups', 'miles', 'days'
  winnerId: string | null;
  createdAt: string;
  trashTalk: Message[];
}
