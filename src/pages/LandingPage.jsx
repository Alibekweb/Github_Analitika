import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Github, Activity, Shield, Trophy, Zap, Globe, Cpu, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();

    const features = [
        { icon: <Zap color="#bef264" />, title: 'Real-Vaqt Analitika', desc: 'GitHub-dagi har bir commit va harakatingizni soniyalarda tahlil qiling.' },
        { icon: <Trophy color="#10b981" />, title: 'Global Leaderboard', desc: 'O\'z mahoratingizni boshqalar bilan solishtiring va eng yuqori pog\'onani zabt eting.' },
        { icon: <Shield color="#6366f1" />, title: 'Mentor Monitoring', desc: 'O\'qituvchilar uchun talabalar rivojlanishini nazorat qilishning mukammal vositasi.' },
        { icon: <Cpu color="#ec4899" />, title: 'Bilimni Sinash', desc: 'Tizim ichidagi interaktiv testlar orqali o\'z bilimlaringizni amalda tekshiring.' }
    ];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
            {/* 1. Futuristic Navbar */}
            <nav className="navbar" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)' }}>
                <div className="nav-logo">
                    <div style={{ background: 'var(--accent-primary)', padding: '8px', borderRadius: '10px' }}>
                        <Github size={24} color="black" />
                    </div>
                    <span className="text-gradient">GitAnalitika</span>
                </div>
                <button onClick={() => navigate('/login')} className="btn-cyber">Boshlash <ArrowRight size={18} /></button>
            </nav>

            {/* 2. Hero Section */}
            <section style={{ padding: '12rem 2rem 8rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <span style={{ 
                        padding: '8px 16px', 
                        background: 'rgba(16, 185, 129, 0.1)', 
                        border: '1px solid var(--accent-primary)', 
                        borderRadius: '100px', 
                        fontSize: '0.8rem', 
                        color: 'var(--accent-primary)',
                        letterSpacing: '2px',
                        textTransform: 'uppercase'
                    }}>GitHub Analytics: Professional Edition</span>
                    
                    <h1 style={{ fontSize: '5.5rem', margin: '2rem 0', fontWeight: '900', lineHeight: 1 }}>
                        Dasturlash Faolligingizni <br />
                        <span className="text-gradient">Yuqori Saviyaga O'tkazing</span>
                    </h1>
                    
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
                        O'zbekistondagi ilk professional GitHub analitika platformasi. <br />
                        Real-vaqtda ma'lumotlar, global reyting va bilimni sinash tizimi - barchasi bir joyda.
                    </p>

                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/login')} className="btn-cyber" style={{ padding: '1.2rem 2.5rem', fontSize: '1rem' }}>
                            Bepul Boshlash
                        </button>
                        <button className="btn-glass" style={{ padding: '1.2rem 2.5rem', fontSize: '1rem' }}>
                            Tizim haqida
                        </button>
                    </div>
                </motion.div>

                {/* Animated Background Elements */}
                <div style={{ 
                    position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', 
                    width: '600px', height: '600px', background: 'var(--accent-primary)', 
                    opacity: 0.05, filter: 'blur(120px)', borderRadius: '50%', zIndex: -1 
                }}></div>
            </section>

            {/* 3. Stats Ticker */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '3rem 0', borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)' }}>
                <div className="bento-container" style={{ gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center' }}>
                    {[
                        { val: '1M+', label: 'Tracklangan Commits' },
                        { val: '5k+', label: 'Faol O\'quvchilar' },
                        { val: '99%', label: 'API Aniqlik' },
                        { val: '24/7', label: 'Monitorizatsiya' }
                    ].map((s, i) => (
                        <div key={i}>
                            <h3 style={{ fontSize: '2.5rem', color: 'var(--accent-primary)' }}>{s.val}</h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. Features Bento Grid */}
            <section style={{ padding: '8rem 2rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <h2 style={{ fontSize: '3rem' }}>Nimaga bizning tizim?</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Zamonaviy texnologiyalar va mukammal tahlil.</p>
                </div>

                <div className="bento-container">
                    {features.map((f, i) => (
                        <motion.div 
                            key={i}
                            whileHover={{ y: -10 }}
                            className="bento-card" 
                            style={{ padding: '3rem' }}
                        >
                            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px', width: 'fit-content', marginBottom: '1.5rem' }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 5. How It Works - Detailed Guide */}
            <section style={{ padding: '8rem 2rem', background: 'rgba(16, 185, 129, 0.02)' }}>
                <div className="bento-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', alignItems: 'center', gap: '4rem' }}>
                    <div style={{ textAlign: 'left' }}>
                        <h2 style={{ fontSize: '3rem', marginBottom: '2rem' }}>Qanday qilib <span className="text-gradient">Ishlaydi?</span></h2>
                        {[
                            { step: '01', title: 'GitHub orqali bog\'laning', text: 'Istalgan GitHub username orqali bir necha soniyada ro\'yxatdan o\'ting.' },
                            { step: '02', title: 'Analitika bilan tanishing', text: 'Barcha commits, stars va repo faolliklaringizni modular dashboardda ko\'ring.' },
                            { step: '03', title: 'Bilimingizni oshiring', text: 'Mentorlar tomonidan yuborilgan testlarni ishlang va mahoratingizni tasdiqlang.' }
                        ].map((s, i) => (
                            <div key={i} style={{ display: 'flex', gap: '20px', marginBottom: '2rem' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-secondary)' }}>{s.step}</div>
                                <div>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '5px' }}>{s.title}</h4>
                                    <p style={{ color: 'var(--text-muted)' }}>{s.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bento-card" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}>
                        <Globe size={200} color="var(--accent-primary)" style={{ opacity: 0.1 }} />
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 20, ease: 'linear' }} style={{ position: 'absolute' }}>
                            <Activity size={100} color="var(--accent-primary)" />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* 6. Testimonials */}
            <section style={{ padding: '8rem 2rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <h2 style={{ fontSize: '3rem' }}>O'quvchilar va Mentorlar fikri</h2>
                </div>
                <div className="bento-container">
                    {[
                        { name: 'Azamat S.', role: 'Senior Developer', text: 'Bu platforma menga o\'quvchilarimning real holatini kuzatishda hayratlanarli darajada yordam berdi.' },
                        { name: 'Laylo M.', role: 'Talaba', text: 'GitHub faolligimni vizual ko\'rish stimuldagi eng katta o\'zgarish bo\'ldi. Test tushunchasi esa darsni qiziqarli qildi.' },
                        { name: 'Otabek R.', role: 'Full-stack Mentor', text: 'Tizimning tezligi va dizayni xalqaro standartlarga to\'la javob beradi. Mukammal ish!' }
                    ].map((t, i) => (
                        <div key={i} className="bento-card" style={{ padding: '2rem' }}>
                            <p style={{ fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>"{t.text}"</p>
                            <h4 style={{ color: 'var(--accent-primary)' }}>{t.name}</h4>
                            <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{t.role}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* 7. FAQ Section */}
            <section style={{ padding: '8rem 2rem', background: 'rgba(0,0,0,0.3)' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem', textAlign: 'center' }}>Tez-tez so'raladigan savollar</h2>
                    {[
                        { q: 'Tizim mutlaqo bepulmi?', a: 'Ha, o\'quvchilar uchun tizimdan foydalanish mutlaqo bepul.' },
                        { q: 'Ma\'lumotlar qanchalik tez yangilanadi?', a: 'Barcha ma\'lumotlar GitHub API orqali real vaqt rejimida (Real-time) yangilanadi.' },
                        { q: 'Testlarni mentorlarsiz ham topshirsa bo\'ladimi?', a: 'Sizga mentorlar tomonidan biriktirilgan testlar dashboardingizda avtomatik ko\'rinadi.' }
                    ].map((f, i) => (
                        <div key={i} style={{ marginBottom: '1.5rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '15px', border: '1px solid var(--border-glass)' }}>
                            <h4 style={{ marginBottom: '10px', color: 'var(--accent-secondary)' }}>{f.q}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{f.a}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 8. Footer */}
            <footer style={{ padding: '4rem 2rem', borderTop: '1px solid var(--border-glass)', textAlign: 'center' }}>
                <div className="nav-logo" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
                    <div style={{ background: 'var(--accent-primary)', padding: '6px', borderRadius: '8px' }}>
                        <Github size={18} color="black" />
                    </div>
                    <span className="text-gradient">GitAnalitika</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© 2024 GitHub Analytics Dashboard. Barcha huquqlar himoyalangan.</p>
            </footer>
        </div>
    );
};

export default LandingPage;
