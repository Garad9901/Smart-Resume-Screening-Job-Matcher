import { useState, useEffect } from 'react';
import { resumeAPI, jobAPI, matchAPI } from '../services/api';
import { GitCompareArrows, Zap, CheckCircle, XCircle, Lightbulb } from 'lucide-react';

export default function Matching() {
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    resumeAPI.list().then(r => setResumes(r.data)).catch(() => {});
    jobAPI.list().then(r => setJobs(r.data)).catch(() => {});
  }, []);

  const handleMatch = async () => {
    if (!selectedResume || !selectedJob) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await matchAPI.single({ resume_id: parseInt(selectedResume), job_id: parseInt(selectedJob) });
      setResult(res.data);
    } catch {
      setToast({ msg: 'Matching failed', type: 'error' });
      setTimeout(() => setToast(null), 3000);
    }
    setLoading(false);
  };

  const handleBulkMatch = async () => {
    if (!selectedJob) return;
    setLoading(true);
    try {
      await matchAPI.bulk({ job_id: parseInt(selectedJob) });
      setToast({ msg: 'Bulk matching completed!', type: 'success' });
    } catch {
      setToast({ msg: 'Bulk match failed', type: 'error' });
    }
    setTimeout(() => setToast(null), 3000);
    setLoading(false);
  };

  const getScoreClass = (s) => s >= 70 ? 'high' : s >= 40 ? 'medium' : 'low';

  return (
    <div>
      <div className="page-header">
        <h2>Resume-Job Matching</h2>
        <p>Match candidates against job requirements using AI</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div className="form-group">
            <label className="form-label">Select Resume</label>
            <select className="form-select" value={selectedResume} onChange={e => setSelectedResume(e.target.value)}>
              <option value="">Choose a resume...</option>
              {resumes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Select Job</label>
            <select className="form-select" value={selectedJob} onChange={e => setSelectedJob(e.target.value)}>
              <option value="">Choose a job...</option>
              {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary" onClick={handleMatch} disabled={loading || !selectedResume || !selectedJob}>
            <GitCompareArrows size={16} /> {loading ? 'Matching...' : 'Match Single'}
          </button>
          <button className="btn btn-secondary" onClick={handleBulkMatch} disabled={loading || !selectedJob}>
            <Zap size={16} /> Bulk Match All
          </button>
        </div>
      </div>

      {result && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24 }}>
            <div className={`score-circle ${getScoreClass(result.similarity_score)}`}>{result.similarity_score}</div>
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 700 }}>Match Score</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                {result.similarity_score >= 70 ? 'Strong match' : result.similarity_score >= 40 ? 'Moderate' : 'Weak'}
              </p>
            </div>
          </div>
          <div className="grid-2">
            <div className="gap-section">
              <h4><CheckCircle size={16} style={{ color: 'var(--success)' }} /> Matched Skills</h4>
              <div className="skills-grid">
                {(result.matched_skills || []).map(s => <span key={s} className="badge badge-matched">{s}</span>)}
              </div>
            </div>
            <div className="gap-section">
              <h4><XCircle size={16} style={{ color: 'var(--danger)' }} /> Missing Skills</h4>
              <div className="skills-grid">
                {(result.missing_skills || []).map(s => <span key={s} className="badge badge-missing">{s}</span>)}
              </div>
            </div>
          </div>
          {(result.suggestions || []).length > 0 && (
            <div className="gap-section" style={{ marginTop: 24 }}>
              <h4><Lightbulb size={16} style={{ color: 'var(--warning)' }} /> Suggestions</h4>
              {result.suggestions.map((s, i) => (
                <div key={i} className="suggestion-item"><Lightbulb size={14} /><span>{s}</span></div>
              ))}
            </div>
          )}
        </div>
      )}
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
