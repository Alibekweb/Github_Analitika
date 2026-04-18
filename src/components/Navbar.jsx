import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Github, BarChart2, Award, LogOut, Layout } from 'lucide-react';

const Navbar = ({ activeRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = localStorage.getItem('user_name');
  const userAvatar = localStorage.getItem('user_avatar');

  const navItems = [
    { label: 'Dashboard', path: activeRole === 'mentor' ? '/mentor' : '/student', icon: Layout },
    { label: 'Reyting', path: '/leaderboard', icon: Award },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        <div style={{ background: 'var(--accent-primary)', padding: '8px', borderRadius: '10px' }}>
            <Github size={24} color="black" />
        </div>
        <span className="text-gradient">GitAnalitika</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {navItems.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={location.pathname === item.path ? 'btn-cyber' : 'btn-glass'}
              style={{ padding: '0.6rem 1.2rem', fontSize: '0.8rem' }}
            >
              <item.icon size={16} /> {item.label}
            </button>
          ))}
        </div>

        <div style={{ width: '1px', height: '30px', background: 'var(--border-glass)' }}></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: '700' }}>{userName}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--accent-secondary)' }}>{activeRole === 'mentor' ? 'MENEJER' : 'TALABA'}</p>
          </div>
          {userAvatar && <img src={userAvatar} style={{ width: '40px', height: '40px', borderRadius: '12px', border: '1px solid var(--accent-primary)' }} alt="" />}
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
