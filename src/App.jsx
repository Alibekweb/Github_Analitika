import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import LoginPage from './pages/LoginPage';
import Leaderboard from './pages/Leaderboard';
import LandingPage from './pages/LandingPage';

const App = () => {
  const userRole = localStorage.getItem('user_role');
  const userName = localStorage.getItem('user_name');

  const ProtectedRoute = ({ children, allowedRole }) => {
    const currentRole = localStorage.getItem('user_role');
    if (!currentRole) return <Navigate to="/login" />;
    if (allowedRole && currentRole !== allowedRole) return <Navigate to="/login" />;
    return children;
  };

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      
      <Route path="/student" element={
        <ProtectedRoute allowedRole="student">
          <div className="layout-root">
            <Navbar activeRole="student" />
            <main className="main-content-bento">
              <StudentDashboard username={localStorage.getItem('user_name')} hideSearch={true} />
            </main>
          </div>
        </ProtectedRoute>
      } />
      
      <Route path="/mentor" element={
        <ProtectedRoute allowedRole="mentor">
          <div className="layout-root">
            <Navbar activeRole="mentor" />
            <main className="main-content-bento">
              <MentorDashboard />
            </main>
          </div>
        </ProtectedRoute>
      } />

      <Route path="/leaderboard" element={
        <ProtectedRoute>
          <div className="layout-root">
            <Navbar activeRole={localStorage.getItem('user_role')} />
            <main className="main-content-bento">
              <Leaderboard />
            </main>
          </div>
        </ProtectedRoute>
      } />
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default App;
