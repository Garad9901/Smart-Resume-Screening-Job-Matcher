import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { LayoutDashboard, FileUp, Briefcase, GitCompareArrows, BarChart3, Lightbulb } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import Jobs from './pages/Jobs';
import Matching from './pages/Matching';
import Rankings from './pages/Rankings';
import GapAnalysis from './pages/GapAnalysis';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <h1>ResumeAI</h1>
            <span>Smart Recruitment</span>
          </div>
          <nav className="sidebar-nav">
            <div className="nav-section">
              <div className="nav-section-title">Overview</div>
              <NavLink to="/" end className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <LayoutDashboard /> Dashboard
              </NavLink>
            </div>
            <div className="nav-section">
              <div className="nav-section-title">Management</div>
              <NavLink to="/resumes" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <FileUp /> Resumes
              </NavLink>
              <NavLink to="/jobs" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <Briefcase /> Jobs
              </NavLink>
            </div>
            <div className="nav-section">
              <div className="nav-section-title">Intelligence</div>
              <NavLink to="/matching" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <GitCompareArrows /> Matching
              </NavLink>
              <NavLink to="/rankings" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <BarChart3 /> Rankings
              </NavLink>
              <NavLink to="/gap-analysis" className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
                <Lightbulb /> Gap Analysis
              </NavLink>
            </div>
          </nav>
        </aside>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/resumes" element={<ResumeUpload />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/matching" element={<Matching />} />
            <Route path="/rankings" element={<Rankings />} />
            <Route path="/gap-analysis" element={<GapAnalysis />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
