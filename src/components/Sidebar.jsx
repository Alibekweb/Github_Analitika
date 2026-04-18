import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Users, BarChart2, Settings, Github, LogOut, Code, Award } from 'lucide-react';

const Sidebar = ({ activeRole }) => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('user_name');
  const userAvatar = localStorage.getItem('user_avatar');

  const menuItems = [
    { id: 'dashboard', icon: BarChart2, label: 'Dashboard', path: activeRole === 'mentor' ? '/mentor' : '/student' },
    { id: 'leaderboard', icon: Award, label: 'Reyting', path: '/leaderboard' },
    { id: 'analytics', icon: Code, label: 'Kodlar & Qo\'llanma', path: '#' },
    { id: 'settings', icon: Settings, label: 'Sozlamalar', path: '#' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_avatar');
    navigate('/login');
  };

  const currentPath = window.location.pathname;

  return (
    <div className="sidebar glass" style={{
      height: 'calc(100vh - 2rem)',
      margin: '1rem',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: '1rem'
    }}>
      <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)', 
          width: '40px', 
          height: '40px', 
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Github color="white" size={24} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>GitAnalitika</h2>
      </div>

      <div style={{ 
        padding: '1rem', 
        background: 'rgba(255,255,255,0.03)', 
        borderRadius: '16px', 
        border: '1px solid var(--border-glass)',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {userAvatar ? (
               <img src={userAvatar} alt={userName} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--accent-primary)' }} />
            ) : (
               <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                   {userName?.charAt(0).toUpperCase()}
               </div>
            )}
            <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: '0.85rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userName}</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{activeRole === 'mentor' ? 'Mentor' : 'Talaba'}</p>
            </div>
        </div>
      </div>


      <nav style={{ flex: 1 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '1px' }}>Asosiy Menyu</p>
        <ul style={{ listStyle: 'none' }}>
          {menuItems.map((item) => (
            <li key={item.id} style={{ marginBottom: '0.5rem' }}>
              <button
                onClick={() => navigate(item.path)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  border: 'none',
                  borderRadius: '12px',
                  background: currentPath === item.path ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                  color: currentPath === item.path ? 'var(--accent-primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  textAlign: 'left',
                  fontWeight: '600'
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer" style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem' }}>
        <button 
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'transparent',
            border: 'none',
            color: '#ef4444',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          <LogOut size={20} />
          <span>Chiqish</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

