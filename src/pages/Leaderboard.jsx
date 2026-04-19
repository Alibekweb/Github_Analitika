import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Crown, Star, Users, Award, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { fetchLeaderboard } from '../services/githubApi';

const Leaderboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadLeaderboard = async () => {
            setLoading(true);
            try {
                const stats = await fetchLeaderboard();
                if (Array.isArray(stats)) {
                    const sorted = stats.map(s => ({
                        ...s,
                        score: s.score || Math.round(((s.public_repos || 0) * 5) + (s.totalStars || 0) * 10 + ((s.followers || 0) * 3))
                    })).sort((a, b) => (b.score || 0) - (a.score || 0));
                    setStudents(sorted);
                }
            } catch (error) {
                console.error("Leaderboard error:", error);
            } finally {
                setLoading(false);
            }
        };
        loadLeaderboard();
    }, []);

    const getRankStyles = (index) => {
        if (index === 0) return { icon: <Crown size={32} color="#fbbf24" />, color: '#fbbf24', label: 'CHAMPION' };
        if (index === 1) return { icon: <Medal size={28} color="#94a3b8" />, color: '#94a3b8', label: 'ELITE' };
        if (index === 2) return { icon: <Medal size={28} color="#b45309" />, color: '#b45309', label: 'PRO' };
        return { icon: <Award size={20} color="var(--text-muted)" />, color: 'var(--text-muted)', label: 'RISING' };
    };

    return (
        <div className="bento-container" style={{ paddingBottom: '5rem' }}>
            {/* Header Block */}
            <div className="bento-card span-4" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }} className="text-gradient">Global Leaderboard</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Top GitHub performers within the ecosystem. Real data, real progress.</p>
            </div>

            {/* Podium Blocks */}
            {students.slice(0, 3).map((student, i) => {
                const styles = getRankStyles(i);
                return (
                    <motion.div 
                        key={student.login}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`bento-card ${i === 0 ? 'span-2' : ''}`}
                        style={{ 
                            border: `2px solid ${styles.color}33`,
                            textAlign: 'center',
                            background: `linear-gradient(135deg, ${styles.color}05, transparent)`
                        }}
                    >
                        <div style={{ marginBottom: '1rem' }}>{styles.icon}</div>
                        <div style={{ fontSize: '0.8rem', color: styles.color, letterSpacing: '2px', fontWeight: 'bold' }}>{styles.label}</div>
                        <img src={student.avatar_url} style={{ width: '80px', height: '80px', borderRadius: '24px', margin: '1rem auto', border: `2px solid ${styles.color}` }} alt="" />
                        <h2 style={{ fontSize: '1.5rem' }}>{student.name || student.login}</h2>
                        <div style={{ fontSize: '2.5rem', fontWeight: '800', margin: '1rem 0', color: styles.color }}>{student.score} pts</div>
                    </motion.div>
                );
            })}

            {/* List Blocks */}
            <div className="bento-card span-4">
                <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr 150px 150px 150px 100px', gap: '1rem', padding: '1rem', borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '0.8rem', letterSpacing: '1px' }}>
                    <div>#</div>
                    <div>TALABA</div>
                    <div style={{ textAlign: 'center' }}>REPOS</div>
                    <div style={{ textAlign: 'center' }}>STARS</div>
                    <div style={{ textAlign: 'center' }}>FOLLOWERS</div>
                    <div style={{ textAlign: 'center' }}>SCORE</div>
                </div>
                {students.map((student, i) => (
                    <div key={student.login} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 150px 150px 150px 100px', gap: '1rem', padding: '1.5rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.03)', alignItems: 'center' }}>
                        <div style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>{i + 1}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img src={student.avatar_url} style={{ width: '32px', height: '32px', borderRadius: '10px' }} alt="" />
                            <span style={{ fontWeight: '600' }}>{student.name || student.login}</span>
                        </div>
                        <div style={{ textAlign: 'center' }}>{student.public_repos}</div>
                        <div style={{ textAlign: 'center' }}>{student.totalStars || 0}</div>
                        <div style={{ textAlign: 'center' }}>{student.followers}</div>
                        <div style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{student.score}</div>
                    </div>
                ))}
            </div>

            {students.length === 0 && (
                <div className="bento-card span-4" style={{ padding: '5rem', textAlign: 'center' }}>
                     <Trophy size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                     <h3 style={{ color: 'var(--text-muted)' }}>Hozircha reyting bo'sh.</h3>
                     <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Mentor tomonidan o'quvchilar qo'shilishi kerak.</p>
                </div>
            )}
        </div>
    );
};

export default Leaderboard;
