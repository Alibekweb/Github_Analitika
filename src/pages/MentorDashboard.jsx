import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Activity, Trash, Award, BookOpen, Send, CheckCircle, PieChart, TrendingUp, Zap, Target, BarChart3 } from 'lucide-react';
import { fetchUserProfile, fetchUserRepos, fetchUserEvents, fetchTests, createTest, fetchAllResults, calculateConsistency, extractTechFocus } from '../services/githubApi';
import StudentDashboard from './StudentDashboard';
import { motion, AnimatePresence } from 'framer-motion';

const MentorDashboard = () => {
  const [students, setStudents] = useState([]);
  const [studentStats, setStudentStats] = useState([]);
  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showTestManager, setShowTestManager] = useState(false);
  const [newTest, setNewTest] = useState({ title: '', questions: [{ text: '', options: ['', '', '', ''], correct: 0 }] });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [newUsername, setNewUsername] = useState('');

  const loadAll = async () => {
    setLoading(true);
    const savedStudents = JSON.parse(localStorage.getItem('git_students') || '[]');
    setStudents(savedStudents);
    
    // Fetch from Backend
    const t = await fetchTests();
    const r = await fetchAllResults();
    setTests(t);
    setResults(r);

    if (savedStudents.length > 0) {
        const stats = await Promise.all(
            savedStudents.map(async (u) => {
                try {
                    const profile = await fetchUserProfile(u);
                    const { repos } = await fetchUserRepos(u);
                    const { events, latestAction } = await fetchUserEvents(u);
                    
                    const consistency = calculateConsistency(events);
                    const focus = extractTechFocus(repos);
                    const totalStars = repos.reduce((acc, r) => acc + r.stargazers_count, 0);

                    return { ...profile, totalStars, latestAction, consistency, focus, repos };
                } catch (e) { return { login: u, error: true }; }
            })
        );
        setStudentStats(stats);
    }
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, []);

  const handleCreateTest = async () => {
    if (!newTest.title) return alert("Sarlavha kiriting");
    await createTest(newTest);
    setShowTestManager(false);
    setNewTest({ title: '', questions: [{ text: '', options: ['', '', '', ''], correct: 0 }] });
    loadAll();
  };

  const addStudent = async (e) => {
    e.preventDefault();
    if (!newUsername) return;
    const s = [...students, newUsername.toLowerCase()];
    localStorage.setItem('git_students', JSON.stringify(s));
    setStudents(s);
    setNewUsername('');
    loadAll();
  };

  return (
    <div className="bento-container" style={{ paddingBottom: '5rem' }}>
      {/* 1. Integrated Control Panel */}
      <div className="bento-card span-3">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>Mentor Command Center</h1>
                <p style={{ color: 'var(--text-muted)' }}>Real-vaqt monitoring va strategik boshqaruv.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
                <div className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-primary)' }}><Activity size={14} /> LIVE</div>
                <div className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Zap size={14} /> ACTIVE</div>
            </div>
        </div>
        
        <form onSubmit={addStudent} style={{ display: 'flex', gap: '1rem', marginTop: '2rem', maxWidth: '600px' }}>
            <input 
                type="text" placeholder="Talaba GitHub Username..." value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="btn-glass" style={{ flex: 1, textAlign: 'left', borderRadius: '16px', padding: '15px' }}
            />
            <button type="submit" className="btn-cyber" style={{ padding: '0 2rem' }}>Qo'shish</button>
        </form>
      </div>

      {/* 2. Global Intelligence Stats */}
      <div className="bento-card" style={{ textAlign: 'center' }}>
        <div style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '10px' }}>AVG CONSISTENCY</div>
        <div style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--accent-primary)' }}>
            {studentStats.length > 0 ? Math.round(studentStats.reduce((acc, s) => acc + (s.consistency || 0), 0) / studentStats.length) : 0}%
        </div>
        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Guruhning o'rtacha barqarorligi</p>
      </div>

      <motion.div 
        whileHover={{ scale: 1.02 }}
        onClick={() => setShowTestManager(true)}
        className="bento-card" 
        style={{ cursor: 'pointer', borderColor: 'var(--accent-secondary)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <BookOpen size={24} color="var(--accent-secondary)" />
            <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>MANAGER</span>
        </div>
        <h3 style={{ fontSize: '1.2rem' }}>Test Markazi</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{tests.length} ta faol testlar</p>
        <div className="btn-glass" style={{ marginTop: '1rem', width: '100%', fontSize: '0.8rem' }}>Boshqarish</div>
      </motion.div>

      {/* 3. Enhanced Student Monitoring Cards */}
      {studentStats.map((student, idx) => (
        <motion.div 
            key={idx} 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bento-card span-2" 
            style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <img src={student.avatar_url} style={{ width: '60px', height: '60px', borderRadius: '20px', border: '2px solid var(--border-glass)' }} alt="" />
                    <div>
                        <h4 style={{ fontSize: '1.2rem' }}>{student.name || student.login}</h4>
                        <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                            {student.focus?.map((f, i) => (
                                <span key={i} style={{ fontSize: '0.65rem', padding: '2px 8px', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', color: 'var(--accent-primary)' }}>{f}</span>
                            ))}
                        </div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CONSISTENCY</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: student.consistency > 70 ? 'var(--accent-primary)' : '#f59e0b' }}>{student.consistency}%</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => setSelectedStudent(student.login)} className="btn-glass" style={{ padding: '8px' }}><Activity size={18} /></button>
                </div>
            </div>

            {/* Performance Radar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <div className="glass" style={{ padding: '12px', textAlign: 'center', borderRadius: '16px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{student.public_repos}</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>PROJECTS</div>
                </div>
                <div className="glass" style={{ padding: '12px', textAlign: 'center', borderRadius: '16px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{student.totalStars}</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>STARS</div>
                </div>
                <div className="glass" style={{ padding: '12px', textAlign: 'center', borderRadius: '16px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-secondary)' }}>
                        {results.filter(r => r.student === student.login).reduce((acc, curr) => acc + curr.score, 0) / (results.filter(r => r.student === student.login).length || 1)}%
                    </div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>TEST AVG</div>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '10px' }}>
                <Zap size={14} color="var(--accent-primary)" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{student.latestAction}</span>
            </div>
        </motion.div>
      ))}

      {/* 4. Modals */}
      <AnimatePresence>
        {showTestManager && (
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 2000, overflowY: 'auto', padding: '4rem 2rem' }}
            >
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem' }}>
                        <h2 className="text-gradient" style={{ fontSize: '2.5rem' }}>Test Management Center</h2>
                        <button onClick={() => setShowTestManager(false)} className="btn-cyber">NAZORATGA QAYTISH</button>
                    </div>

                    <div className="bento-card" style={{ marginBottom: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Yangi Bilim Sinovi Yaratish</h3>
                        <input 
                            type="text" placeholder="Test Sarlavhasi (Masalan: React Advanced)..." 
                            value={newTest.title} onChange={(e) => setNewTest({...newTest, title: e.target.value})}
                            className="btn-glass" style={{ width: '100%', textAlign: 'left', marginBottom: '1rem', padding: '15px' }}
                        />
                        {newTest.questions.map((q, qIdx) => (
                            <div key={qIdx} style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <input 
                                    placeholder="Savol matni..." value={q.text} 
                                    onChange={(e) => {
                                        const qs = [...newTest.questions];
                                        qs[qIdx].text = e.target.value;
                                        setNewTest({...newTest, questions: qs});
                                    }}
                                    className="btn-glass" style={{ width: '100%', textAlign: 'left', marginBottom: '1.5rem', border: 'none' }}
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    {[0,1,2,3].map(oIdx => (
                                        <div key={oIdx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
                                                className="btn-glass" style={{ flex: 1, fontSize: '0.85rem' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setNewTest({...newTest, questions: [...newTest.questions, { text: '', options: ['', '', '', ''], correct: 0 }]})} className="btn-glass" style={{ flex: 1 }}>+ Savol qo'shish</button>
                            <button onClick={handleCreateTest} className="btn-cyber" style={{ flex: 2 }}>TESTNI CHIQARISH</button>
                        </div>
                    </div>

                    <div className="bento-card">
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}><BarChart3 size={20} color="var(--accent-primary)" /> So'nggi Natijalar</h3>
                        {results.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>Hali natijalar yo'q.</p> : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'white' }}>
                                <thead>
                                    <tr style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'left' }}>
                                        <th style={{ padding: '10px' }}>TALABA</th>
                                        <th style={{ padding: '10px' }}>TEST</th>
                                        <th style={{ padding: '10px' }}>BALL</th>
                                        <th style={{ padding: '10px' }}>SANA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.slice().reverse().map((r, i) => (
                                        <tr key={i} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '15px 10px', fontWeight: '600' }}>{r.student}</td>
                                            <td style={{ padding: '15px 10px', fontSize: '0.85rem' }}>{tests.find(t => t.id === r.testId)?.title || 'Test'}</td>
                                            <td style={{ padding: '15px 10px', color: 'var(--accent-primary)', fontWeight: 'bold' }}>{r.score}%</td>
                                            <td style={{ padding: '15px 10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(r.timestamp).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </motion.div>
        )}

        {selectedStudent && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(15px)', zIndex: 2000, overflow: 'auto', padding: '2rem' }}
            onClick={() => setSelectedStudent(null)}
          >
             <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative' }} onClick={e => e.stopPropagation()}>
                <button onClick={() => setSelectedStudent(null)} className="btn-cyber" style={{ position: 'fixed', top: '2rem', right: '4rem', zIndex: 100 }}>YOPISH</button>
                <StudentDashboard username={selectedStudent} hideSearch={true} />
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MentorDashboard;
