import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Trash2, Moon, Sun, Flame, Trophy, Star, Target, Calendar,
  TrendingUp, Crown, Sparkles, Check, ChevronLeft, ChevronRight,
  Gift, Lock, Copy, Gem, Coffee, Book, Dumbbell, Brain, Droplets,
  Code, Globe, Timer, Pill, Activity, Music, Heart, Send, X,
  CheckCircle, Bike, GraduationCap, Apple, Cigarette, Eye,
  Smartphone, Home, Briefcase, Clock, Zap, Award, Users, Diamond
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';

// ==================== CONSTANTS ====================
const FREE_HABIT_LIMIT = 3;
const STANDARD_HABIT_LIMIT = 6;
const PREMIUM_HABIT_LIMIT = 15;
const STANDARD_PRICE = 5000;
const PREMIUM_PRICE = 10000;
const REFERRAL_BONUS = 1000;
const REFERRAL_STANDARD = 20;
const REFERRAL_PREMIUM = 40;
const BASE_STARS = 100;

// Streak multipliers
const getStreakMultiplier = (streak) => {
  if (streak >= 30) return 2.0;
  if (streak >= 15) return 1.5;
  if (streak >= 7) return 1.3;
  if (streak >= 3) return 1.1;
  return 1.0;
};

// Plan multipliers
const getPlanMultiplier = (plan) => {
  if (plan === 'premium') return 1.5;
  if (plan === 'standard') return 1.2;
  return 1.0;
};

// Themes - 3 free, 2 standard, 2 premium
const themes = {
  midnight: {
    id: 'midnight',
    name: "Midnight",
    emoji: "🌙",
    colors: ['#0f0c29', '#302b63', '#24243e'],
    plan: 'free'
  },
  ocean: {
    id: 'ocean',
    name: "Ocean",
    emoji: "🌊",
    colors: ['#0f2027', '#203a43', '#2c5364'],
    plan: 'free'
  },
  forest: {
    id: 'forest',
    name: "Forest",
    emoji: "🌲",
    colors: ['#0a1612', '#1a2f1a', '#0d2818'],
    plan: 'free'
  },
  sunset: {
    id: 'sunset',
    name: "Sunset",
    emoji: "🌅",
    colors: ['#1a1a2e', '#16213e', '#0f3460'],
    plan: 'standard'
  },
  rose: {
    id: 'rose',
    name: "Rose",
    emoji: "🌸",
    colors: ['#1a0a14', '#2d1f2d', '#1a1625'],
    plan: 'standard'
  },
  aurora: {
    id: 'aurora',
    name: "Aurora",
    emoji: "✨",
    colors: ['#0d0d1a', '#1a0d2e', '#0d1a2e'],
    plan: 'premium'
  },
  royal: {
    id: 'royal',
    name: "Royal",
    emoji: "👑",
    colors: ['#1a1506', '#2d2410', '#1a1a0a'],
    plan: 'premium'
  }
};

// Habit icons
const habitIcons = {
  dumbbell: { icon: Dumbbell, label: "Sport", color: "#ef4444" },
  book: { icon: Book, label: "Kitob", color: "#8b5cf6" },
  brain: { icon: Brain, label: "O'rganish", color: "#ec4899" },
  droplets: { icon: Droplets, label: "Suv", color: "#06b6d4" },
  code: { icon: Code, label: "Kod", color: "#10b981" },
  globe: { icon: Globe, label: "Til", color: "#f59e0b" },
  coffee: { icon: Coffee, label: "Qahva", color: "#78716c" },
  timer: { icon: Timer, label: "Vaqt", color: "#6366f1" },
  pill: { icon: Pill, label: "Vitamin", color: "#14b8a6" },
  activity: { icon: Activity, label: "Faollik", color: "#f43f5e" },
  music: { icon: Music, label: "Musiqa", color: "#a855f7" },
  bike: { icon: Bike, label: "Yugurish", color: "#22c55e" },
  graduation: { icon: GraduationCap, label: "Ta'lim", color: "#3b82f6" },
  moon: { icon: Moon, label: "Uyqu", color: "#6366f1" },
  sun: { icon: Sun, label: "Ertalab", color: "#eab308" },
  heart: { icon: Heart, label: "Salomatlik", color: "#ef4444" },
  apple: { icon: Apple, label: "Ovqat", color: "#22c55e" },
  cigarette: { icon: Cigarette, label: "Chekmaslik", color: "#64748b" },
  smartphone: { icon: Smartphone, label: "Telefon", color: "#0ea5e9" },
  home: { icon: Home, label: "Uy", color: "#f97316" },
  briefcase: { icon: Briefcase, label: "Ish", color: "#6366f1" }
};

// ==================== MAIN COMPONENT ====================
export default function HabitTrackerApp() {
  // Core State
  const [view, setView] = useState('main');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [habits, setHabits] = useState([]);
  const [habitName, setHabitName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('dumbbell');
  const [trackerData, setTrackerData] = useState({});
  const [sleepData, setSleepData] = useState({});

  // User State
  const [userPlan, setUserPlan] = useState('free'); // 'free', 'standard', 'premium'
  const [stars, setStars] = useState(0);
  const [referralCode] = useState('HT' + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [referralCount, setReferralCount] = useState(0);
  const [currentTheme, setCurrentTheme] = useState('midnight');

  // UI State
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [showReferral, setShowReferral] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [showPlanDetails, setShowPlanDetails] = useState(null);
  const [celebrating, setCelebrating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fake leaderboard
  const [leaderboard] = useState([
    { name: "Aziz", stars: 45200, streak: 45, plan: 'premium', avatar: "🦁" },
    { name: "Madina", stars: 38500, streak: 38, plan: 'premium', avatar: "🦋" },
    { name: "Sardor", stars: 32100, streak: 32, plan: 'standard', avatar: "🐺" },
    { name: "Nilufar", stars: 28000, streak: 28, plan: 'premium', avatar: "🌸" },
    { name: "Bekzod", stars: 22500, streak: 22, plan: 'standard', avatar: "🦅" },
    { name: "Gulnora", stars: 18200, streak: 18, plan: 'free', avatar: "🌺" },
    { name: "Jamshid", stars: 15100, streak: 15, plan: 'standard', avatar: "🐯" },
    { name: "Kamola", stars: 12800, streak: 12, plan: 'free', avatar: "🦄" }
  ]);

  // Derived values
  const theme = themes[currentTheme];
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const months = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
  const weekDays = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;
  const todayDate = today.getDate();

  const habitLimit = userPlan === 'premium' ? PREMIUM_HABIT_LIMIT : userPlan === 'standard' ? STANDARD_HABIT_LIMIT : FREE_HABIT_LIMIT;

  // ==================== EFFECTS ====================
  useEffect(() => { loadData(); }, []);
  useEffect(() => { loadMonthData(); }, [currentMonth, currentYear]);

  // ==================== DATA FUNCTIONS ====================
  const loadData = async () => {
    try {
      const result = await window.storage.get('habit-tracker-global');
      if (result) {
        const d = JSON.parse(result.value);
        setStars(d.stars || 0);
        setCurrentTheme(d.theme || 'midnight');
        setUserPlan(d.userPlan || 'free');
        setHabits(d.habits || []);
        setReferralCount(d.referralCount || 0);
      }
    } catch (e) { console.log('New user'); }
  };

  const loadMonthData = async () => {
    try {
      const result = await window.storage.get(`habit-tracker-${currentYear}-${currentMonth}`);
      if (result) {
        const d = JSON.parse(result.value);
        setTrackerData(d.tracker || {});
        setSleepData(d.sleep || {});
      } else {
        setTrackerData({});
        setSleepData({});
      }
    } catch (e) { console.log('New month'); }
  };

  const saveGlobal = async (updates = {}) => {
    const data = { stars, theme: currentTheme, userPlan, habits, referralCount, ...updates };
    try { await window.storage.set('habit-tracker-global', JSON.stringify(data)); } catch (e) { }
  };

  const saveMonth = async (tracker, sleep) => {
    try { await window.storage.set(`habit-tracker-${currentYear}-${currentMonth}`, JSON.stringify({ tracker, sleep })); } catch (e) { }
  };

  // ==================== HABIT FUNCTIONS ====================
  const addHabit = () => {
    if (habits.length >= habitLimit) {
      setShowPlans(true);
      return;
    }
    if (!habitName.trim()) return;
    
    const iconData = habitIcons[selectedIcon];
    const newHabit = {
      id: Date.now(),
      name: habitName,
      icon: selectedIcon,
      color: iconData.color,
      createdAt: new Date().toISOString()
    };
    const newHabits = [...habits, newHabit];
    setHabits(newHabits);
    saveGlobal({ habits: newHabits });
    setHabitName('');
    setShowAddHabit(false);
  };

  const deleteHabit = (id) => {
    const newHabits = habits.filter(h => h.id !== id);
    setHabits(newHabits);
    saveGlobal({ habits: newHabits });
  };

  const toggleHabit = (habitId, day) => {
    const key = `${habitId}-${day}`;
    const wasChecked = trackerData[key];
    const newTracker = { ...trackerData, [key]: !wasChecked };
    setTrackerData(newTracker);
    saveMonth(newTracker, sleepData);

    if (!wasChecked) {
      // Calculate stars
      const streak = getHabitStreak(habitId) + 1;
      const streakMultiplier = getStreakMultiplier(streak);
      const planMultiplier = getPlanMultiplier(userPlan);
      const earnedStars = Math.floor(BASE_STARS * streakMultiplier * planMultiplier);
      
      const newStars = stars + earnedStars;
      setStars(newStars);
      saveGlobal({ stars: newStars });
      
      // Check all completed
      if (habits.every(h => newTracker[`${h.id}-${day}`]) && habits.length > 0) {
        triggerCelebration();
      }
    }
  };

  const setSleep = (day, hours) => {
    const newSleep = { ...sleepData, [day]: hours };
    setSleepData(newSleep);
    saveMonth(trackerData, newSleep);
  };

  // ==================== UTILITY FUNCTIONS ====================
  const getHabitStreak = (habitId) => {
    let streak = 0;
    for (let i = todayDate; i >= 1; i--) {
      if (trackerData[`${habitId}-${i}`]) streak++;
      else break;
    }
    return streak;
  };

  const getTodayProgress = () => {
    if (habits.length === 0) return 0;
    return Math.round((habits.filter(h => trackerData[`${h.id}-${todayDate}`]).length / habits.length) * 100);
  };

  const getWeeklyProgress = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const day = todayDate - i;
      if (day < 1) continue;
      const completed = habits.filter(h => trackerData[`${h.id}-${day}`]).length;
      data.push({
        day: day,
        rate: habits.length ? Math.round((completed / habits.length) * 100) : 0
      });
    }
    return data;
  };

  const getMonthlyProgress = () => {
    const data = [];
    const weeksInMonth = Math.ceil(daysInMonth / 7);
    for (let week = 0; week < weeksInMonth; week++) {
      let weekTotal = 0;
      let weekDays = 0;
      for (let d = 1; d <= 7; d++) {
        const day = week * 7 + d;
        if (day > daysInMonth) break;
        if (isCurrentMonth && day > todayDate) break;
        weekDays++;
        const completed = habits.filter(h => trackerData[`${h.id}-${day}`]).length;
        weekTotal += habits.length ? (completed / habits.length) * 100 : 0;
      }
      if (weekDays > 0) {
        data.push({
          week: `${week + 1}-hafta`,
          rate: Math.round(weekTotal / weekDays)
        });
      }
    }
    return data;
  };

  const getSleepData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const day = todayDate - i;
      if (day < 1) continue;
      data.push({
        day: day,
        hours: sleepData[day] || 0
      });
    }
    return data;
  };

  const getAverageSleep = () => {
    const values = Object.values(sleepData).filter(x => x > 0);
    return values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : 0;
  };

  const getTotalStreak = () => {
    return habits.length > 0 ? Math.max(...habits.map(h => getHabitStreak(h.id)), 0) : 0;
  };

  // Sleep advice system
  const getSleepAdvice = (hours) => {
    if (!hours || hours === 0) return null;
    if (hours < 5) return {
      type: 'danger',
      emoji: '😫',
      title: 'OGOHLANTIRISH!',
      message: 'Tanangizni buzayapsiz! 5 soatdan kam uyqu aqliy va jismoniy faoliyatni 40% pasaytiradi.',
      color: '#ef4444'
    };
    if (hours < 7) return {
      type: 'warning',
      emoji: '😴',
      title: 'Kam uxlabsiz!',
      message: 'Ertaga konsentratsiya qiyin bo\'ladi. Bugun 22:00 da yotishga harakat qiling.',
      color: '#f59e0b'
    };
    if (hours <= 8) return {
      type: 'success',
      emoji: '😊',
      title: 'Ideal!',
      message: '7-8 soat - mukammal uyqu. Shu ritmni davom ettiring!',
      color: '#10b981'
    };
    if (hours <= 9) return {
      type: 'warning',
      emoji: '😐',
      title: 'Ko\'payib ketyapti...',
      message: 'Ortiqcha uyqu dangasalik belgisi. Energiya pasayishi mumkin.',
      color: '#f59e0b'
    };
    return {
      type: 'danger',
      emoji: '😵',
      title: 'JUDA KO\'P!',
      message: 'Ko\'p uyqu = kam energiya. Tanangiz kasallanayotgan bo\'lishi mumkin yoki intizom yo\'qolyapti!',
      color: '#ef4444'
    };
  };

  // Habit warning system - QATTIQKO'L MENTOR
  const getHabitWarning = (habitId) => {
    let missedDays = 0;
    for (let i = todayDate - 1; i >= 1; i--) {
      if (!trackerData[`${habitId}-${i}`]) {
        missedDays++;
      } else {
        break;
      }
    }
    
    // Bugun bajarilmagan bo'lsa
    const todayDone = trackerData[`${habitId}-${todayDate}`];
    
    if (todayDone) return null;
    
    if (missedDays === 0) return {
      type: 'remind',
      emoji: '⏰',
      message: 'Bugun hali bajarmadingiz. Kechikish - o\'zini aldash!',
      color: '#6366f1'
    };
    if (missedDays === 1) return {
      type: 'warning',
      emoji: '⚠️',
      message: 'Kecha ham o\'tkazib yubordingiz! Intizom yo\'qola boshladi...',
      color: '#f59e0b'
    };
    if (missedDays === 2) return {
      type: 'serious',
      emoji: '🚨',
      message: '3 KUN KETDI! Streak yo\'qoldi. O\'zingizni aldayapsiz!',
      color: '#ef4444'
    };
    if (missedDays <= 4) return {
      type: 'critical',
      emoji: '💀',
      message: `${missedDays + 1} KUN! Bahona emas, NATIJA kerak. Hoziroq bajaring!`,
      color: '#dc2626'
    };
    if (missedDays <= 6) return {
      type: 'danger',
      emoji: '☠️',
      message: `1 HAFTA! Bu odat sizga kerakmi? Yoki o'chirib tashlaymizmi?`,
      color: '#991b1b'
    };
    return {
      type: 'dead',
      emoji: '🪦',
      message: `${missedDays + 1} kun... Bu odat allaqachon O'LGAN. Qayta boshlang yoki o'chiring!`,
      color: '#7f1d1d'
    };
  };

  // Daily summary warning
  const getDailySummary = () => {
    const completed = habits.filter(h => trackerData[`${h.id}-${todayDate}`]).length;
    const total = habits.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    if (total === 0) return null;
    if (percent === 100) return {
      emoji: '🏆',
      title: 'MUKAMMAL KUN!',
      message: 'Barcha odatlar bajarildi! Siz CHEMPIONSIZ!',
      color: '#10b981'
    };
    if (percent >= 80) return {
      emoji: '💪',
      title: 'Yaxshi!',
      message: `${total - completed} ta qoldi. Tugatish uchun ozgina qoldi!`,
      color: '#22c55e'
    };
    if (percent >= 50) return {
      emoji: '😐',
      title: 'O\'rtacha...',
      message: `Yarmi bajarildi. Qolganini qachon qilasiz? KECHQURUNMI?`,
      color: '#f59e0b'
    };
    if (percent > 0) return {
      emoji: '😤',
      title: 'YOMON!',
      message: `Faqat ${completed} ta! Qolgan ${total - completed} ta nima bo'ldi? BAHONALAR?`,
      color: '#ef4444'
    };
    return {
      emoji: '🚨',
      title: 'HECH NARSA!',
      message: 'Bugun BITTA HAM odat bajarmadingiz! Bu intizommi?!',
      color: '#dc2626'
    };
  };

  const getUserRank = () => {
    const allUsers = [...leaderboard, { name: "Siz", stars, plan: userPlan }].sort((a, b) => b.stars - a.stars);
    return allUsers.findIndex(u => u.name === "Siz") + 1;
  };

  const canUseTheme = (themePlan) => {
    if (themePlan === 'free') return true;
    if (themePlan === 'standard' && (userPlan === 'standard' || userPlan === 'premium')) return true;
    if (themePlan === 'premium' && userPlan === 'premium') return true;
    return false;
  };

  const triggerCelebration = () => { 
    setCelebrating(true); 
    setTimeout(() => setCelebrating(false), 3000); 
  };

  const copyText = (text) => { 
    navigator.clipboard.writeText(text); 
    setCopied(true); 
    setTimeout(() => setCopied(false), 2000); 
  };

  const shareToTelegram = (text) => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(text)}`, '_blank');
  };

  const claimReferralReward = (targetPlan) => {
    const required = targetPlan === 'premium' ? REFERRAL_PREMIUM : REFERRAL_STANDARD;
    if (referralCount >= required) {
      setUserPlan(targetPlan);
      saveGlobal({ userPlan: targetPlan });
      triggerCelebration();
    }
  };

  const HabitIcon = ({ iconName, size = 20, className = "" }) => {
    const iconData = habitIcons[iconName];
    if (!iconData) return <Target size={size} className={className} />;
    const Icon = iconData.icon;
    return <Icon size={size} className={className} />;
  };

  const PlanBadge = ({ plan, size = 'sm' }) => {
    if (plan === 'free') return null;
    const sizeClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
    if (plan === 'premium') {
      return <Diamond className={`${sizeClass} text-cyan-400`} fill="currentColor" />;
    }
    return <Gem className={`${sizeClass} text-purple-400`} />;
  };

  // Confetti
  const Confetti = () => (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: 50 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl"
          style={{ left: `${Math.random() * 100}%`, top: -20 }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{
            y: window.innerHeight + 100,
            opacity: 0,
            rotate: Math.random() * 720 - 360,
            x: Math.random() * 200 - 100
          }}
          transition={{ duration: 3 + Math.random(), delay: Math.random() * 0.5 }}
        >
          {['⭐', '✨', '🌟', '💫', '🎉'][i % 5]}
        </motion.div>
      ))}
    </div>
  );

  // Card component
  const Card = ({ children, className = "" }) => (
    <div
      className={`rounded-2xl border border-white/10 ${className}`}
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)'
      }}
    >
      {children}
    </div>
  );

  // ==================== RENDER ====================
  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background: `linear-gradient(135deg, ${theme.colors[0]} 0%, ${theme.colors[1]} 50%, ${theme.colors[2]} 100%)`
      }}
    >
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-20 -left-20 w-80 h-80 rounded-full blur-[100px] opacity-30"
          style={{ backgroundColor: '#8b5cf6' }}
        />
        <div
          className="absolute bottom-20 -right-20 w-80 h-80 rounded-full blur-[100px] opacity-30"
          style={{ backgroundColor: '#06b6d4' }}
        />
      </div>

      <AnimatePresence>{celebrating && <Confetti />}</AnimatePresence>

      {/* ==================== MODALS ==================== */}

      {/* Add Habit Modal */}
      <AnimatePresence>
        {showAddHabit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center"
            onClick={() => setShowAddHabit(false)}
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="w-full max-w-lg rounded-t-3xl p-6 border-t border-white/10"
              style={{ background: `linear-gradient(180deg, ${theme.colors[1]} 0%, ${theme.colors[2]} 100%)` }}
              onClick={e => e.stopPropagation()}
            >
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
              
              <h3 className="text-xl font-bold text-white mb-4">Yangi odat qo'shish</h3>
              
              <p className="text-white/60 text-sm mb-2">Ikon tanlang</p>
              <div className="grid grid-cols-7 gap-2 mb-4">
                {Object.entries(habitIcons).map(([key, data]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedIcon(key)}
                    className={`p-2 rounded-xl transition-all ${selectedIcon === key ? 'bg-white/20 ring-2 ring-white' : 'bg-white/5'}`}
                  >
                    <data.icon size={20} style={{ color: data.color }} />
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Odat nomi..."
                className="w-full px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white placeholder-white/40 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
                onKeyPress={(e) => e.key === 'Enter' && addHabit()}
              />

              <div className="flex items-center justify-between mb-4">
                <span className="text-white/60 text-sm">Odatlar: {habits.length}/{habitLimit}</span>
                {habits.length >= habitLimit && (
                  <button onClick={() => { setShowAddHabit(false); setShowPlans(true); }} className="text-yellow-400 text-sm">
                    Limitni oshirish →
                  </button>
                )}
              </div>

              <button
                onClick={addHabit}
                disabled={!habitName.trim() || habits.length >= habitLimit}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold disabled:opacity-50"
              >
                <Plus className="inline mr-2" size={20} />
                Qo'shish
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Themes Modal */}
      <AnimatePresence>
        {showThemes && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowThemes(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-md rounded-3xl p-6 border border-white/10"
              style={{ background: `linear-gradient(180deg, ${theme.colors[1]} 0%, ${theme.colors[2]} 100%)` }}
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-6">Mavzular</h3>
              
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(themes).map(([key, t]) => {
                  const canUse = canUseTheme(t.plan);
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        if (canUse) {
                          setCurrentTheme(key);
                          saveGlobal({ theme: key });
                        } else {
                          setShowThemes(false);
                          setShowPlans(true);
                        }
                      }}
                      className={`p-4 rounded-2xl transition-all ${currentTheme === key ? 'ring-2 ring-white' : ''} ${!canUse ? 'opacity-50' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})` }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{t.emoji}</span>
                        {!canUse && <Lock size={14} className="text-white/60" />}
                        {t.plan === 'standard' && canUse && <Gem size={14} className="text-purple-400" />}
                        {t.plan === 'premium' && canUse && <Diamond size={14} className="text-cyan-400" />}
                      </div>
                      <p className="text-white text-sm font-medium text-left">{t.name}</p>
                      <p className="text-white/40 text-xs text-left capitalize">{t.plan}</p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Referral Modal */}
      <AnimatePresence>
        {showReferral && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowReferral(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-md rounded-3xl p-6 border border-white/10"
              style={{ background: `linear-gradient(180deg, ${theme.colors[1]} 0%, ${theme.colors[2]} 100%)` }}
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Gift className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">Do'stlarni taklif qiling</h3>
                <p className="text-white/60 text-sm mt-1">Har bir do'st uchun {REFERRAL_BONUS} ⭐</p>
              </div>

              {/* Referral code */}
              <div className="bg-white/5 rounded-2xl p-4 mb-4">
                <p className="text-white/40 text-xs mb-2">Sizning kodingiz</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white/10 rounded-xl px-4 py-3 font-mono text-white tracking-wider">
                    {referralCode}
                  </div>
                  <button
                    onClick={() => copyText(referralCode)}
                    className={`p-3 rounded-xl transition-all ${copied ? 'bg-green-500' : 'bg-white/10'}`}
                  >
                    {copied ? <Check className="text-white" size={20} /> : <Copy className="text-white" size={20} />}
                  </button>
                </div>
              </div>

              {/* Progress */}
              <div className="bg-white/5 rounded-2xl p-4 mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/60">Taklif qilinganlar</span>
                  <span className="text-white font-bold">{referralCount}</span>
                </div>
                
                {/* Standard progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-purple-400">Standard ({REFERRAL_STANDARD} ta)</span>
                    <span className="text-white/40">{Math.min(referralCount, REFERRAL_STANDARD)}/{REFERRAL_STANDARD}</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (referralCount / REFERRAL_STANDARD) * 100)}%` }}
                    />
                  </div>
                  {referralCount >= REFERRAL_STANDARD && userPlan === 'free' && (
                    <button
                      onClick={() => claimReferralReward('standard')}
                      className="w-full mt-2 py-2 bg-purple-500 text-white rounded-lg text-sm font-semibold"
                    >
                      Standard olish
                    </button>
                  )}
                </div>

                {/* Premium progress */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-cyan-400">Premium ({REFERRAL_PREMIUM} ta)</span>
                    <span className="text-white/40">{Math.min(referralCount, REFERRAL_PREMIUM)}/{REFERRAL_PREMIUM}</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (referralCount / REFERRAL_PREMIUM) * 100)}%` }}
                    />
                  </div>
                  {referralCount >= REFERRAL_PREMIUM && userPlan !== 'premium' && (
                    <button
                      onClick={() => claimReferralReward('premium')}
                      className="w-full mt-2 py-2 bg-cyan-500 text-white rounded-lg text-sm font-semibold"
                    >
                      Premium olish
                    </button>
                  )}
                </div>
              </div>

              <button
                onClick={() => shareToTelegram(`🎯 Habit Tracker - kundalik odatlarni kuzating!\n\n👉 Mening kodim: ${referralCode}\n\nHar bir do'st uchun 1000 ⭐ oling!`)}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <Send size={20} />
                Telegram orqali yuborish
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plans Modal */}
      <AnimatePresence>
        {showPlans && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPlans(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-md rounded-3xl p-6 border border-white/10 max-h-[90vh] overflow-y-auto"
              style={{ background: `linear-gradient(180deg, ${theme.colors[1]} 0%, ${theme.colors[2]} 100%)` }}
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-6 text-center">Tariflar</h3>

              {/* Standard Plan */}
              <div className={`rounded-2xl p-4 mb-4 border ${userPlan === 'standard' ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 bg-white/5'}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                    <Gem className="text-purple-400" size={20} />
                  </div>
                  <div>
                    <p className="text-white font-bold">Standard</p>
                    <p className="text-purple-400 font-bold">{STANDARD_PRICE.toLocaleString()} so'm</p>
                  </div>
                  {userPlan === 'standard' && (
                    <span className="ml-auto px-2 py-1 bg-purple-500 text-white text-xs rounded-lg">Faol</span>
                  )}
                </div>
                <ul className="space-y-2 text-sm text-white/80 mb-4">
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />6 ta odat</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />5 ta mavzu (3+2)</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />1.2x stars bonus</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />Profilda <Gem size={12} className="text-purple-400" /> belgi</li>
                </ul>
                {userPlan !== 'standard' && userPlan !== 'premium' && (
                  <button className="w-full py-3 bg-purple-500 text-white rounded-xl font-semibold">
                    Sotib olish
                  </button>
                )}
              </div>

              {/* Premium Plan */}
              <div className={`rounded-2xl p-4 border ${userPlan === 'premium' ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/10 bg-white/5'}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                    <Diamond className="text-cyan-400" size={20} />
                  </div>
                  <div>
                    <p className="text-white font-bold">Premium</p>
                    <p className="text-cyan-400 font-bold">{PREMIUM_PRICE.toLocaleString()} so'm</p>
                  </div>
                  {userPlan === 'premium' && (
                    <span className="ml-auto px-2 py-1 bg-cyan-500 text-white text-xs rounded-lg">Faol</span>
                  )}
                </div>
                <ul className="space-y-2 text-sm text-white/80 mb-4">
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />15 ta odat</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />Barcha mavzular (7 ta)</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />1.5x stars bonus</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />Oylik statistika</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-green-400" />Profilda <Diamond size={12} className="text-cyan-400" /> belgi</li>
                </ul>
                {userPlan !== 'premium' && (
                  <button className="w-full py-3 bg-cyan-500 text-white rounded-xl font-semibold">
                    Sotib olish
                  </button>
                )}
              </div>

              <p className="text-white/40 text-xs text-center mt-4">
                To'lov uchun botdagi "To'lovlar" tugmasini bosing
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== MAIN CONTENT ==================== */}
      <div className="max-w-lg mx-auto px-4 py-6 relative z-10 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Target className="text-white" size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white">HABIT TRACKER</h1>
                <PlanBadge plan={userPlan} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowReferral(true)}
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl"
            >
              <Gift className="text-green-400" size={20} />
            </button>
            <button
              onClick={() => setShowThemes(true)}
              className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl"
            >
              <span className="text-lg">{theme.emoji}</span>
            </button>
          </div>
        </div>

        {/* Stars */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                <Star className="text-yellow-400" size={20} fill="currentColor" />
              </div>
              <div>
                <p className="text-white/60 text-xs">Jami yulduzlar</p>
                <p className="text-2xl font-bold text-white">{stars.toLocaleString()}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white/60 text-xs">Streak bonus</p>
              <p className="text-lg font-bold text-orange-400">{getStreakMultiplier(getTotalStreak())}x</p>
            </div>
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: 'main', label: 'Asosiy', icon: Home },
            { id: 'habits', label: 'Odatlar', icon: Target },
            { id: 'sleep', label: 'Uyqu', icon: Moon },
            { id: 'leaderboard', label: 'Reyting', icon: Trophy }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setView(tab.id)}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                view === tab.id 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : 'bg-white/5 text-white/60'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ==================== VIEWS ==================== */}

        {/* MAIN VIEW */}
        {view === 'main' && (
          <div className="space-y-4">
            {/* Calendar */}
            <Card className="p-4">
              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={() => { const d = new Date(currentDate); d.setMonth(d.getMonth() - 1); setCurrentDate(d); }}
                  className="p-2 bg-white/5 rounded-xl"
                >
                  <ChevronLeft className="text-white" size={18} />
                </button>
                <h3 className="text-white font-bold">{months[currentMonth]} {currentYear}</h3>
                <button
                  onClick={() => { const d = new Date(currentDate); d.setMonth(d.getMonth() + 1); setCurrentDate(d); }}
                  className="p-2 bg-white/5 rounded-xl"
                >
                  <ChevronRight className="text-white" size={18} />
                </button>
              </div>

              {/* Week days */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {weekDays.map(d => (
                  <div key={d} className="text-center text-white/40 text-xs py-1">{d}</div>
                ))}
              </div>

              {/* Calendar days */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: (firstDayOfMonth + 6) % 7 }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const isToday = isCurrentMonth && day === todayDate;
                  const completed = habits.length > 0 ? habits.filter(h => trackerData[`${h.id}-${day}`]).length : 0;
                  const progress = habits.length > 0 ? completed / habits.length : 0;
                  
                  return (
                    <div
                      key={day}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm relative ${
                        isToday ? 'ring-2 ring-purple-500' : ''
                      }`}
                      style={{
                        background: progress > 0 
                          ? `rgba(168, 85, 247, ${progress * 0.5})` 
                          : 'rgba(255,255,255,0.03)'
                      }}
                    >
                      <span className={`${isToday ? 'text-white font-bold' : 'text-white/60'}`}>{day}</span>
                      {progress === 1 && (
                        <div className="absolute -top-1 -right-1 text-xs">✨</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Today's Progress */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                <Zap className="text-yellow-400" size={18} />
                Bugungi progress
              </h3>
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="35" stroke="rgba(255,255,255,0.1)" strokeWidth="6" fill="none" />
                    <circle
                      cx="40" cy="40" r="35"
                      stroke="url(#progressGrad)"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${getTodayProgress() * 2.2} 220`}
                    />
                    <defs>
                      <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-white">{getTodayProgress()}%</span>
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  {habits.slice(0, 3).map(h => {
                    const done = trackerData[`${h.id}-${todayDate}`];
                    return (
                      <div key={h.id} className={`flex items-center gap-2 p-2 rounded-lg ${done ? 'bg-green-500/20' : 'bg-white/5'}`}>
                        <div className={`w-5 h-5 rounded flex items-center justify-center ${done ? 'bg-green-500' : 'bg-white/10'}`}>
                          {done && <Check size={12} className="text-white" />}
                        </div>
                        <span className={`text-sm ${done ? 'text-green-300' : 'text-white/60'}`}>{h.name}</span>
                      </div>
                    );
                  })}
                  {habits.length === 0 && <p className="text-white/40 text-sm">Odat qo'shing</p>}
                </div>
              </div>
            </Card>

            {/* Weekly Progress */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                <TrendingUp className="text-green-400" size={18} />
                Haftalik progress
              </h3>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={getWeeklyProgress()}>
                  <defs>
                    <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="rate" stroke="#a855f7" strokeWidth={2} fill="url(#weeklyGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            {/* Monthly Progress - Premium only */}
            <Card className={`p-4 ${userPlan !== 'premium' ? 'opacity-60' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-bold flex items-center gap-2">
                  <Calendar className="text-purple-400" size={18} />
                  Oylik progress
                </h3>
                {userPlan !== 'premium' && (
                  <button onClick={() => setShowPlans(true)} className="flex items-center gap-1 text-cyan-400 text-xs">
                    <Lock size={12} />
                    Premium
                  </button>
                )}
              </div>
              {userPlan === 'premium' ? (
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={getMonthlyProgress()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="week" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }} />
                    <Bar dataKey="rate" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[120px] flex items-center justify-center">
                  <p className="text-white/40 text-sm">Premium tarifda ochiq</p>
                </div>
              )}
            </Card>

            {/* Sleep Chart */}
            {Object.keys(sleepData).length > 0 && (
              <Card className="p-4">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                  <Moon className="text-indigo-400" size={18} />
                  Uyqu ({getAverageSleep()} soat o'rtacha)
                </h3>
                <ResponsiveContainer width="100%" height={100}>
                  <BarChart data={getSleepData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} domain={[0, 12]} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }} />
                    <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}
          </div>
        )}

        {/* HABITS VIEW */}
        {view === 'habits' && (
          <div className="space-y-4">
            {/* Daily Summary Warning */}
            {habits.length > 0 && getDailySummary() && (
              <Card className="p-4" style={{ borderColor: getDailySummary().color, borderWidth: 2 }}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getDailySummary().emoji}</span>
                  <div>
                    <p className="font-bold" style={{ color: getDailySummary().color }}>
                      {getDailySummary().title}
                    </p>
                    <p className="text-white/70 text-sm">{getDailySummary().message}</p>
                  </div>
                </div>
              </Card>
            )}

            {/* Add button */}
            <button
              onClick={() => setShowAddHabit(true)}
              className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Yangi odat ({habits.length}/{habitLimit})
            </button>

            {/* Habits list */}
            {habits.length > 0 ? (
              <div className="space-y-3">
                {habits.map(habit => {
                  const streak = getHabitStreak(habit.id);
                  const warning = getHabitWarning(habit.id);
                  const iconData = habitIcons[habit.icon];
                  const Icon = iconData?.icon || Target;
                  const todayDone = trackerData[`${habit.id}-${todayDate}`];

                  return (
                    <Card key={habit.id} className="overflow-hidden">
                      {/* Warning banner */}
                      {warning && (
                        <div 
                          className="px-4 py-2 flex items-center gap-2"
                          style={{ backgroundColor: warning.color + '20' }}
                        >
                          <span className="text-lg">{warning.emoji}</span>
                          <p className="text-sm flex-1" style={{ color: warning.color }}>
                            {warning.message}
                          </p>
                        </div>
                      )}
                      
                      <div className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: habit.color + '30' }}
                          >
                            <Icon size={20} style={{ color: habit.color }} />
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-medium">{habit.name}</p>
                            <div className="flex items-center gap-2 text-xs">
                              {streak > 0 ? (
                                <>
                                  <span className="text-orange-400">🔥 {streak} kun streak</span>
                                  <span className="text-yellow-400">×{getStreakMultiplier(streak)}</span>
                                </>
                              ) : (
                                <span className="text-red-400">❌ Streak yo'q</span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => deleteHabit(habit.id)}
                            className="p-2 text-red-400/50 hover:text-red-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        {/* Quick today toggle */}
                        <button
                          onClick={() => toggleHabit(habit.id, todayDate)}
                          className={`w-full py-3 rounded-xl mb-3 font-medium transition-all flex items-center justify-center gap-2 ${
                            todayDone 
                              ? 'bg-green-500/20 text-green-400 ring-1 ring-green-500' 
                              : 'bg-white/5 text-white/60 hover:bg-white/10'
                          }`}
                        >
                          {todayDone ? (
                            <>
                              <CheckCircle size={18} />
                              Bugun bajarildi! +{Math.floor(BASE_STARS * getStreakMultiplier(streak) * getPlanMultiplier(userPlan))} ⭐
                            </>
                          ) : (
                            <>
                              <Target size={18} />
                              Bugun bajarish
                            </>
                          )}
                        </button>

                        {/* Days */}
                        <div className="flex gap-1 overflow-x-auto pb-1">
                          {Array.from({ length: 14 }).map((_, i) => {
                            const day = todayDate - 13 + i;
                            if (day < 1) return null;
                            const done = trackerData[`${habit.id}-${day}`];
                            const isToday = day === todayDate;
                            const isFuture = day > todayDate;

                            return (
                              <button
                                key={day}
                                onClick={() => !isFuture && toggleHabit(habit.id, day)}
                                disabled={isFuture}
                                className={`flex-shrink-0 w-8 h-10 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
                                  isToday ? 'ring-2 ring-purple-500' : ''
                                } ${isFuture ? 'opacity-30' : ''}`}
                                style={{
                                  backgroundColor: done ? habit.color : 'rgba(255,255,255,0.05)'
                                }}
                              >
                                <span className={`text-[10px] ${done ? 'text-white' : 'text-white/40'}`}>{day}</span>
                                {done && <Check size={12} className="text-white" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Target className="mx-auto text-white/20 mb-4" size={48} />
                <p className="text-white/60">Hali odat yo'q</p>
                <p className="text-white/30 text-sm mt-1">Birinchi odatingizni qo'shing!</p>
              </Card>
            )}
          </div>
        )}

        {/* SLEEP VIEW */}
        {view === 'sleep' && (
          <div className="space-y-4">
            {/* Average */}
            <Card className="p-6 text-center">
              <Moon className="text-indigo-400 mx-auto mb-2" size={32} />
              <p className="text-4xl font-bold text-white">{getAverageSleep()}</p>
              <p className="text-white/60">soat o'rtacha</p>
            </Card>

            {/* Sleep Advice */}
            {sleepData[todayDate] > 0 && getSleepAdvice(sleepData[todayDate]) && (
              <Card className="p-4" style={{ borderColor: getSleepAdvice(sleepData[todayDate]).color, borderWidth: 2 }}>
                <div className="flex items-start gap-3">
                  <span className="text-3xl">{getSleepAdvice(sleepData[todayDate]).emoji}</span>
                  <div>
                    <p className="font-bold text-white" style={{ color: getSleepAdvice(sleepData[todayDate]).color }}>
                      {getSleepAdvice(sleepData[todayDate]).title}
                    </p>
                    <p className="text-white/70 text-sm mt-1">{getSleepAdvice(sleepData[todayDate]).message}</p>
                  </div>
                </div>
              </Card>
            )}

            {/* Today's sleep */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3">Bugungi uyqu</h3>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  value={sleepData[todayDate] || ''}
                  onChange={(e) => setSleep(todayDate, parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="flex-1 px-4 py-3 bg-white/10 border border-white/10 rounded-xl text-white text-center text-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-white/60">soat</span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {[5, 6, 7, 8, 9].map(h => (
                  <button
                    key={h}
                    onClick={() => setSleep(todayDate, h)}
                    className={`py-2 rounded-lg text-sm font-medium transition-all ${
                      sleepData[todayDate] === h 
                        ? 'bg-indigo-500 text-white' 
                        : 'bg-white/5 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
            </Card>

            {/* Sleep Quality Legend */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3">Uyqu sifati</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2 rounded-lg bg-red-500/10">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-white/60 text-sm flex-1">&lt; 5 soat</span>
                  <span className="text-red-400 text-sm">Juda kam - Xavfli!</span>
                </div>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-yellow-500/10">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span className="text-white/60 text-sm flex-1">5-6 soat</span>
                  <span className="text-yellow-400 text-sm">Kam</span>
                </div>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-green-500/10">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-white/60 text-sm flex-1">7-8 soat</span>
                  <span className="text-green-400 text-sm">Ideal ✓</span>
                </div>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-yellow-500/10">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span className="text-white/60 text-sm flex-1">9 soat</span>
                  <span className="text-yellow-400 text-sm">Ko'p</span>
                </div>
                <div className="flex items-center gap-3 p-2 rounded-lg bg-red-500/10">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-white/60 text-sm flex-1">&gt; 9 soat</span>
                  <span className="text-red-400 text-sm">Juda ko'p - Zararli!</span>
                </div>
              </div>
            </Card>

            {/* Week history */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3">Haftalik tarix</h3>
              <div className="space-y-2">
                {Array.from({ length: 7 }).map((_, i) => {
                  const day = todayDate - 6 + i;
                  if (day < 1) return null;
                  const hours = sleepData[day] || 0;
                  const isToday = day === todayDate;
                  const advice = getSleepAdvice(hours);
                  const quality = hours >= 7 && hours <= 8 ? 'bg-green-500' : hours >= 5 && hours <= 9 ? 'bg-yellow-500' : hours > 0 ? 'bg-red-500' : 'bg-white/10';

                  return (
                    <div key={day} className={`flex items-center gap-3 p-3 rounded-xl ${isToday ? 'bg-white/10 ring-1 ring-indigo-500' : 'bg-white/5'}`}>
                      <span className="text-white/60 w-8 text-sm">{day}</span>
                      <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-full ${quality} rounded-full transition-all`} style={{ width: `${Math.min(100, (hours / 10) * 100)}%` }} />
                      </div>
                      <span className="text-lg">{advice?.emoji || '💤'}</span>
                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.5"
                        value={hours || ''}
                        onChange={(e) => setSleep(day, parseFloat(e.target.value) || 0)}
                        placeholder="—"
                        className="w-14 px-2 py-1 bg-white/10 border border-white/10 rounded-lg text-white text-center text-sm focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Sleep chart */}
            <Card className="p-4">
              <h3 className="text-white font-bold mb-3">Grafik</h3>
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={getSleepData()}>
                  <defs>
                    <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} domain={[0, 12]} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} fill="url(#sleepGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* LEADERBOARD VIEW */}
        {view === 'leaderboard' && (
          <div className="space-y-4">
            {/* Your rank */}
            <Card className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-2xl">
                  ⭐
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-lg">Sizning o'rningiz</p>
                  <div className="flex items-center gap-3">
                    <span className="text-yellow-400 font-bold">#{getUserRank()}</span>
                    <span className="text-white/60">{stars.toLocaleString()} ⭐</span>
                    <PlanBadge plan={userPlan} />
                  </div>
                </div>
              </div>
            </Card>

            {/* Top 3 */}
            <div className="flex items-end justify-center gap-3 py-4">
              {[1, 0, 2].map((pos) => {
                const user = leaderboard[pos];
                if (!user) return null;
                const heights = ['h-20', 'h-28', 'h-16'];
                const bgColors = ['from-gray-400/30 to-gray-500/30', 'from-yellow-400/30 to-amber-500/30', 'from-orange-600/30 to-orange-700/30'];
                const medals = ['🥈', '🥇', '🥉'];

                return (
                  <div key={pos} className="flex flex-col items-center">
                    <span className="text-3xl mb-2">{user.avatar}</span>
                    <div className="flex items-center gap-1 mb-1">
                      <p className="text-white font-bold text-sm">{user.name}</p>
                      <PlanBadge plan={user.plan} size="sm" />
                    </div>
                    <div
                      className={`w-20 ${heights[pos]} bg-gradient-to-t ${bgColors[pos]} rounded-t-2xl flex flex-col items-center justify-start pt-2 border border-white/10`}
                    >
                      <span className="text-xl">{medals[pos]}</span>
                      <span className="text-white font-bold text-xs mt-1">{(user.stars / 1000).toFixed(1)}k</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rest of leaderboard */}
            <Card className="p-4">
              <div className="space-y-2">
                {leaderboard.slice(3).map((user, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <span className="text-white/40 font-bold w-6">{i + 4}</span>
                    <span className="text-xl">{user.avatar}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <p className="text-white font-medium">{user.name}</p>
                        <PlanBadge plan={user.plan} size="sm" />
                      </div>
                      <p className="text-white/40 text-xs">🔥 {user.streak} kun</p>
                    </div>
                    <span className="text-yellow-400 font-bold">{(user.stars / 1000).toFixed(1)}k ⭐</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Bottom action */}
      <div className="fixed bottom-6 left-0 right-0 z-40 px-4">
        <div className="max-w-lg mx-auto">
          <button
            onClick={() => setShowPlans(true)}
            className="w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg"
            style={{
              backgroundSize: '200% 100%',
              animation: 'shimmer 2s linear infinite'
            }}
          >
            <Crown size={20} />
            Tariflarni ko'rish
          </button>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}