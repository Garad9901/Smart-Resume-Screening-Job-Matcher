import { useState, useEffect } from 'react';
import { matchAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Briefcase, GitCompareArrows, TrendingUp } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#6d28d9', '#4f46e5', '#3b82f6', '#06b6d4', '#10b981'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    try {
      const res = await matchAPI.dashboardStats();
      setStats(res.data);
    } catch {
      setStats({ total_resumes: 0, total_jobs: 0, total_matches: 0, avg_similarity: 0, top_skills: [] });
    }
    setLoading(false);
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const skillData = (stats?.top_skills || []).map(s => ({ name: s.skill, value: s.count }));

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your recruitment pipeline</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-icon purple"><Users size={22} /></div>
          <div className="stat-value">{stats?.total_resumes || 0}</div>
          <div className="stat-label">Total Resumes</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon blue"><Briefcase size={22} /></div>
          <div className="stat-value">{stats?.total_jobs || 0}</div>
          <div className="stat-label">Active Jobs</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><GitCompareArrows size={22} /></div>
          <div className="stat-value">{stats?.total_matches || 0}</div>
          <div className="stat-label">Matches Made</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-icon orange"><TrendingUp size={22} /></div>
          <div className="stat-value">{stats?.avg_similarity || 0}%</div>
          <div className="stat-label">Avg Match Score</div>
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3 className="card-title">Top Skills Distribution</h3></div>
          {skillData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a3050" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-35} textAnchor="end" height={60} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state"><p>Upload resumes to see skill analytics</p></div>
          )}
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Skills Breakdown</h3></div>
          {skillData.length > 0 ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={skillData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" label={({ name }) => name}>
                    {skillData.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1f35', border: '1px solid #2a3050', borderRadius: '8px', color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state"><p>No data available yet</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
