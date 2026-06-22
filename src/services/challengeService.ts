import { Challenge, Message } from '../types';

// Standard friends list
export const FRIENDS = [
  { id: 'user_yannick', name: 'Yannick', avatar: '🦁' },
  { id: 'user_nathanel', name: 'Nathanel', avatar: '🦉' },
  { id: 'user_sam', name: 'Sam', avatar: '🦊' },
  { id: 'user_ryan', name: 'Ryan', avatar: '🐻' }
];

const STORAGE_KEY = 'betz_challenges';

// Simple pub/sub map to trigger live updates in React components
type ChallengeCallback = (challenge: Challenge | null) => void;
const subscribers: Record<string, ChallengeCallback[]> = {};

// Helper to notify all subscribers for a given challenge ID
const notifySubscribers = (challengeId: string, challenge: Challenge | null) => {
  if (subscribers[challengeId]) {
    subscribers[challengeId].forEach(cb => cb(challenge ? { ...challenge } : null));
  }
};

// Seed default challenges if local storage is empty
const getInitialChallenges = (): Challenge[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse challenges from localStorage', e);
    }
  }

  // Seeding high-fidelity friendly bets
  const initial: Challenge[] = [
    {
      id: 'challenge_1',
      creatorId: 'user_yannick',
      creatorName: 'Yannick',
      receiverId: 'user_ryan',
      receiverName: 'Ryan',
      title: '🚰 Gallon Water Challenge',
      description: 'Drink 3 liters of plain water every day for 5 days. No juice, no coffee, pure hydration!',
      stake: '🍵 Gourmet Matcha Latte',
      status: 'accepted',
      creatorProgress: 4,
      receiverProgress: 3,
      targetValue: 5,
      unit: 'days',
      winnerId: null,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      trashTalk: [
        {
          id: 'msg_1',
          senderId: 'user_yannick',
          senderName: 'Yannick',
          text: 'I already finished my 3 liters for today. Your turn, hydrated turtle! 🐢',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'msg_2',
          senderId: 'user_ryan',
          senderName: 'Ryan',
          text: 'Currently on bottle #2. Easy win for me, prepare to buy that matcha! 🍵',
          timestamp: new Date(Date.now() - 1 * 10 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'challenge_2',
      creatorId: 'user_sam',
      creatorName: 'Sam',
      receiverId: 'user_nathanel',
      receiverName: 'Nathanel',
      title: '🏃‍♂️ Weekly 15K Run Sprint',
      description: 'First person to hit 15 kilometers of cumulative running tracked on GPS!',
      stake: '🍕 Double Pepperoni Pizza',
      status: 'pending',
      creatorProgress: 0,
      receiverProgress: 0,
      targetValue: 15,
      unit: 'km',
      winnerId: null,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
      trashTalk: [
        {
          id: 'msg_3',
          senderId: 'user_sam',
          senderName: 'Sam',
          text: 'Lacing up my running shoes right now. You ready to pay for lunch, Nathanel?',
          timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'challenge_3',
      creatorId: 'user_ryan',
      creatorName: 'Ryan',
      receiverId: 'user_nathanel',
      receiverName: 'Nathanel',
      title: '📱 Screen Time < 3 Hours',
      description: 'Keep average daily screen time below 3 hours for the weekend. Honor system!',
      stake: '🍺 Premium Craft Beer Pint',
      status: 'completed',
      creatorProgress: 2, // 2 days under limit
      receiverProgress: 1, // 1 day under limit
      targetValue: 2, // 2 days of weekend
      unit: 'days',
      winnerId: 'user_ryan',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
      trashTalk: [
        {
          id: 'msg_4',
          senderId: 'user_nathanel',
          senderName: 'Nathanel',
          text: 'I check my emails too much, this is basically impossible.',
          timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'msg_5',
          senderId: 'user_ryan',
          senderName: 'Ryan',
          text: 'Gaze into the trees, Nathanel! Put down the screen 🌲',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    }
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
};

// Fetch current in-memory status
export const getAllChallenges = (): Challenge[] => {
  return getInitialChallenges();
};

export const getChallengeById = (id: string): Challenge | null => {
  const challenges = getAllChallenges();
  return challenges.find(c => c.id === id) || null;
};

// Create a new challenge
export const createChallenge = async (creatorId: string, receiverId: string, customParams?: Partial<Challenge>): Promise<string> => {
  const challenges = getAllChallenges();
  
  const creator = FRIENDS.find(f => f.id === creatorId);
  const receiver = FRIENDS.find(f => f.id === receiverId);
  
  const newChallenge: Challenge = {
    id: `challenge_${Date.now()}`,
    creatorId,
    creatorName: creator?.name || 'Ryan',
    receiverId,
    receiverName: receiver?.name || 'Friend',
    title: customParams?.title || '💪 Elite Battle of Wills',
    description: customParams?.description || 'A grand friendly competition of stamina and discipline!',
    stake: customParams?.stake || '🍔 Spicy Chicken Burger Combo',
    status: 'pending',
    creatorProgress: 0,
    receiverProgress: 0,
    targetValue: customParams?.targetValue || 10,
    unit: customParams?.unit || 'reps',
    winnerId: null,
    createdAt: new Date().toISOString(),
    trashTalk: [],
    ...customParams
  };

  challenges.unshift(newChallenge);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(challenges));
  
  return newChallenge.id;
};

// Subscribe to updates for a specific challenge ID (Pub/Sub)
export const subscribeToChallenge = (challengeId: string, callback: ChallengeCallback): () => void => {
  if (!subscribers[challengeId]) {
    subscribers[challengeId] = [];
  }
  subscribers[challengeId].push(callback);
  
  // Immediately send current state
  const current = getChallengeById(challengeId);
  callback(current);

  // Return unsubscribe callback
  return () => {
    subscribers[challengeId] = subscribers[challengeId].filter(cb => cb !== callback);
  };
};

// Update challenge data & notify active subscribers
export const updateChallenge = (updatedChallenge: Challenge) => {
  const challenges = getAllChallenges();
  const idx = challenges.findIndex(c => c.id === updatedChallenge.id);
  if (idx !== -1) {
    challenges[idx] = updatedChallenge;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(challenges));
    notifySubscribers(updatedChallenge.id, updatedChallenge);
  }
};

// Delete or reset all challenges to initial seeded data for effortless testing
export const resetAllChallenges = () => {
  localStorage.removeItem(STORAGE_KEY);
  const initial = getInitialChallenges();
  initial.forEach(c => notifySubscribers(c.id, c));
  return initial;
};
