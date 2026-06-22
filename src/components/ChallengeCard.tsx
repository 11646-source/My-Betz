import React, { useState, useRef, useEffect } from 'react';
import { Challenge, Message } from '../types';
import { updateChallenge, FRIENDS } from '../services/challengeService';
import { Trophy, MessageSquare, Send, CheckCircle2, XCircle, Flame, Target, Star, RefreshCw, Sparkles, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChallengeCardProps {
  challenge: Challenge | null;
  currentUserId: string;
}

export default function ChallengeCard({ challenge, currentUserId }: ChallengeCardProps) {
  const [chatMessage, setChatMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat to bottom when a new message highlights
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [challenge?.trashTalk?.length]);

  if (!challenge) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#16283C] border border-[#254463] rounded-xl text-center">
        <Loader />
        <p className="mt-4 text-gray-400 font-mono text-sm">Waiting for tactical transmission...</p>
      </div>
    );
  }

  const isCreator = challenge.creatorId === currentUserId;
  const isReceiver = challenge.receiverId === currentUserId;
  const activeUserFriend = FRIENDS.find(f => f.id === currentUserId);

  // Quick action: Accept challenge
  const handleAccept = () => {
    const updated: Challenge = {
      ...challenge,
      status: 'accepted'
    };
    // Inject a system chat message about starting the battle!
    updated.trashTalk.push({
      id: `msg_sys_${Date.now()}`,
      senderId: 'system',
      senderName: 'SYSTEM BATTLE-BOT',
      text: `⚔️ The challenge has been ACCEPTED! The battle has officially begun. Let the best warrior win!`,
      timestamp: new Date().toISOString()
    });
    updateChallenge(updated);
  };

  // Quick action: Decline challenge
  const handleDecline = () => {
    const updated: Challenge = {
      ...challenge,
      status: 'declined'
    };
    updateChallenge(updated);
  };

  // Quick action: Increment progress
  const adjustProgress = (userId: string, amount: number) => {
    const isTargetUserCreator = challenge.creatorId === userId;
    let oldProgress = isTargetUserCreator ? challenge.creatorProgress : challenge.receiverProgress;
    let newProgress = Math.min(Math.max(0, oldProgress + amount), challenge.targetValue);

    const updated: Challenge = { ...challenge };
    if (isTargetUserCreator) {
      updated.creatorProgress = newProgress;
    } else {
      updated.receiverProgress = newProgress;
    }

    // Auto-resolve if someone hits the threshold
    if (newProgress >= challenge.targetValue && challenge.status === 'accepted') {
      updated.status = 'completed';
      updated.winnerId = userId;
      const winnerName = isTargetUserCreator ? challenge.creatorName : challenge.receiverName;
      updated.trashTalk.push({
        id: `msg_sys_${Date.now()}`,
        senderId: 'system',
        senderName: 'SYSTEM BATTLE-BOT',
        text: `🏆 WINNER DECLARED! ${winnerName.toUpperCase()} has reached the goal of ${challenge.targetValue} ${challenge.unit}! Hand over the stake: ${challenge.stake}! 💳🔥`,
        timestamp: new Date().toISOString()
      });
    }

    updateChallenge(updated);
  };

  // Quick action: Manually Declare Winner
  const selectWinner = (winnerId: string) => {
    const winnerName = FRIENDS.find(f => f.id === winnerId)?.name || 'Someone';
    const updated: Challenge = {
      ...challenge,
      status: 'completed',
      winnerId
    };
    updated.trashTalk.push({
      id: `msg_sys_${Date.now()}`,
      senderId: 'system',
      senderName: 'SYSTEM BATTLE-BOT',
      text: `🏆 VICTORY DECLARED! ${winnerName.toUpperCase()} was crowned the champion for this battle. Stake claimed: ${challenge.stake}! 🍕✨`,
      timestamp: new Date().toISOString()
    });
    updateChallenge(updated);
  };

  // Quick action: Post custom trash talk
  const postChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      senderId: currentUserId,
      senderName: activeUserFriend?.name || 'Ryan',
      text: chatMessage.trim(),
      timestamp: new Date().toISOString()
    };

    const updated: Challenge = {
      ...challenge,
      trashTalk: [...challenge.trashTalk, newMessage]
    };

    updateChallenge(updated);
    setChatMessage('');
  };

  // Utility to render progress percentage
  const getProgressPct = (val: number, max: number) => {
    return Math.min(100, Math.round((val / max) * 100));
  };

  return (
    <motion.div 
      id="challenge-card-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="w-full bg-[#16283C] border border-[#254463] rounded-2xl overflow-hidden shadow-2xl relative"
    >
      {/* Decorative Gold Header Underlay */}
      <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-teal-500 via-[#D9A74A] to-amber-500" />

      {/* Top Header Information */}
      <div className="p-6 pb-4 border-b border-[#254463]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-[#254463] text-xs font-mono font-bold uppercase tracking-wider rounded-full text-[#D9A74A] flex items-center gap-1.5 shadow-sm">
              <Flame size={12} className="text-amber-500 animate-pulse" />
              Friendly Bet
            </span>
            <span className={`px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider rounded-full shadow-sm text-white ${
              challenge.status === 'completed' ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-500/30' :
              challenge.status === 'accepted' ? 'bg-amber-600/20 text-amber-300 border border-amber-500/20' :
              challenge.status === 'declined' ? 'bg-rose-600/20 text-rose-400 border border-rose-500/20' :
              'bg-[#254463] text-blue-300'
            }`}>
              {challenge.status}
            </span>
          </div>
          <p className="text-xs text-gray-500 font-mono">
            Created {new Date(challenge.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Title & Description */}
        <div className="mt-4">
          <h2 id="challenge-card-title" className="text-2xl font-bold font-sans tracking-tight text-white mb-2 flex items-center gap-2">
            {challenge.title}
          </h2>
          <p className="text-sm text-gray-300 font-sans leading-relaxed">
            {challenge.description}
          </p>
        </div>

        {/* Wager Stake Board */}
        <div className="mt-4 p-3 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-amber-600/30 rounded-lg flex items-center justify-center shadow-inner border border-amber-500/30 text-amber-400">
              <Trophy size={20} className="drop-shadow-[0_0_8px_rgba(217,167,74,0.4)]" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-[#D9A74A] uppercase tracking-widest font-bold">THE HIGHEST STAKE</p>
              <p className="text-sm font-semibold text-white drop-shadow-sm">{challenge.stake}</p>
            </div>
          </div>
          <span className="text-2xl font-bold">🔥</span>
        </div>
      </div>

      {/* Duelists Progress Board */}
      <div className="p-6 bg-[#0F1E2D]/50 border-b border-[#254463] space-y-6">
        <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">DUEL PROGRESS ({challenge.unit})</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Creator Progress */}
          <div className="p-4 bg-[#16283C] border border-[#254463]/80 rounded-xl shadow-sm relative overflow-hidden group">
            {challenge.winnerId === challenge.creatorId && (
              <div className="absolute top-2 right-2 bg-amber-400 text-slate-900 font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 tracking-wider shadow">
                <Sparkles size={10} /> WINNER
              </div>
            )}
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white flex items-center gap-2">
                <span className="text-xl">🦁</span>
                {challenge.creatorName}
                {challenge.creatorId === currentUserId && <span className="text-xs text-blue-400 font-mono">(You)</span>}
              </span>
              <span className="text-lg font-mono font-bold text-amber-300 bg-[#0F1E2D] px-2 py-0.5 rounded border border-[#254463]">
                {challenge.creatorProgress} <span className="text-xs text-gray-400 font-normal">/ {challenge.targetValue}</span>
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="h-3 bg-[#0F1E2D] rounded-full overflow-hidden border border-[#254463]">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-[#D9A74A]"
                initial={{ width: 0 }}
                animate={{ width: `${getProgressPct(challenge.creatorProgress, challenge.targetValue)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>

            {/* Adjustments (Active if accepted/owner has privilege) */}
            {challenge.status === 'accepted' && (
              <div className="mt-3 flex items-center justify-end gap-2">
                <span className="text-[10px] text-gray-400 mr-auto font-mono">Adjust reps:</span>
                <button 
                  onClick={() => adjustProgress(challenge.creatorId, -1)}
                  className="px-2.5 py-1 bg-[#254463] hover:bg-[#325b84] text-gray-300 rounded text-xs font-mono font-bold border border-[#254463] active:scale-95 transition-all"
                >
                  -1
                </button>
                <button 
                  onClick={() => adjustProgress(challenge.creatorId, 1)}
                  className="px-3 py-1 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white rounded text-xs font-mono font-bold shadow-sm active:scale-95 transition-all"
                >
                  +1
                </button>
              </div>
            )}
          </div>

          {/* Receiver Progress */}
          <div className="p-4 bg-[#16283C] border border-[#254463]/80 rounded-xl shadow-sm relative overflow-hidden group">
            {challenge.winnerId === challenge.receiverId && (
              <div className="absolute top-2 right-2 bg-amber-400 text-slate-900 font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 tracking-wider shadow">
                <Sparkles size={10} /> WINNER
              </div>
            )}
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white flex items-center gap-2">
                <span className="text-xl">🦉</span>
                {challenge.receiverName}
                {challenge.receiverId === currentUserId && <span className="text-xs text-blue-400 font-mono">(You)</span>}
              </span>
              <span className="text-lg font-mono font-bold text-amber-300 bg-[#0F1E2D] px-2 py-0.5 rounded border border-[#254463]">
                {challenge.receiverProgress} <span className="text-xs text-gray-400 font-normal">/ {challenge.targetValue}</span>
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-3 bg-[#0F1E2D] rounded-full overflow-hidden border border-[#254463]">
              <motion.div 
                className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-[#D9A74A]"
                initial={{ width: 0 }}
                animate={{ width: `${getProgressPct(challenge.receiverProgress, challenge.targetValue)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>

            {/* Adjustments (Active if accepted/owner has privilege) */}
            {challenge.status === 'accepted' && (
              <div className="mt-3 flex items-center justify-end gap-2">
                <span className="text-[10px] text-gray-400 mr-auto font-mono">Adjust reps:</span>
                <button 
                  onClick={() => adjustProgress(challenge.receiverId, -1)}
                  className="px-2.5 py-1 bg-[#254463] hover:bg-[#325b84] text-gray-300 rounded text-xs font-mono font-bold border border-[#254463] active:scale-95 transition-all"
                >
                  -1
                </button>
                <button 
                  onClick={() => adjustProgress(challenge.receiverId, 1)}
                  className="px-3 py-1 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white rounded text-xs font-mono font-bold shadow-sm active:scale-95 transition-all"
                >
                  +1
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Reciprocity Controls for Pending/Pending Received */}
        {challenge.status === 'pending' && (
          <div className="p-4 bg-orange-600/10 border border-orange-500/30 rounded-xl">
            {isReceiver ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl animate-bounce">⚡</span>
                  <div>
                    <h4 className="text-sm font-semibold text-white">Yikes, you've been challenged!</h4>
                    <p className="text-xs text-gray-300">Will you accept this wager or run away?</p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button 
                    onClick={handleDecline}
                    className="flex-1 sm:flex-none px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold font-mono uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <XCircle size={15} /> Coward Out
                  </button>
                  <button 
                    onClick={handleAccept}
                    className="flex-1 sm:flex-none px-5 py-2 bg-gradient-to-r from-[#D9A74A] to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-900 text-xs font-black font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-500/20 active:scale-95"
                  >
                    <CheckCircle2 size={15} /> Accept Battle
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold text-amber-300">Waiting for {challenge.receiverName} to accept...</h4>
                  <p className="text-xs text-gray-400">They can review stakes & decide shortly.</p>
                </div>
                <div className="bg-[#16283C] px-3 py-1.5 rounded-lg border border-[#254463] text-[11px] text-blue-300 flex items-center gap-1">
                  <UserCheck size={12} />
                  <span>Tip: Toggle active duelist to Accept/Decline!</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Manual declaration controls if challenge is running */}
        {challenge.status === 'accepted' && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-blue-950/20 border border-blue-900/30 rounded-xl">
            <span className="text-xs text-blue-300 font-mono flex items-center gap-1">
              <Target size={14} className="text-[#D9A74A]" /> Ready to declare?
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => selectWinner(challenge.creatorId)}
                className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 rounded text-xs font-bold text-amber-300 transition-colors"
              >
                🏆 {challenge.creatorName} Won
              </button>
              <button 
                onClick={() => selectWinner(challenge.receiverId)}
                className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 rounded text-xs font-bold text-amber-300 transition-colors"
              >
                🏆 {challenge.receiverName} Won
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Friendly Trash Talk Area (Perfect real-time simulator) */}
      <div className="bg-[#101F30] p-6 flex flex-col h-[320px]">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={16} className="text-amber-400" />
          <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Trash Talk Channel</h3>
          <span className="text-[10px] bg-red-950/80 text-rose-400 border border-rose-900 px-2 py-0.5 rounded-full uppercase tracking-wider font-mono font-bold animate-pulse ml-auto">
            LIVE DISCORDIA
          </span>
        </div>

        {/* Message Feeds */}
        <div className="flex-1 overflow-y-auto mb-4 pr-1 space-y-3 scrollbar-thin">
          <AnimatePresence initial={false}>
            {challenge.trashTalk.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <span className="text-2xl mb-1">🤐</span>
                <p className="text-xs text-gray-500 font-sans">Silence fills the battlefield. Send the first jab!</p>
              </div>
            ) : (
              challenge.trashTalk.map((msg) => {
                const isSys = msg.senderId === 'system';
                const isMe = msg.senderId === currentUserId;
                return (
                  <motion.div 
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.9, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`flex flex-col ${isSys ? 'items-center' : isMe ? 'items-end' : 'items-start'}`}
                  >
                    {!isSys && (
                      <span className="text-[10px] text-gray-500 font-mono mb-0.5 mb-[1px] px-1">
                        {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}

                    <div className={`p-2.5 rounded-xl max-w-[85%] text-xs font-sans leading-relaxed ${
                      isSys ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20 text-center font-mono py-1.5 rounded-lg' :
                      isMe ? 'bg-gradient-to-r from-blue-700 to-indigo-700 text-white rounded-tr-none' :
                      'bg-[#1c3047] text-gray-200 border border-[#254463]/60 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={postChatMessage} className="flex gap-2">
          <input 
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="Type your strategic trash talk..."
            className="flex-1 bg-[#16283C] text-xs text-white placeholder-gray-500 px-4 py-2.5 rounded-xl border border-[#254463] focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-all font-sans"
          />
          <button 
            type="submit"
            className="w-10 h-10 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl flex items-center justify-center transition-colors active:scale-95 shadow"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </motion.div>
  );
}

function Loader() {
  return (
    <div className="flex items-center justify-center space-x-1.5 my-3">
      <div className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );
}
