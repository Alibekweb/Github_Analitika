import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Activity, Trash, Award, BookOpen, Send, CheckCircle, PieChart, TrendingUp, Zap, Target, BarChart3, RefreshCw, Clock, Users, Star, Layers } from 'lucide-react';
import { fetchUserProfile, fetchUserRepos, fetchUserEvents, fetchTests, createTest, fetchAllResults, calculateConsistency, extractTechFocus, fetchStudents, saveStudent, deleteStudent, fetchServerHealth } from '../services/githubApi';
import StudentDashboard from './StudentDashboard';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_AVATAR = (name) => `https://ui-avatars.com/api/?name=${name}&background=10b981&color=fff`;

const MentorDashboard = () => {
  const [students, setStudents] = useState([]);
  const [studentStats, setStudentStats] = useState([]);
  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(new Date());
  const [showTestManager, setShowTestManager] = useState(false);
  const [serverHealth, setServerHealth] = useState(null);
  const [newTest, setNewTest] = useState({ title: '', questions: [{ text: '', options: ['', '', '', ''], correct: 0 }] });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [newUsername, setNewUsername] = useState('');

  const loadAll = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    else setSyncing(true);
    
    try {
        // Fetch students from Backend
        const savedStudents = await fetchStudents();
        setStudents(savedStudents);

        // Fetch Health, Tests, Results from Backend
        const [health, t, r] = await Promise.all([
            fetchServerHealth(),
            fetchTests(),
            fetchAllResults()
        ]);
        
        setServerHealth(health);
        setTests(t);
        setResults(r);

        if (savedStudents.length > 0) {
            const stats = await Promise.all(
                savedStudents.map(async (u) => {
                    try {
                        const profile = await fetchUserProfile(u);
                        const { repos, totalStars } = await fetchUserRepos(u);
                        const { events, latestAction } = await fetchUserEvents(u);
                        
                        const consistency = calculateConsistency(events);
                        const focus = extractTechFocus(repos);
                        
                        // Calculate Level for Mentor View
                        const studentResults = r.filter(res => res.student.toLowerCase() === u.toLowerCase());
                        const avgTest = studentResults.length > 0 ? studentResults.reduce((acc, rs) => acc + rs.score, 0) / studentResults.length : 0;
                        const xp = (totalStars * 10) + (repos.length * 5) + (avgTest * 2);
                        const level = Math.floor(Math.sqrt(xp / 10)) + 1;

                        return { ...profile, totalStars, latestAction, consistency, focus, repos, level };
                    } catch (e) { return { login: u, error: true }; }
                })
            );
            setStudentStats(stats);
            // Publicly Publish the refreshed Leaderboard to the backend
            await publishLeaderboard(stats);
        } else {
            setStudentStats([]);
            await publishLeaderboard([]);
        }
        setLastSync(new Date());
    } catch (error) {
        console.error("Sync error:", error);
    } finally {
        setLoading(false);
        setSyncing(false);
    }
  }, []);

  useEffect(() => { 
    loadAll(); 
    const interval = setInterval(() => loadAll(true), 120000); // Sync every 2 mins
    return () => clearInterval(interval);
  }, [loadAll]);

  const handleCreateTest = async () => {
    if (!newTest.title) return alert("Sarlavha kiriting");
    await createTest(newTest);
    setShowTestManager(false);
    setNewTest({ title: '', questions: [{ text: '', options: ['', '', '', ''], correct: 0 }] });
    loadAll();
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!newUsername) return;
    
    try {
        const res = await saveStudent(newUsername);
        if (res.success) {
            setNewUsername('');
            await loadAll(true);
        } else {
            alert("Xatolik: Talabani saqlab bo'lmadi");
        }
    } catch (err) {
        alert("Server bilan aloqa uzildi");
    }
  };

  const handleRemoveStudent = async (username) => {
    if (window.confirm(`${username} ni o'chirishni xohlaysizmi?`)) {
        await deleteStudent(username);
        loadAll(true);
    }
  };

  if (loading && studentStats.length === 0) return <div style={{ padding: '10rem', textAlign: 'center' }}><div className="loader"></div><p style={{ marginTop: '20px', color: 'var(--text-muted)' }}>Mentor boshqaruv paneli yuklanmoqda...</p></div>;

  return (
    <div className="executive-layout">
      {/* 1. Sticky Compact Header */}
      <header className="executive-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <h2 className="text-gradient" style={{ fontSize: '1.5rem', margin: 0 }}>Command Center</h2>
            <div style={{ height: '24px', width: '1px', background: 'var(--border-glass)' }}></div>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <div className="badge pulse" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-primary)', fontSize: '0.6rem' }}>
                    <Activity size={10} /> SERVER: {serverHealth?.status || 'OFFLINE'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    <Clock size={10} /> {lastSync.toLocaleTimeString()}
                    {syncing && <RefreshCw size={10} className="spin" style={{ color: 'var(--accent-primary)' }} />}
                </div>
            </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <form onSubmit={handleAddStudent} style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                    type="text" placeholder="Talaba GitHub Username..." value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="btn-glass" style={{ padding: '8px 15px', fontSize: '0.8rem', width: '200px' }}
                />
                <button type="submit" className="btn-cyber" style={{ padding: '8px 15px' }}><Plus size={16} /> Qo'shish</button>
            </form>
            <button onClick={() => loadAll(true)} disabled={syncing} className="btn-glass" style={{ padding: '8px 15px', color: 'var(--accent-primary)' }}>
                <RefreshCw size={16} className={syncing ? 'spin' : ''} />
            </button>
        </div>
      </header>

      {/* 2. Compact Stats Bar */}
      <div className="executive-stats-bar">
          <div className="bento-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ padding: '10px', background: 'rgba(16,185,129,0.1)', borderRadius: '12px' }}><Users size={20} color="var(--accent-primary)" /></div>
              <div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>TOTAL STUDENTS</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{students.length}</div>
              </div>
          </div>
          <div className="bento-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ padding: '10px', background: 'rgba(190,242,100,0.1)', borderRadius: '12px' }}><TrendingUp size={20} color="var(--accent-secondary)" /></div>
              <div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>AVG CONSISTENCY</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-secondary)' }}>
                      {studentStats.length > 0 ? Math.round(studentStats.reduce((acc, s) => acc + (s.consistency || 0), 0) / studentStats.length) : 0}%
                  </div>
              </div>
          </div>
          <motion.div 
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowTestManager(true)}
            className="bento-card" 
            style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', border: '1px solid var(--accent-secondary)' }}
          >
              <div style={{ padding: '10px', background: 'rgba(190,242,100,0.1)', borderRadius: '12px' }}><BookOpen size={20} color="var(--accent-secondary)" /></div>
              <div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>ACTIVE TESTS</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{tests.length}</div>
              </div>
          </motion.div>
          <div className="bento-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ padding: '10px', background: 'rgba(16,185,129,0.1)', borderRadius: '12px' }}><Award size={20} color="var(--accent-primary)" /></div>
              <div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>DATABASE OPS</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{serverHealth?.database?.results || 0} Results</div>
              </div>
          </div>
      </div>

      {/* 3. Main Data Area with Internal Scroll */}
      <div className="main-content-scroll">
          <table className="compact-table">
              <thead>
                  <tr>
                      <th>Student</th>
                      <th>Level</th>
                      <th>Consistency</th>
                      <th>Stats</th>
                      <th>Focus</th>
                      <th>Latest Action</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
              </thead>
              <tbody>
                  {studentStats.map((student, idx) => (
                      <tr key={idx}>
                          <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <img 
                                    src={student.avatar_url || DEFAULT_AVATAR(student.login)} 
                                    style={{ width: '32px', height: '32px', borderRadius: '10px', objectFit: 'cover' }} 
                                    alt="" 
                                    onError={(e) => { e.target.src = DEFAULT_AVATAR(student.login); }}
                                  />
                                  <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{student.name || student.login}</span>
                              </div>
                          </td>
                          <td>
                              <div className="badge" style={{ background: 'rgba(190,242,100,0.1)', color: 'var(--accent-secondary)' }}>Lvl {student.level}</div>
                          </td>
                          <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <div className="progress-container" style={{ width: '60px', margin: 0 }}>
                                      <div className="progress-fill" style={{ width: `${student.consistency}%` }}></div>
                                  </div>
                                  <span style={{ fontSize: '0.8rem', fontWeight: '700', color: student.consistency > 70 ? 'var(--accent-primary)' : '#f59e0b' }}>{student.consistency}%</span>
                              </div>
                          </td>
                          <td>
                              <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem' }}>
                                  <span title="Repozitoriyalar" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Layers size={12} /> {student.public_repos}</span>
                                  <span title="Yulduzlar" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Star size={12} /> {student.totalStars}</span>
                              </div>
                          </td>
                          <td>
                              <div style={{ display: 'flex', gap: '4px' }}>
                                  {student.focus?.slice(0, 2).map((f, i) => (
                                      <span key={i} style={{ fontSize: '0.6rem', padding: '2px 6px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: 'var(--accent-primary)' }}>{f}</span>
                                  ))}
                              </div>
                          </td>
                          <td>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <Zap size={10} color="var(--accent-primary)" /> {student.latestAction?.length > 25 ? student.latestAction.substring(0, 25) + '...' : student.latestAction}
                              </div>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                  <button onClick={() => setSelectedStudent(student.login)} className="btn-glass" style={{ padding: '6px 10px' }} title="Batafsil"><Activity size={14} /></button>
                                  <button onClick={() => handleRemoveStudent(student.login)} className="btn-glass" style={{ padding: '6px 10px', color: '#ef4444' }} title="O'chirish"><Trash2 size={14} /></button>
                              </div>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>

      {/* 4. Modals */}
      <AnimatePresence>
        {showTestManager && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)', zIndex: 2000, overflowY: 'auto', padding: '2rem' }}
            >
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div className="executive-header" style={{ marginBottom: '2rem' }}>
                        <h2 className="text-gradient">Test Management Center</h2>
                        <button onClick={() => setShowTestManager(false)} className="btn-cyber">YOPISH</button>
                    </div>

                    <div className="bento-card" style={{ marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Yangi Bilim Sinovi Yaratish</h3>
                        <input 
                            type="text" placeholder="Test Sarlavhasi..." 
                            value={newTest.title} onChange={(e) => setNewTest({...newTest, title: e.target.value})}
                            className="btn-glass" style={{ width: '100%', marginBottom: '1rem', padding: '12px' }}
                        />
                        {newTest.questions.map((q, qIdx) => (
                            <div key={qIdx} style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <input 
                                    placeholder="Savol matni..." value={q.text} 
                                    onChange={(e) => {
                                        const qs = [...newTest.questions];
                                        qs[qIdx].text = e.target.value;
                                        setNewTest({...newTest, questions: qs});
                                    }}
                                    className="btn-glass" style={{ width: '100%', marginBottom: '0.8rem', border: 'none', background: 'transparent' }}
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    {[0,1,2,3].map(oIdx => (
                                        <div key={oIdx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <input type="radio" checked={q.correct === oIdx} onChange={() => {
                                                const qs = [...newTest.questions];
                                                qs[qIdx].correct = oIdx;
                                                setNewTest({...newTest, questions: qs});
                                            }} />
                                            <input 
                                                placeholder={`Variant ${oIdx + 1}`} value={q.options[oIdx]}
                                                onChange={(e) => {
                                                    const qs = [...newTest.questions];
                                                    qs[qIdx].options[oIdx] = e.target.value;
                                                    setNewTest({...newTest, questions: qs});
                                                }}
                                                className="btn-glass" style={{ flex: 1, fontSize: '0.75rem', padding: '8px' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setNewTest({...newTest, questions: [...newTest.questions, { text: '', options: ['', '', '', ''], correct: 0 }]})} className="btn-glass" style={{ flex: 1, fontSize: '0.8rem' }}>+ Savol</button>
                            <button onClick={handleCreateTest} className="btn-cyber" style={{ flex: 2, fontSize: '0.8rem' }}>TESTNI CHIQARISH</button>
                        </div>
                    </div>

                    <div className="bento-card">
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1rem' }}><BarChart3 size={18} color="var(--accent-primary)" /> So'nggi Natijalar</h3>
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                                <thead>
                                    <tr style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'left' }}>
                                        <th style={{ padding: '10px' }}>TALABA</th>
                                        <th style={{ padding: '10px' }}>TEST</th>
                                        <th style={{ padding: '10px' }}>BALL</th>
                                        <th style={{ padding: '10px' }}>SANA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.slice().reverse().map((r, i) => (
                                        <tr key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '10px', fontSize: '0.8rem', fontWeight: '600' }}>{r.student}</td>
                                            <td style={{ padding: '10px', fontSize: '0.75rem' }}>{tests.find(t => t.id === r.testId)?.title || 'Test'}</td>
                                            <td style={{ padding: '10px', color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '0.8rem' }}>{r.score}%</td>
                                            <td style={{ padding: '10px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(r.timestamp).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </motion.div>
        )}

        {selectedStudent && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(20px)', zIndex: 2000, overflow: 'auto' }}
            onClick={() => setSelectedStudent(null)}
          >
             <div style={{ maxWidth: '1400px', margin: '2vh auto', height: '96vh', position: 'relative' }} onClick={e => e.stopPropagation()}>
                <button 
                  onClick={() => setSelectedStudent(null)} 
                  className="btn-cyber" 
                  style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 3000 }}
                >
                  <Plus size={16} style={{ transform: 'rotate(45deg)' }} /> YOPISH
                </button>
                <div style={{ height: '100%', overflowY: 'auto', borderRadius: '30px', padding: '1rem' }}>
                    <StudentDashboard username={selectedStudent} hideSearch={true} />
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MentorDashboard;
