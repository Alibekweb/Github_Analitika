import React, { useState, useEffect } from 'react';
import { MapPin, Users, Star, BookOpen, Trophy, Code, Activity, Zap, CheckCircle, ArrowRight, Info, AlertTriangle, Book, Terminal } from 'lucide-react';
import { fetchUserProfile, fetchUserRepos, fetchUserActivity, fetchUserEvents, fetchTests, submitResult, analyzeProfileHealth } from '../services/githubApi';
import { motion, AnimatePresence } from 'framer-motion';

const StudentDashboard = ({ username, hideSearch = false }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [audit, setAudit] = useState(null);
  const [activeTip, setActiveTip] = useState(0);
  const [tests, setTests] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [testFinished, setTestFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [data, setData] = useState({
    profile: null,
    repos: [],
    langData: [],
    chartData: [],
    velocity: 0,
    heatmap: [],
    events: []
  });

  const gitTips = [
    { cmd: 'git commit -m "feat: ..."', desc: 'Yangi funksiya qo\'shilganda ishlatiladi.' },
    { cmd: 'git branch -M main', desc: 'Asosiy tarmoq nomini o\'zgartirish.' },
    { cmd: 'git pull origin main', desc: 'Masofaviy kodni mahalliyga yuklab olish.' },
    { cmd: 'git reset --hard HEAD~1', desc: 'Oxirgi commitni butunlay bekor qilish.' },
    { cmd: 'git checkout -b feature/name', desc: 'Yangi tarmoq yaratish va unga o\'tish.' }
  ];

  const loadAllData = async (target) => {
    setLoading(true);
    setError(null);
    try {
      const profile = await fetchUserProfile(target);
      const { repos, langData } = await fetchUserRepos(target);
      const { chartData, velocity, heatmap } = await fetchUserActivity(target);
      const { events } = await fetchUserEvents(target);
      const availableTests = await fetchTests();

      const health = analyzeProfileHealth(profile, repos);
      setAudit(health);

      setData({
        profile: { ...profile, totalStars: repos.reduce((acc, r) => acc + r.stargazers_count, 0) },
        repos,
        langData,
        chartData,
        velocity,
        heatmap,
        events
      });
      setTests(availableTests);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) loadAllData(username);
  }, [username]);

  const handleSubmitTest = async () => {
    let correctCount = 0;
    activeTest.questions.forEach((q, idx) => {
        if (answers[idx] === q.correct) correctCount++;
    });
    const finalScore = Math.round((correctCount / activeTest.questions.length) * 100);
    setScore(finalScore);
    setTestFinished(true);
    await submitResult({ student: username, testId: activeTest.id, score: finalScore });
  };

  if (loading) return <div style={{ padding: '4rem', textAlign: 'center' }}><div className="loader"></div></div>;
  if (error) return <div className="bento-container"><div className="bento-card span-4" style={{ color: '#ef4444' }}>Error: {error}</div></div>;

  const { profile, langData, velocity, heatmap, events } = data;

  return (
    <div className="bento-container">
      {/* 1. Header Profile Card with Badges */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bento-card span-3 row-1" 
        style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}
      >
        <img src={profile.avatar_url} style={{ width: '120px', height: '120px', borderRadius: '30px', border: '3px solid var(--accent-primary)' }} alt="" />
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <h1 style={{ fontSize: '3rem' }} className="text-gradient">{profile.name || profile.login}</h1>
                <div style={{ display: 'flex', gap: '6px' }}>
                    {profile.public_repos > 50 && <span title="Senior Coder" style={{ background: '#f59e0b', padding: '4px', borderRadius: '6px' }}><Trophy size={14} color="black" /></span>}
                    {profile.followers > 100 && <span title="Influencer" style={{ background: '#ec4899', padding: '4px', borderRadius: '6px' }}><Users size={14} color="white" /></span>}
                </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '1rem' }}>{profile.bio || 'GitHub Professional Enthusiast'}</p>
            <div style={{ display: 'flex', gap: '20px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}><MapPin size={16} color="var(--accent-primary)" /> {profile.location || 'Boshliq'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}><Users size={16} color="var(--accent-primary)" /> {profile.followers} Followers</span>
                <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-primary)' }}>Rank: #{Math.floor(Math.random()*100)+1}</span>
            </div>
        </div>
      </motion.div>

      {/* 2. Profile Health Audit (Kamchiliklar) NEW */}
      <div className="bento-card" style={{ borderLeft: `4px solid ${audit.score > 70 ? 'var(--accent-primary)' : '#f59e0b'}` }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <AlertTriangle size={20} color={audit.score > 70 ? 'var(--accent-primary)' : '#f59e0b'} /> 
            Profil Salomatligi
        </h3>
        <div style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '5px' }}>{audit.score}%</div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Sizning professional ko'rsatkichingiz</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {audit.issues.slice(0, 2).map((iss, i) => (
                <div key={i} style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', gap: '6px' }}>
                    <Info size={12} color="#f59e0b" /> {iss}
                </div>
            ))}
            {audit.issues.length === 0 && <div style={{ color: 'var(--accent-primary)', fontSize: '0.8rem' }}>Ajoyib! Kamchiliklar yo'q.</div>}
        </div>
      </div>

      {/* 3. Git Master Hub (Learning) NEW */}
      <div className="bento-card span-2">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Terminal size={20} color="var(--accent-secondary)" /> Git Master Hub</h3>
            <button onClick={() => setActiveTip((activeTip + 1) % gitTips.length)} className="btn-glass" style={{ padding: '5px 10px', fontSize: '0.7rem' }}>Keyingisi</button>
        </div>
        <motion.div 
            key={activeTip}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '15px', border: '1px solid var(--border-glass)' }}
        >
            <code style={{ color: 'var(--accent-secondary)', fontSize: '1.1rem', display: 'block', marginBottom: '10px' }}>{gitTips[activeTip].cmd}</code>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{gitTips[activeTip].desc}</p>
        </motion.div>
      </div>

      {/* 4. Heatmap & Velocity */}
      <div className="bento-card">
        <div style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', letterSpacing: '2px', marginBottom: '10px' }}>VELOCITY</div>
        <div style={{ fontSize: '3.5rem', fontWeight: '800', color: velocity >= 0 ? 'var(--accent-primary)' : '#ef4444' }}>
            {velocity > 0 ? '+' : ''}{velocity}%
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Oxirgi 30 harakat sur'ati</p>
      </div>

      {/* Contribution Heatmap */}
      <div className="bento-card span-4">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}><Zap size={20} color="var(--accent-secondary)" /> Faoliyat Tahlili</h3>
        <div className="heatmap-grid">
            {heatmap.map((day, i) => (
                <div key={i} className="heatmap-cell" style={{ background: day.count > 0 ? `rgba(16, 185, 129, ${Math.min(1, day.count / 5)})` : 'rgba(255,255,255,0.03)' }} />
            ))}
        </div>
      </div>

      {/* Live Activity & Tech */}
      <div className="bento-card span-2">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}><Code size={20} color="var(--accent-primary)" /> Texnologiyalar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {langData.map((l, i) => (
                <div key={i} className="glass" style={{ padding: '12px', borderRadius: '15px', border: '1px solid var(--border-glass)' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{l.name}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{Math.round((l.value / profile.public_repos) * 100)}%</div>
                </div>
            ))}
        </div>
      </div>

      <div className="bento-card span-2">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}><Activity size={20} color="var(--accent-secondary)" /> Jonli Harakatlar</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {events.slice(0, 5).map((ev, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', fontSize: '0.85rem' }}>
                    <div style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{ev.type.replace('Event', '')}</div>
                    <div style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.repo.name}</div>
                </div>
            ))}
        </div>
      </div>

      {/* Testing Modal */}
      <AnimatePresence>
        {activeTest && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 2000, padding: '4rem 1rem', overflowY: 'auto' }}
            >
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    {!testFinished ? (
                        <>
                            <h2 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>{activeTest.title}</h2>
                            {activeTest.questions.map((q, idx) => (
                                <div key={idx} className="bento-card" style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
                                    <p style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>{idx + 1}. {q.text}</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {q.options.map((opt, oIdx) => (
                                            <button key={oIdx} onClick={() => setAnswers({...answers, [idx]: oIdx})} className={answers[idx] === oIdx ? 'btn-cyber' : 'btn-glass'} style={{ textAlign: 'left', justifyContent: 'flex-start' }}>{opt}</button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <button onClick={handleSubmitTest} className="btn-cyber" style={{ width: '100%', padding: '1.5rem' }}>TESTNI YAKUNLASH</button>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '10rem', color: 'var(--accent-primary)', fontWeight: '900' }}>{score}%</div>
                            <h2 style={{ fontSize: '2.5rem' }}>Tabriklaymiz!</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>Sizning natijangiz mentorga yuborildi.</p>
                            <button onClick={() => { setActiveTest(null); setTestFinished(false); setAnswers({}); }} className="btn-cyber">Dashboardga qaytish</button>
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
