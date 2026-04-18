import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Github, User, ShieldCheck, ArrowRight, Activity } from 'lucide-react';

const LoginPage = () => {
  const [role, setRole] = useState('student');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username) return;
    
    setIsLoading(true);
    try {
        const sanitized = username.startsWith('@') ? username.substring(1) : username;
        if (role === 'student') {
            const response = await fetch(`https://api.github.com/users/${sanitized}`);
            if (!response.ok) throw new Error("GitHub foydalanuvchisi topilmadi");
            const data = await response.json();
            
            localStorage.setItem('user_role', 'student');
            localStorage.setItem('user_name', data.login);
            localStorage.setItem('user_avatar', data.avatar_url);
            navigate('/student');
        } else {
            if (sanitized === 'mentor123') { // Simple pass for demo/mentor
                localStorage.setItem('user_role', 'mentor');
                localStorage.setItem('user_name', 'Menejer');
                navigate('/mentor');
            } else {
                throw new Error("Noto'g'ri parol");
            }
        }
    } catch (error) {
        alert(error.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '20px'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bento-card"
        style={{ width: '100%', maxWidth: '480px', padding: '3.5rem', textAlign: 'center' }}
      >
        <div style={{ 
          width: '80px', 
          height: '80px', 
          background: 'var(--accent-primary)', 
          borderRadius: '24px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto 2rem',
          boxShadow: '0 0 30px rgba(16, 185, 129, 0.4)'
        }}>
          <Activity color="black" size={40} />
        </div>
        
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }} className="text-gradient">GitAnalitika</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '3rem' }}>O'quvchilar rivojlanishini kuzatish platformasi</p>
        
        <form onSubmit={handleLogin}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
            {['student', 'mentor'].map(r => (
              <button
                key={r}
                type="button"
                onClick={() => { setRole(r); setUsername(''); }}
                className={role === r ? 'btn-cyber' : 'btn-glass'}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {r === 'student' ? <User size={18} /> : <ShieldCheck size={18} />}
                {r === 'student' ? 'Talaba' : 'Mentor'}
              </button>
            ))}
          </div>

          <div style={{ marginBottom: '2.5rem', textAlign: 'left' }}>
            <div style={{ position: 'relative' }}>
                <input 
                    type={role === 'student' ? 'text' : 'password'}
                    placeholder={role === 'student' ? "GitHub Username (masalan: torvalds)" : "Kirish paroli"}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{
                        width: '100%',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '16px',
                        padding: '16px 20px',
                        color: 'white',
                        outline: 'none',
                        fontSize: '1rem',
                        transition: 'var(--transition)'
                    }}
                />
            </div>
          </div>
          
          <button type="submit" disabled={isLoading} className="btn-cyber" style={{ width: '100%', justifyContent: 'center', padding: '16px' }}>
            {isLoading ? 'Yuklanmoqda...' : <>Tizimga Kirish <ArrowRight size={20} /></>}
          </button>
        </form>
      </motion.div>
      
      <p style={{ marginTop: '3rem', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '2px' }}>
        POWERED BY GITHUB API // REAL-TIME ANALYTICS
      </p>
    </div>
  );
};

export default LoginPage;
