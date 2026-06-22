import React, { useState, useEffect } from 'react';
import { createChallenge, subscribeToChallenge, getAllChallenges, resetAllChallenges, FRIENDS } from './services/challengeService';
import ChallengeCard from './components/ChallengeCard';
import { Challenge } from './types';
import { Swords, Flame, Trophy, RotateCcw, Plus, Zap, User, Star, ArrowLeft, Target, Sparkles, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUserId, setCurrentUserId] = useState('user_ryan');
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);
  const [challengeData, setChallengeData] = useState<Challenge | null>(null);
  
  // Master state for all battles
  const [allChallenges, setAllChallenges] = useState<Challenge[]>([]);
  
  // Custom creator form parameters for selected target friend
  const [selectedFriendToChallenge, setSelectedFriendToChallenge] = useState<typeof FRIENDS[0] | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formStake, setFormStake] = useState('🍔 Double Cheeseburger Trio');
  const [formTarget, setFormTarget] = useState(10);
  const [formUnit, setFormUnit] = useState('reps');

  // Load challenges on mount
  useEffect(() => {
    setAllChallenges(getAllChallenges());
  }, []);

  // Sync / Subscribe to the active challenge
  useEffect(() => {
    if (!activeChallengeId) {
      setChallengeData(null);
      return;
    }

    const unsubscribe = subscribeToChallenge(activeChallengeId, (updatedData) => {
      setChallengeData(updatedData);
      // Keep master list updated
      setAllChallenges(getAllChallenges());
    });

    return () => unsubscribe();
  }, [activeChallengeId]);

  const currentUser = FRIENDS.find(f => f.id === currentUserId) || FRIENDS[3]; // Fallback to Ryan

  // Pre-load preset into creator form
  const applyPreset = (presetType: 'water' | 'pushups' | 'nosugar' | 'cardio') => {
    if (presetType === 'water') {
      setFormTitle('🚰 Gallon Water Challenge');
      setFormDesc('Drink at least 3 liters of plain water daily. Keep each other honest!');
      setFormStake('🍵 Custom Ice Brew Matcha Latte');
      setFormTarget(5);
      setFormUnit('days');
    } else if (presetType === 'pushups') {
      setFormTitle('💪 100 Daily Pushup Club');
      setFormDesc('Complete 100 correct form pushups every single day. Full range of motion!');
      setFormStake('🍔 Cheat Meal Combo of Choice');
      setFormTarget(100);
      setFormUnit('pushups');
    } else if (presetType === 'nosugar') {
      setFormTitle('🍩 Strict No-Sweets Week');
      setFormDesc('Zero added sugar, zero soda, zero candies. Only natural fruits allowed!');
      setFormStake('🥗 Fancy Organic Lunch on Me');
      setFormTarget(7);
      setFormUnit('days');
    } else {
      setFormTitle('🏃‍♂️ Midnight Cardio Sprint');
      setFormDesc('Track cumulative cardio runs with GPS. First to hit the mark wins.');
      setFormStake('🍕 Large Double Pepperoni Pizza');
      setFormTarget(15);
      setFormUnit('km');
    }
  };

  // Triggered when submitting the challenge creation modal
  const startNewChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriendToChallenge) return;

    try {
      const customParams = {
        title: formTitle.trim() || `🔥 Duel vs ${selectedFriendToChallenge.name}`,
        description: formDesc.trim() || 'A friendly duel to declare who is truly supreme!',
        stake: formStake.trim() || '🍺 A cold pint for the winner',
        targetValue: Number(formTarget) || 10,
        unit: formUnit.trim() || 'reps',
        trashTalk: [
          {
            id: `msg_sys_${Date.now()}`,
            senderId: 'system',
            senderName: 'SYSTEM BATTLE-BOT',
            text: `⚔️ Challenge created by ${currentUser.name}! Awaiting accept from ${selectedFriendToChallenge.name}.`,
            timestamp: new Date().toISOString()
          }
        ]
      };

      const id = await createChallenge(currentUserId, selectedFriendToChallenge.id, customParams);
      
      // Close modal details
      setSelectedFriendToChallenge(null);
      
      // Open battle page
      setActiveChallengeId(id);
      
      // Refresh list
      setAllChallenges(getAllChallenges());
    } catch (error) {
      console.error("Failed to create challenge:", error);
    }
  };

  // Instantly start challenge using default parameters
  const startInstantChallenge = async (friend: typeof FRIENDS[0]) => {
    try {
      const defaultParams = {
        title: `⚡ Battle vs ${friend.name}`,
        description: `Custom direct battle issued by ${currentUser.name}. Get ready!`,
        stake: '🍔 Spicy Crispy Chicken Burger Combo',
        targetValue: 10,
        unit: 'reps'
      };
      const id = await createChallenge(currentUserId, friend.id, defaultParams);
      setActiveChallengeId(id);
      setAllChallenges(getAllChallenges());
    } catch (error) {
      console.error("Failed to launch instant challenge:", error);
    }
  };

  // Helper: Reset storage to defaults for a clean state
  const handleReset = () => {
    if (window.confirm("Are you sure you want to restore initial seeded bets? This will clean up custom drafts.")) {
      const initial = resetAllChallenges();
      setAllChallenges(initial);
      setActiveChallengeId(null);
    }
  };

  // Filter Friends that the user CAN challenge (all friends except themself)
  const challengeableFriends = FRIENDS.filter(f => f.id !== currentUserId);

  // Filter Battles involving current active profile
  const userBattles = allChallenges.filter(c => c.creatorId === currentUserId || c.receiverId === currentUserId);
  const otherBattles = allChallenges.filter(c => c.creatorId !== currentUserId && c.receiverId !== currentUserId);

  return (
    <div id="app-root" className="min-h-screen bg-[#0C1622] text-[#E2E8F0] select-none flex flex-col font-sans">
      
      {/* 🚀 Sleek Header */}
      <header className="border-b border-[#254463]/60 bg-[#0F1E2D] sticky top-0 z-40 backdrop-blur-md px-4 sm:px-6 py-4 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D9A74A]/10 border-2 border-[#D9A74A] rounded-xl flex items-center justify-center text-[#D9A74A] shadow-lg animate-pulse">
              <Swords size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-black font-display tracking-widest text-[#D9A74A] flex items-center gap-1.5 leading-none">
                BETZ <span className="text-xs bg-[#D9A74A]/20 text-white font-mono px-2 py-0.5 rounded font-medium tracking-normal uppercase">Pro</span>
              </h1>
              <p className="text-xs text-gray-400 font-mono mt-1">THE HOME OF FRIENDLY CHALLENGES</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-center md:justify-end">
            {/* Identity Switcher Dropdown */}
            <div className="bg-[#16283C] border border-[#254463] rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-inner">
              <span className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider">Acting As:</span>
              <div className="relative">
                <select 
                  value={currentUserId}
                  onChange={(e) => {
                    setCurrentUserId(e.target.value);
                    // If we're looking at a challenge, stay looking but identity swaps!
                  }}
                  className="bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer pr-1"
                >
                  {FRIENDS.map(f => (
                    <option key={f.id} value={f.id} className="bg-[#16283C] text-white">
                      {f.avatar} {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reset Factory settings */}
            <button 
              onClick={handleReset}
              className="px-3 py-2 bg-[#254463]/40 hover:bg-rose-950/40 hover:text-rose-400 border border-[#254463] hover:border-rose-900/60 transition-all rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              title="Reset seeded challenges"
            >
              <RotateCcw size={13} />
              <span>Reset State</span>
            </button>
          </div>

        </div>
      </header>

      {/* 🔮 Active User Welcomer */}
      <section className="bg-gradient-to-r from-blue-950/20 via-[#0F1E2D]/80 to-blue-950/20 py-4 px-4 border-b border-[#254463]/30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">{currentUser.avatar}</span>
            <div>
              <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">ACTIVE DUEL-RANK</p>
              <h2 className="text-sm font-semibold text-white">
                Warrior {currentUser.name} <span className="text-[#D9A74A] font-light">({userBattles.filter(b=>b.status==='accepted').length} active fights)</span>
              </h2>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-amber-400 font-mono py-1 px-3 bg-amber-500/5 rounded-full border border-amber-500/10">
            <Star size={13} fill="currentColor" />
            <span>Ready for friendly bets</span>
          </div>
        </div>
      </section>

      {/* 🎪 Main Page Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        
        <AnimatePresence mode="wait">
          {!activeChallengeId ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              
              {/* Left Grid: Friend Challenger & Creator Form */}
              <div className="lg:col-span-5 space-y-6">
                
                {selectedFriendToChallenge ? (
                  /* Custom challenge creator card */
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 bg-[#16283C] border border-[#D9A74A]/40 rounded-2xl shadow-xl space-y-5"
                  >
                    <div className="flex items-center justify-between border-b border-[#254463] pb-3">
                      <span className="text-xs font-mono text-[#D9A74A] font-bold uppercase tracking-widest flex items-center gap-1.5">
                        <Swords size={12} /> CONFIG DUEL RULES
                      </span>
                      <button 
                        onClick={() => setSelectedFriendToChallenge(null)}
                        className="text-gray-400 hover:text-white transition-colors p-1"
                      >
                        <ArrowLeft size={16} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3 bg-[#0F1E2D] p-3 rounded-xl border border-[#254463]">
                      <span className="text-2xl">{selectedFriendToChallenge.avatar}</span>
                      <div>
                        <p className="text-[10px] text-gray-500 font-mono">CHALLENGING OPPONENT</p>
                        <p className="text-sm font-bold text-white">{selectedFriendToChallenge.name}</p>
                      </div>
                    </div>

                    {/* Pre-made Presets */}
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-mono text-gray-400">⚡ QUICK BATTLE PRESETS:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          type="button" 
                          onClick={() => applyPreset('water')}
                          className="px-2 py-1.5 bg-[#0F1E2D] hover:bg-[#254463] text-left text-xs rounded border border-[#254463] transition-colors font-medium flex items-center gap-1 font-sans text-gray-300"
                        >
                          🚰 Water Drink
                        </button>
                        <button 
                          type="button" 
                          onClick={() => applyPreset('pushups')}
                          className="px-2 py-1.5 bg-[#0F1E2D] hover:bg-[#254463] text-left text-xs rounded border border-[#254463] transition-colors font-medium flex items-center gap-1 font-sans text-gray-300"
                        >
                          💪 Pushups Goal
                        </button>
                        <button 
                          type="button" 
                          onClick={() => applyPreset('nosugar')}
                          className="px-2 py-1.5 bg-[#0F1E2D] hover:bg-[#254463] text-left text-xs rounded border border-[#254463] transition-colors font-medium flex items-center gap-1 font-sans text-gray-300"
                        >
                          🍩 Strict No Sugar
                        </button>
                        <button 
                          type="button" 
                          onClick={() => applyPreset('cardio')}
                          className="px-2 py-1.5 bg-[#0F1E2D] hover:bg-[#254463] text-left text-xs rounded border border-[#254463] transition-colors font-medium flex items-center gap-1 font-sans text-gray-300"
                        >
                          🏃‍♂️ Weekend Run
                        </button>
                      </div>
                    </div>

                    {/* Creator Form */}
                    <form onSubmit={startNewChallenge} className="space-y-4">
                      
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Challenge Title</label>
                        <input 
                          type="text" 
                          required
                          value={formTitle}
                          onChange={(e) => setFormTitle(e.target.value)}
                          placeholder="e.g. 📵 Screen Limit under 4h"
                          className="w-full bg-[#0F1E2D] border border-[#254463] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Instructions / Description</label>
                        <textarea 
                          rows={2}
                          value={formDesc}
                          onChange={(e) => setFormDesc(e.target.value)}
                          placeholder="What is the daily target or precise rule?"
                          className="w-full bg-[#0F1E2D] border border-[#254463] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Goal Target Value</label>
                          <input 
                            type="number" 
                            required
                            min={1}
                            value={formTarget}
                            onChange={(e) => setFormTarget(Number(e.target.value))}
                            placeholder="e.g. 5"
                            className="w-full bg-[#0F1E2D] border border-[#254463] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">Target Unit</label>
                          <input 
                            type="text" 
                            required
                            value={formUnit}
                            onChange={(e) => setFormUnit(e.target.value)}
                            placeholder="e.g. days / reps / km"
                            className="w-full bg-[#0F1E2D] border border-[#254463] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1">💰 The Wager / Stake prize</label>
                        <input 
                          type="text" 
                          required
                          value={formStake}
                          onChange={(e) => setFormStake(e.target.value)}
                          placeholder="e.g. 🍻 Craft pint beer"
                          className="w-full bg-[#0F1E2D] border border-[#254463] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors font-medium text-amber-300"
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button 
                          type="button"
                          onClick={() => setSelectedFriendToChallenge(null)}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 text-gray-300 text-xs font-bold font-mono py-3 rounded-xl transition-all"
                        >
                          CANCEL
                        </button>
                        <button 
                          type="submit"
                          className="flex-1 bg-gradient-to-r from-[#D9A74A] to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-900 text-xs font-black font-mono py-3 rounded-xl shadow-lg shadow-amber-500/10 active:scale-95 transition-all text-center uppercase tracking-wide"
                        >
                          🔥 ISSUE CHALLENGE
                        </button>
                      </div>

                    </form>
                  </motion.div>
                ) : (
                  /* Standard Friends selection board */
                  <div className="p-6 bg-[#16283C] border border-[#254463] rounded-2xl shadow-xl">
                    <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Zap size={14} className="text-[#D9A74A]" /> Create Friendly Battle
                    </h3>
                    
                    <p className="text-sm text-gray-300 mb-4 tracking-normal leading-relaxed">
                      Select one of your friends below. You can launch an immediate wager, or fully customize the rules, staked burgers, drinks, and goals!
                    </p>

                    <div className="space-y-3">
                      {challengeableFriends.map(friend => (
                        <div 
                          key={friend.id}
                          className="p-3 bg-[#0F1E2D] border border-[#254463]/80 rounded-xl flex items-center justify-between group hover:border-[#D9A74A]/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-3xl bg-[#16283C] rounded-lg w-12 h-12 flex items-center justify-center border border-[#254463]">
                              {friend.avatar}
                            </span>
                            <div>
                              <p className="text-xs font-mono text-gray-400">FRIEND</p>
                              <p className="text-sm font-bold text-white leading-tight">{friend.name}</p>
                            </div>
                          </div>

                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => {
                                applyPreset('water'); // Default preset load
                                setSelectedFriendToChallenge(friend);
                              }}
                              className="px-2.5 py-1.5 bg-[#254463]/60 hover:bg-[#254463] text-blue-300 rounded-lg text-[10px] font-mono font-bold transition-all uppercase"
                            >
                              Config
                            </button>
                            <button 
                              onClick={() => startInstantChallenge(friend)}
                              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-900 rounded-lg text-[10px] font-black font-mono transition-all uppercase flex items-center gap-1 active:scale-95 shadow-sm"
                            >
                              Instant 🔥
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-blue-950/20 rounded-xl border border-blue-900/40 text-center">
                      <p className="text-[11px] text-gray-400 leading-normal">
                        💡 Want to play out the entire battle? Switch identities above to accept the battle from their screen!
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Right Grid: Ongoing Battles list */}
              <div className="lg:col-span-7 space-y-5">
                
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold font-display tracking-widest text-[#D9A74A] flex items-center gap-2">
                    ⚔️ ACTIVE DUELS BOARD ({userBattles.length})
                  </h3>
                  <span className="text-[10px] text-gray-500 font-mono">
                    {allChallenges.length} total battles
                  </span>
                </div>

                {userBattles.length === 0 ? (
                  <div className="p-12 text-center bg-[#16283C]/40 border border-[#254463]/60 rounded-2xl">
                    <span className="text-4xl mb-2 inline-block animate-pulse">🏜️</span>
                    <h4 className="text-sm font-bold text-white">No duels ongoing right now</h4>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                      Pick a friend on the left to start first. You can also click the "Reset State" button to reload seeded templates!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userBattles.map((b) => {
                      const isCompleted = b.status === 'completed';
                      const isPending = b.status === 'pending';
                      const activeSponsor = FRIENDS.find(f => f.id === b.creatorId);
                      const activeDefender = FRIENDS.find(f => f.id === b.receiverId);
                      
                      return (
                        <div 
                          key={b.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between transition-all bg-[#16283C] ${
                            isCompleted ? 'border-emerald-500/20 hover:border-emerald-500/30 shadow' :
                            isPending ? 'border-indigo-500/10 hover:border-indigo-500/30' :
                            'border-[#254463] hover:border-[#D9A74A]/30'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start mb-2 gap-2">
                              {/* Status Tag */}
                              <span className={`text-[9px] font-bold font-mono tracking-wider uppercase px-2 py-0.5 rounded-full ${
                                isCompleted ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                isPending ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' :
                                'bg-amber-500/10 text-[#D9A74A] border border-amber-500/15'
                              }`}>
                                {b.status}
                              </span>

                              <span className="text-[10px] text-gray-500 font-mono">
                                Stake: {b.stake.split(' ')[0]}
                              </span>
                            </div>

                            <h4 className="font-semibold text-white text-sm line-clamp-1 mb-1">{b.title}</h4>
                            <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-3">{b.description}</p>
                          </div>

                          <div className="border-t border-[#254463]/50 pt-3 space-y-3">
                            <div className="flex items-center justify-between text-xs font-mono text-gray-300">
                              <span>{activeSponsor?.avatar} {b.creatorName}</span>
                              <span className="text-amber-400 font-bold">{b.creatorProgress} vs {b.receiverProgress}</span>
                              <span>{activeDefender?.avatar} {b.receiverName}</span>
                            </div>

                            <button 
                              onClick={() => setActiveChallengeId(b.id)}
                              className={`w-full py-2 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-1.5 ${
                                isCompleted ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' :
                                isPending ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/20' :
                                'bg-[#254463]/80 hover:bg-[#254463] text-gray-200 hover:text-white'
                              }`}
                            >
                              <span>Enter Battle</span>
                              <Swords size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Optional side duel channel viewing if they want to peek on others */}
                {otherBattles.length > 0 && (
                  <div className="mt-8 pt-4 border-t border-[#254463]/40">
                    <h4 className="text-[11px] font-mono text-gray-500 uppercase tracking-widest mb-3">
                      👁️ SPECTATING OTHER FRIEND BATTLES
                    </h4>
                    <div className="space-y-2">
                      {otherBattles.map(ob => (
                        <div 
                          key={ob.id}
                          className="p-3 bg-[#0F1E2D]/40 border border-[#254463]/40 rounded-xl flex items-center justify-between text-xs text-gray-400"
                        >
                          <span className="font-medium line-clamp-1 max-w-[50%] text-gray-300">{ob.title}</span>
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-gray-500 text-[11px] mr-2">
                              {ob.creatorName} ({ob.creatorProgress}) vs {ob.receiverName} ({ob.receiverProgress})
                            </span>
                            <button 
                              onClick={() => setActiveChallengeId(ob.id)}
                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-gray-300 border border-slate-700 font-mono rounded text-[10px]"
                            >
                              Spectate
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

            </motion.div>
          ) : (
            /* Active Duel Arena Detail screen */
            <motion.div 
              key="arena"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setActiveChallengeId(null)}
                  className="px-4 py-2 bg-[#16283C] hover:bg-[#254463] border border-[#254463] text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md text-white"
                >
                  <ArrowLeft size={14} className="text-[#D9A74A]" />
                  <span>Back to Duels Board</span>
                </button>

                <p className="text-xs text-gray-500 font-mono">
                  Lobby ID: <span className="text-gray-400">{activeChallengeId}</span>
                </p>
              </div>

              {/* Robust Challenge Component Card */}
              <ChallengeCard 
                challenge={challengeData} 
                currentUserId={currentUserId} 
              />
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* 🔮 Interactive Sticky Footer Footer */}
      <footer className="mt-auto border-t border-[#254463]/40 py-6 text-center text-xs text-gray-500 font-mono bg-[#0F1E2D]/50">
        <p className="drop-shadow-sm">BETZ Tactical Friendly Battle Simulator • Created under legal friendly terms ⚔️</p>
      </footer>

    </div>
  );
}
