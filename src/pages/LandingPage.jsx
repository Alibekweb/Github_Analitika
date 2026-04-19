import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Github, Activity, Shield, Trophy, Zap, Globe, Cpu, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const aboutRef = useRef(null);

    const scrollToAbout = () => {
        aboutRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const features = [
        { icon: <Zap color="#bef264" />, title: 'Real-Vaqt Analitika', desc: 'GitHub-dagi har bir commit va harakatingizni soniyalarda tahlil qiling.' },
        { icon: <Trophy color="#10b981" />, title: 'Global Leaderboard', desc: 'O\'z mahoratingizni boshqalar bilan solishtiring va eng yuqori pog\'onani zabt eting.' },
        { icon: <Shield color="#6366f1" />, title: 'Mentor Monitoring', desc: 'O\'qituvchilar uchun talabalar rivojlanishini nazorat qilishning mukammal vositasi.' },
        { icon: <Cpu color="#ec4899" />, title: 'Bilimni Sinash', desc: 'Tizim ichidagi interaktiv testlar orqali o\'z bilimlaringizni amalda tekshiring.' }
    ];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }}>
            {/* 1. Futuristic Navbar */}
            <nav className="navbar" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between' }}>
                <div className="nav-logo">
                    <div style={{ background: 'var(--accent-primary)', padding: '8px', borderRadius: '10px' }}>
                        <Github size={24} color="black" />
                    </div>
                    <span className="text-gradient">GitAnalitika</span>
                </div>
                <button onClick={() => navigate('/login')} className="btn-cyber" style={{ padding: '0.6rem 1.2rem' }}>
                    Boshlash <ArrowRight size={18} />
                </button>
            </nav>

            {/* 2. Hero Section */}
            <section style={{ padding: '10rem 1rem 6rem', textAlign: 'center', position: 'relative', overflow: 'hidden', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    style={{ zIndex: 2, position: 'relative' }}
                >
                    <span style={{ 
                        padding: '8px 16px', 
                        background: 'rgba(16, 185, 129, 0.1)', 
                        border: '1px solid var(--accent-primary)', 
                        borderRadius: '100px', 
                        fontSize: '0.8rem', 
                        color: 'var(--accent-primary)',
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        display: 'inline-block',
                        marginBottom: '2rem'
                    }}>GitHub Analytics: Professional Edition</span>
                    
                    <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', margin: '0 0 2rem', fontWeight: '900', lineHeight: 1.1 }}>
                        Dasturlash Faolligingizni <br />
                        <span className="text-gradient">Yuqori Saviyaga O'tkazing</span>
                    </h1>
                    
                    <p style={{ color: 'var(--text-muted)', fontSize: 'clamp(1rem, 3vw, 1.25rem)', maxWidth: '800px', margin: '0 auto 3rem', lineHeight: 1.6, padding: '0 1rem' }}>
                        O'zbekistondagi ilk professional GitHub analitika platformasi. <br />
                        Real-vaqtda ma'lumotlar, global reyting va bilimni sinash tizimi - barchasi bir joyda.
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center' }}>
                        <button onClick={() => navigate('/login')} className="btn-cyber" style={{ padding: '1.2rem 2.5rem', fontSize: '1rem', width: 'clamp(200px, 100%, 250px)', justifyContent: 'center' }}>
                            Bepul Boshlash
                        </button>
                        <button onClick={scrollToAbout} className="btn-glass" style={{ padding: '1.2rem 2.5rem', fontSize: '1rem', width: 'clamp(200px, 100%, 250px)', justifyContent: 'center', textAlign: 'center', display: 'flex', alignItems: 'center' }}>
                            Tizim haqida
                        </button>
                    </div>
                </motion.div>

                {/* Animated Background Elements */}
                <div style={{ 
                    position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', 
                    width: 'clamp(300px, 80vw, 600px)', height: 'clamp(300px, 80vw, 600px)', background: 'var(--accent-primary)', 
                    opacity: 0.05, filter: 'blur(100px)', borderRadius: '50%', zIndex: 1 
                }}></div>
                <div style={{ 
                    position: 'absolute', bottom: '0', right: '0', transform: 'translate(30%, 30%)', 
                    width: 'clamp(300px, 60vw, 500px)', height: 'clamp(300px, 60vw, 500px)', background: 'var(--accent-secondary)', 
                    opacity: 0.03, filter: 'blur(100px)', borderRadius: '50%', zIndex: 1 
                }}></div>
            </section>

            {/* 3. Stats Ticker */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '3rem 1rem', borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '3rem', maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
                    {[
                        { val: 'LIVE', label: 'GitHub Tracking' },
                        { val: 'REAL', label: 'Data Analytics' },
                        { val: '99%', label: 'API Precision' },
                        { val: '24/7', label: 'Monitoring' }
                    ].map((s, i) => (
                        <div key={i} style={{ minWidth: '150px' }}>
                            <h3 style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>{s.val}</h3>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. Features Bento Grid */}
            <section ref={aboutRef} style={{ padding: '8rem 1rem' }}>
                <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '1rem' }}>Nimaga bizning tizim?</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: 'clamp(1rem, 2vw, 1.2rem)' }}>Zamonaviy texnologiyalar va mukammal tahlil.</p>
                </motion.div>

                <div className="bento-container">
                    {features.map((f, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="bento-card span-2" 
                            style={{ padding: '3rem' }}
                        >
                            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', width: 'fit-content', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 5. How It Works - Detailed Guide */}
            <section style={{ padding: '8rem 1rem', background: 'rgba(16, 185, 129, 0.02)' }}>
                <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '4rem', alignItems: 'center' }}>
                    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} style={{ flex: '1 1 500px', padding: '1rem' }}>
                        <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '2.5rem' }}>Qanday qilib <br /><span className="text-gradient">Ishlaydi?</span></h2>
                        {[
                            { step: '01', title: 'GitHub orqali bog\'laning', text: 'Istalgan GitHub username orqali bir necha soniyada ro\'yxatdan o\'ting.' },
                            { step: '02', title: 'Analitika bilan tanishing', text: 'Barcha commits, stars va repo faolliklaringizni modular dashboardda ko\'ring.' },
                            { step: '03', title: 'Bilimingizni oshiring', text: 'Mentorlar tomonidan yuborilgan testlarni ishlang va mahoratingizni tasdiqlang.' }
                        ].map((s, i) => (
                            <div key={i} style={{ display: 'flex', gap: '20px', marginBottom: '2.5rem' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-secondary)', background: 'rgba(190, 242, 100, 0.1)', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px', flexShrink: 0 }}>{s.step}</div>
                                <div>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{s.title}</h4>
                                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>{s.text}</p>
                                </div>
                            </div>
                        ))}
                    </motion.div>
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="bento-card" style={{ flex: '1 1 400px', height: 'clamp(300px, 40vw, 500px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(0,0,0,0.8), rgba(16, 185, 129, 0.1))', overflow: 'hidden' }}>
                        <Globe size={300} color="var(--accent-primary)" style={{ opacity: 0.1, position: 'absolute' }} />
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 25, ease: 'linear' }} style={{ position: 'relative' }}>
                            <div className="pulse" style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', border: '1px dashed var(--accent-primary)' }}>
                                <Activity size={80} color="var(--accent-primary)" />
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* 6. Testimonials */}
            <section style={{ padding: '8rem 1rem' }}>
                <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>O'quvchilar va Mentorlar fikri</h2>
                </motion.div>
                <div className="bento-container" style={{ gridAutoRows: 'auto' }}>
                    {[
                        { name: 'Azamat S.', role: 'Senior Developer', text: 'Bu platforma menga o\'quvchilarimning real holatini kuzatishda hayratlanarli darajada yordam berdi. Tezligi a\'lo!' },
                        { name: 'Laylo M.', role: 'Talaba', text: 'GitHub faolligimni vizual ko\'rish stimuldagi eng katta o\'zgarish bo\'ldi. Test yechish va Leaderboard kishi ruhiyatiga ajoyib ta\'sir qiladi.' },
                        { name: 'Otabek R.', role: 'Full-stack Mentor', text: 'Tizimning tezligi va dizayni xalqaro standartlarga to\'la javob beradi. Ayniqsa AI tavsiyalar juda mos o\'ylangan.' }
                    ].map((t, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bento-card span-4" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <p style={{ fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--text-main)', fontSize: '1.1rem', lineHeight: '1.6' }}>"{t.text}"</p>
                            <div>
                                <h4 style={{ color: 'var(--accent-secondary)' }}>{t.name}</h4>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t.role}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 7. FAQ Section */}
            <section style={{ padding: '8rem 1rem', background: 'rgba(0,0,0,0.3)' }}>
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '3rem', textAlign: 'center' }}>Tez-tez so'raladigan savollar</motion.h2>
                    {[
                        { q: 'Tizim mutlaqo bepulmi?', a: 'Ha, o\'quvchilar va shaxsiy tahlil uchun tizimdan foydalanish mutlaqo bepul.' },
                        { q: 'Ma\'lumotlar qanchalik tez yangilanadi?', a: 'Barcha ma\'lumotlar GitHub API orqali har safar Refresh (Yangilash) bosilganda jonli tarzda yangilanadi.' },
                        { q: 'Testlarni mentorlarsiz ham topshirsa bo\'ladimi?', a: 'Sizga mentorlar tomonidan biriktirilgan umumiy va mutaxassislik testlari dashboardingizda avtomatik ko\'rinadi va ularni mustaqil topshirishingiz mumkin.' }
                    ].map((f, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} style={{ marginBottom: '1.5rem', padding: '1.8rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <h4 style={{ marginBottom: '12px', color: 'var(--accent-secondary)', fontSize: '1.1rem' }}>{f.q}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>{f.a}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 8. Footer */}
            <footer style={{ padding: '5rem 1rem 3rem', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <div className="nav-logo" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
                    <div style={{ background: 'var(--accent-primary)', padding: '8px', borderRadius: '10px' }}>
                        <Github size={20} color="black" />
                    </div>
                    <span className="text-gradient">GitAnalitika Professional</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>Zamonaviy dasturchilar uchun mukammal tahlil platformasi.</p>
                <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.8rem' }}>© {new Date().getFullYear()} GitHub Analytics Dashboard. Barcha huquqlar himoyalangan.</p>
            </footer>
        </div>
    );
};

export default LandingPage;
