import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MapPin, Users, Star, BookOpen, Trophy, Code, Activity, Zap, CheckCircle, ArrowRight, Info, AlertTriangle, Book, Terminal, RefreshCw, Radio, TrendingUp, Award, Layers, Target, Shield, Flame } from 'lucide-react';
import { fetchUserProfile, fetchUserRepos, fetchUserActivity, fetchUserEvents, fetchTests, submitResult, analyzeProfileHealth, formatTimeAgo, calculateConsistency, fetchAllResults } from '../services/githubApi';
import { motion, AnimatePresence } from 'framer-motion';

const Skeleton = ({ className, style }) => <div className={`skeleton ${className}`} style={style} />;

const StudentDashboard = ({ username, hideSearch = false }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [audit, setAudit] = useState(null);
  const [activeTip, setActiveTip] = useState(0);
  const [tests, setTests] = useState([]);
  const [myResults, setMyResults] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [testFinished, setTestFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [dailyQuest, setDailyQuest] = useState(null);
  const [data, setData] = useState({
    profile: null,
    repos: [],
    langData: [],
    chartData: [],
    velocity: 0,
    heatmap: [],
    events: [],
    consistency: 0
  });

  const gitTips = [
    { cmd: 'git commit -m "feat: ..."', desc: 'Yangi funksiya qo\'shilganda ishlatiladi.' },
    { cmd: 'git branch -M main', desc: 'Asosiy tarmoq nomini o\'zgartirish.' },
    { cmd: 'git pull origin main', desc: 'Masofaviy kodni mahalliyga yuklab olish.' },
    { cmd: 'git reset --hard HEAD~1', desc: 'Oxirgi commitni butunlay bekor qilish.' },
    { cmd: 'git checkout -b feature/name', desc: 'Yangi tarmoq yaratish va unga o\'tish.' }
  ];

  // Randomize daily quest on load
  useEffect(() => {
      const quests = [
          { text: "Yangi repository oching", xp: 50 },
          { text: "Git Master savoliga javob toping", xp: 20 },
          { text: "1 ta yangi commit qiling", xp: 30 },
          { text: "Boshqa dasturchiga follow bosing", xp: 10 },
          { text: "Profil rasmini yangilang", xp: 15 }
      ];
      // Pseudo-random based on day so it stays consistent throughout the day
      const today = new Date().getDate();
      setDailyQuest(quests[today % quests.length]);
  }, []);

  const levelInfo = useMemo(() => {
    if (!data.profile) return { level: 1, xp: 0, nextLevelXP: 100, progress: 0 };
    const stars = data.profile.totalStars || 0;
    const repos = data.profile.public_repos || 0;
    const avgTest = myResults.length > 0 ? myResults.reduce((acc, r) => acc + r.score, 0) / myResults.length : 0;
    
    const xp = (stars * 10) + (repos * 5) + (avgTest * 2);
    const level = Math.floor(Math.sqrt(xp / 10)) + 1;
    const nextLevelXP = Math.pow(level, 2) * 10;
    const prevLevelXP = Math.pow(level - 1, 2) * 10;
    const progress = Math.max(0, Math.min(100, ((xp - prevLevelXP) / (nextLevelXP - prevLevelXP)) * 100));

    return { level, xp: Math.round(xp), progress, nextLevelXP };
  }, [data.profile, myResults]);

  const badges = useMemo(() => {
    if (!data.profile) return [];
    let b = [];
    if (data.profile.totalStars > 0) b.push({ title: 'Star Catcher', icon: <Star size={20} color="#f59e0b" />, desc: 'Yulduzcha to\'plandi', color: 'rgba(245, 158, 11, 0.2)' });
    if (data.events && Array.isArray(data.events) && data.events.some(e => {
        const hour = e?.created_at ? new Date(e.created_at).getHours() : 0;
        return hour >= 23 || hour <= 4;
    })) b.push({ title: 'Night Owl', icon: <Book size={20} color="#9333ea" />, desc: 'Tunda faol', color: 'rgba(147, 51, 234, 0.2)' });
    if (data.consistency > 70) b.push({ title: 'Consistent', icon: <Flame size={20} color="#ef4444" />, desc: 'Barqaror seriya', color: 'rgba(239, 68, 68, 0.2)' });
    if (myResults.some(r => r.score >= 90)) b.push({ title: 'Top Scorer', icon: <Trophy size={20} color="#eab308" />, desc: 'Testdan 90+ oldi', color: 'rgba(234, 179, 8, 0.2)' });
    
    // Fill empty spots with placeholders
    while(b.length < 4) { b.push({ title: 'Kutilmoqda', icon: <Shield size={20} color="gray" />, desc: 'Yana harakat qiling', color: 'rgba(255,255,255,0.05)' }); }
    return b.slice(0, 4);
  }, [data.profile, data.events, data.consistency, myResults]);

  const recommendations = useMemo(() => {
      let recs = [];
      if (audit && audit.issues && audit.issues.length > 0) {
          recs = [...audit.issues];
      }
      if (data.consistency < 50) recs.push("O'tgan xaftada kam commit qilgansiz. Bugun 1 ta commit qo'shing!");
      if (myResults.length === 0) recs.push("Birorta test yechilmagan. O'z bilimingizni hoziroq sinab ko'ring.");
      
      if (recs.length === 0) recs = ["Hammasi a'lo darajada! Loyihalar ustida ishlashda davom eting."];
      return recs.slice(0, 3);
  }, [audit, data.consistency, myResults]);


  const loadAllData = useCallback(async (target, isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const [profile, repoData, activityData, eventData, availableTests, results] = await Promise.all([
        fetchUserProfile(target),
        fetchUserRepos(target),
        fetchUserActivity(target),
        fetchUserEvents(target),
        fetchTests(),
        fetchAllResults()
      ]);

      const health = analyzeProfileHealth(profile, repoData.repos);
      const consistency = calculateConsistency(eventData.events);
      const myResultsFiltered = Array.isArray(results) ? results.filter(r => r?.student?.toLowerCase() === target?.toLowerCase()) : [];

      setAudit(health);
      setMyResults(myResultsFiltered);
      setData({
        profile: { ...profile, totalStars: repoData?.totalStars || 0 },
        repos: repoData?.repos || [],
        langData: repoData?.langData || [],
        chartData: activityData?.chartData || [],
        velocity: activityData?.velocity || 0,
        heatmap: activityData?.heatmap || [],
        events: eventData?.events || [],
        consistency: consistency || 0
      });
      setTests(Array.isArray(availableTests) ? availableTests : []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard load error", err);
      if (!isSilent) setError("Ma'lumotlarni yuklashda xatolik. Keshdan foydalanilmoqda.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (username) {
      loadAllData(username);
      const interval = setInterval(() => loadAllData(username, true), 180000); 
      return () => clearInterval(interval);
    }
  }, [username, loadAllData]);

  const handleSubmitTest = async () => {
    let correctCount = 0;
    activeTest.questions.forEach((q, idx) => {
        if (answers[idx] === q.correct) correctCount++;
    });
    const finalScore = Math.round((correctCount / activeTest.questions.length) * 100);
    setScore(finalScore);
    setTestFinished(true);
    await submitResult({ student: username, testId: activeTest.id, score: finalScore });
    loadAllData(username, true); 
  };

  if (loading && !data.profile) {
    return (
        <div className="bento-container" style={{ opacity: 0.6 }}>
            <Skeleton className="span-4 row-1" style={{ height: '180px', borderRadius: '30px' }} />
            <Skeleton className="span-1 row-1" style={{ height: '220px', borderRadius: '30px' }} />
            <Skeleton className="span-1 row-1" style={{ height: '220px', borderRadius: '30px' }} />
            <Skeleton className="span-2 row-1" style={{ height: '220px', borderRadius: '30px' }} />
            <Skeleton className="span-4 row-1" style={{ height: '200px', borderRadius: '30px' }} />
        </div>
    );
  }

  const { profile, langData, velocity, heatmap, events, consistency } = data;

  return (
    <div className="bento-container">
      {/* Real-time Status Bar */}
      <div className="span-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '-0.5rem', padding: '0 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <div className={`pulse ${refreshing ? 'spin' : ''}`} style={{ width: '10px', height: '10px', background: error ? '#f59e0b' : '#10b981', borderRadius: '50%' }}></div>
              {error ? 'LIMIT REACHED (USING CACHE)' : 'REAL-TIME DATA ACTIVE'} • {lastUpdated.toLocaleTimeString()}
          </div>
          <button 
            onClick={() => loadAllData(username, false)} 
            disabled={refreshing}
            className="btn-glass" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '0.8rem' }}
          >
              <RefreshCw size={14} className={refreshing ? 'spin' : ''} /> 
              {refreshing ? 'Yangilanmoqda...' : 'Hozir yangilash'}
          </button>
      </div>

      {/* Row 1: Profile & Level Combined (Span 4) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bento-card span-4" 
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '2rem', background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(16, 185, 129, 0.1) 100%)', padding: '2rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flex: '1 1 500px' }}>
            <div style={{ position: 'relative' }}>
                <img src={profile?.avatar_url || 'https://github.com/identicons/null.png'} style={{ width: '120px', height: '120px', borderRadius: '30px', border: '3px solid var(--accent-primary)', boxShadow: '0 0 30px rgba(16, 185, 129, 0.2)' }} alt="" />
                <div className="pulse" style={{ position: 'absolute', bottom: '2px', right: '2px', width: '20px', height: '20px', background: '#10b981', borderRadius: '50%', border: '3px solid var(--bg-dark)' }}></div>
            </div>
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '8px' }}>
                    <h1 style={{ fontSize: '2.5rem' }} className="text-gradient">{profile?.name || profile?.login}</h1>
                    <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--accent-secondary)' }}>@{profile?.login}</span>
                    {levelInfo.level > 5 && <span className="badge" style={{ background: '#f59e0b', color: 'black' }}><Award size={14} /> ELITE</span>}
                </div>
                <p style={{ color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '15px', opacity: 0.8 }}>{profile?.bio || 'Professional Developer in Progress'}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)' }}><MapPin size={16} color="var(--accent-primary)" /> {profile?.location || 'Uzbekistan'}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)' }}><Users size={16} color="var(--accent-primary)" /> {profile?.followers} Followers</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-muted)' }}><Star size={16} color="#f59e0b" /> {profile?.totalStars} Stars</span>
                </div>
            </div>
        </div>

        {/* Level & XP side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', background: 'rgba(0,0,0,0.4)', padding: '1.5rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', minWidth: '300px' }}>
            <div className="level-badge" style={{ width: '70px', height: '70px', border: '3px solid var(--accent-secondary)' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'black' }}>LEVEL</span>
                <span style={{ fontSize: '2rem', fontWeight: '900', color: 'black', lineHeight: '1' }}>{levelInfo.level}</span>
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
                    <span>XP: {levelInfo.xp}</span>
                    <span>{levelInfo.nextLevelXP}</span>
                </div>
                <div className="progress-container" style={{ margin: '0', height: '10px' }}>
                    <div className="progress-fill" style={{ width: `${levelInfo.progress}%` }}></div>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>
                    Keyingi darajaga: {levelInfo.nextLevelXP - levelInfo.xp} XP
                </div>
            </div>
        </div>
      </motion.div>

      {/* Row 2: Gamification & Intelligence */}
      <div className="bento-card span-1" style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}><Target size={18} color="var(--accent-secondary)" /> Kunlik Vazifa</h3>
        <div style={{ flex: 1, background: 'rgba(16, 185, 129, 0.05)', borderRadius: '16px', border: '1px dashed var(--accent-primary)', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <Target size={30} color="var(--accent-secondary)" style={{ marginBottom: '10px' }} />
            <p style={{ fontWeight: 'bold', marginBottom: '15px', fontSize: '1rem', lineHeight: '1.4' }}>{dailyQuest?.text}</p>
            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--accent-primary)' }}>+{dailyQuest?.xp} XP yutuq</span>
        </div>
      </div>

      <div className="bento-card span-1">
        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}><Award size={18} color="#f59e0b" /> Yutuqlar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {badges.map((b, i) => (
                <div key={i} title={b.desc} style={{ background: b.color, padding: '15px 10px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px', border: '1px solid rgba(255,255,255,0.05)', cursor: 'default', transition: 'var(--transition)' }}>
                    {b.icon}
                    <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: b.title.includes('Kutilmoqda') ? 'gray' : 'white' }}>{b.title}</span>
                </div>
            ))}
        </div>
      </div>

      <div className="bento-card span-2" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, var(--bg-card) 100%)' }}>
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.1rem' }}><Info size={20} color="#3b82f6" /> AI Tavsiyalari</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recommendations.map((rec, i) => (
                <div key={i} style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', padding: '12px 15px', background: 'rgba(0,0,0,0.3)', borderRadius: '16px', borderLeft: '3px solid #3b82f6' }}>
                    <div style={{ marginTop: '2px', color: '#3b82f6' }}><ArrowRight size={16} /></div>
                    <div style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{rec}</div>
                </div>
            ))}
        </div>
      </div>

      {/* Row 3: Heatmap */}
      <div className="bento-card span-4">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Zap size={20} color="var(--accent-secondary)" /> GitHub Faollik Tarixi (Oxirgi 90 kun)</h3>
            <div style={{ display: 'flex', gap: '15px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '8px', height: '8px', background: 'rgba(255,255,255,0.05)' }}></div> Low</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '8px', height: '8px', background: 'var(--accent-primary)' }}></div> High</span>
            </div>
        </div>
        <div className="heatmap-grid" style={{ minHeight: '100px' }}>
            {heatmap.map((day, i) => (
                <div key={i} className="heatmap-cell" title={`${day.date}: ${day.count} ta harakat`} style={{ background: day.count > 0 ? `rgba(16, 185, 129, ${Math.min(1, 0.2 + day.count / 5)})` : 'rgba(255,255,255,0.03)' }} />
            ))}
        </div>
      </div>

      {/* Row 4: Stats & Tests */}
      <div className="bento-card span-1" style={{ display: 'flex', flexDirection: 'column', gap: '25px', justifyContent: 'center' }}>
        <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                <TrendingUp size={16} color="var(--accent-primary)" /> Barqarorlik (Consistency)
            </h3>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: consistency > 70 ? 'var(--accent-primary)' : '#f59e0b', lineHeight: 1 }}>{consistency}%</div>
            <div className="progress-container" style={{ height: '4px', margin: '8px 0 0' }}>
                <div className="progress-fill" style={{ width: `${consistency}%`, background: consistency > 70 ? 'var(--accent-primary)' : '#f59e0b' }}></div>
            </div>
        </div>
        
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>

        <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                <Activity size={16} color="var(--accent-secondary)" /> Harakat Sur'ati
            </h3>
             <div style={{ fontSize: '2.5rem', fontWeight: '900', color: velocity >= 0 ? 'var(--accent-primary)' : '#ef4444', lineHeight: 1 }}>
                {velocity > 0 ? '+' : ''}{velocity}%
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '8px' }}>O'tgan oyga nisbatan.</p>
        </div>
      </div>

      <div className="bento-card span-1">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}><Code size={18} color="var(--accent-primary)" /> Asosiy Tillar</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {langData.length > 0 ? langData.slice(0, 4).map((l, i) => (
                <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
                        <span>{l.name}</span>
                        <span style={{ fontWeight: 'bold', color: 'white' }}>{Math.round((l.value / (profile?.public_repos || 1)) * 100)}%</span>
                    </div>
                    <div className="progress-container" style={{ height: '6px', margin: 0 }}>
                        <div className="progress-fill" style={{ width: `${Math.round((l.value / (profile?.public_repos || 1)) * 100)}%` }}></div>
                    </div>
                </div>
            )) : <p style={{ color: 'var(--text-muted)' }}>Topilmadi</p>}
        </div>
      </div>

      <div className="bento-card span-2">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Layers size={20} color="var(--accent-secondary)" /> Bilim Sinovlari (Testlar)</h3>
            <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>{tests.length} Faol</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto', paddingRight: '5px' }} className="main-content-scroll">
            {tests.length > 0 ? tests.map((test, i) => {
                const result = myResults.find(r => r.testId === test.id);
                return (
                    <div key={i} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 15px' }}>
                        <div>
                            <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{test.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{test.questions.length} savol • {result ? `Natija: ${result.score}%` : 'Hali topshirilmagan'}</div>
                        </div>
                        {result ? (
                            <div style={{ color: result.score > 70 ? 'var(--accent-primary)' : '#f59e0b', fontWeight: 'bold' }}><CheckCircle size={20} /></div>
                        ) : (
                            <button onClick={() => setActiveTest(test)} className="btn-cyber" style={{ padding: '6px 12px', fontSize: '0.7rem' }}>BOSHLASH</button>
                        )}
                    </div>
                );
            }) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>Hozircha yangi testlar yo'q.</p>}
        </div>
      </div>

      {/* Row 5: Training & Live Events */}
      <div className="bento-card span-2">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Terminal size={20} color="var(--accent-secondary)" /> Git Master Training</h3>
            <button onClick={() => setActiveTip((activeTip + 1) % gitTips.length)} className="btn-glass" style={{ padding: '6px 14px', fontSize: '0.75rem' }}>Keyingisi</button>
        </div>
        <motion.div 
            key={activeTip}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            style={{ padding: '2rem', background: 'rgba(0,0,0,0.3)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '140px' }}
        >
            <code style={{ color: 'var(--accent-secondary)', fontSize: '1.3rem', display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>{gitTips[activeTip].cmd}</code>
            <p style={{ color: 'var(--text-main)', fontSize: '0.9rem', opacity: 0.8 }}>{gitTips[activeTip].desc}</p>
        </motion.div>
      </div>

      <div className="bento-card span-2">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}><Radio size={20} color="var(--accent-secondary)" /> So'nggi Harakatlar (Live)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {events.length > 0 ? events.slice(0, 3).map((ev, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 15px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        <div style={{ color: 'var(--accent-primary)', padding: '8px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '10px' }}><Zap size={14} /></div>
                        <div>
                            <div style={{ fontWeight: '600' }}>{ev?.type?.replace('Event', '') || 'Harakat'}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>{ev?.repo?.name || 'Noma\'lum repo'}</div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatTimeAgo(ev.created_at)}</div>
                </div>
            )) : <p style={{ color: 'var(--text-muted)' }}>Yaqin orada harakat yo'q.</p>}
        </div>
      </div>

      {/* Testing Modal */}
      <AnimatePresence>
        {activeTest && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 2000, padding: '4rem 1rem', overflowY: 'auto', backdropFilter: 'blur(20px)' }}
            >
                <div style={{ maxWidth: '750px', margin: '0 auto' }}>
                    {!testFinished ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                                <div>
                                    <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{activeTest.title}</h2>
                                    <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6' }}>Diqqat bilan yeching</span>
                                </div>
                                <button onClick={() => setActiveTest(null)} className="btn-glass">YOPISH</button>
                            </div>
                            {activeTest.questions.map((q, idx) => (
                                <div key={idx} className="bento-card" style={{ marginBottom: '1.2rem', textAlign: 'left', border: answers[idx] !== undefined ? '1px solid var(--accent-primary)' : '' }}>
                                    <p style={{ marginBottom: '1.2rem', fontSize: '1.1rem', fontWeight: '600' }}>{idx + 1}. {q.text}</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        {q.options.map((opt, oIdx) => (
                                            <button key={oIdx} onClick={() => setAnswers({...answers, [idx]: oIdx})} className={answers[idx] === oIdx ? 'btn-cyber' : 'btn-glass'} style={{ textAlign: 'left', justifyContent: 'flex-start', padding: '12px 15px', color: answers[idx] === oIdx ? 'var(--bg-dark)' : 'white' }}>{opt}</button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <button onClick={handleSubmitTest} disabled={Object.keys(answers).length < activeTest.questions.length} className="btn-cyber" style={{ width: '100%', padding: '1.5rem', fontSize: '1.1rem', marginTop: '2rem', justifyContent: 'center' }}>TESTNI YAKUNLASH VA NATIJANI YUBORISH</button>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '4rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="level-badge" style={{ width: '220px', height: '220px', margin: '0 auto 2rem', border: '8px solid var(--accent-secondary)' }}>
                                <span style={{ fontSize: '1.5rem', color: 'black' }}>NATIJA</span>
                                <span style={{ fontSize: '6rem', fontWeight: '900', color: 'black' }}>{score}%</span>
                            </motion.div>
                            <h2 style={{ fontSize: '3.5rem', marginBottom: '1rem' }} className="text-gradient">Tabriklaymiz!</h2>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '3rem' }}>Sizning ballingiz hisoblandi va Dashboardga qo'shildi.</p>
                            <button onClick={() => { setActiveTest(null); setTestFinished(false); setAnswers({}); }} className="btn-cyber" style={{ margin: '0 auto', padding: '1.2rem 3rem', fontSize: '1.2rem' }}>DASHBOARDGA QAYTISH</button>
                        </div>
                    )}
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentDashboard;
