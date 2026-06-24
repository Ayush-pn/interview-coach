import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { InterviewRoom } from './pages/InterviewRoom';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { Analytics } from './pages/Analytics';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

// Helper component to structure layouts based on authentication state
const LayoutWrapper: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent"></div>
      </div>
    );
  }

  // Determine Nav Title based on Route Path
  const getNavTitle = (pathname: string) => {
    switch (pathname) {
      case '/': return 'Dashboard';
      case '/interview': return 'Practice Arena';
      case '/resume': return 'Resume Analyzer';
      case '/analytics': return 'Performance Analytics';
      case '/profile': return 'User Profile';
      case '/settings': return 'Settings';
      default: return 'AI Interview Coach';
    }
  };

  // Auth pages (Login, Register) should have no sidebar / layout wrappers
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';

  if (isAuthRoute) {
    return (
      <main className="w-screen min-h-screen bg-background">
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
          <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />} />
        </Routes>
      </main>
    );
  }

  return (
    <div className="flex w-screen min-h-screen bg-background text-gray-100 overflow-hidden">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Right Content Panel */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto relative">
        <Navbar title={getNavTitle(location.pathname)} />
        
        {/* Child Pages Router */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/interview" element={<InterviewRoom />} />
              <Route path="/resume" element={<ResumeAnalyzer />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LayoutWrapper />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
