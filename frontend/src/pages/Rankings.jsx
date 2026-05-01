import { useState, useEffect } from 'react';
import { jobAPI, matchAPI } from '../services/api';
import { BarChart3, Trophy } from 'lucide-react';

export default function Rankings() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { jobAPI.list().then(r => setJobs(r.data)).catch(() => {}); }, []);

  const loadRankings = async (jobId) => {
    setSelectedJob(jobId);
    if (!jobId) { setRankings([]); return; }
    setLoading(true);
    try {
      const res = await matchAPI.rankings(parseInt(jobId));
      setRankings(res.data);
    } catch { setRankings([]); }
    setLoading(false);
  };

  const getScoreClass = (s) => s >= 70 ? 'high' : s >= 40 ? 'medium' : 'low';

  return (
    <div>
      <div className="page-header">
        <h2>Candidate Rankings</h2>
        <p>View ranked candidates for each job posting</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="form-group" style={{ maxWidth: 400 }}>
          <label className="form-label">Select Job</label>
          <select className="form-select" value={selectedJob} onChange={e => loadRankings(e.target.value)}>
            <option value="">Choose a job...</option>
            {jobs.map(j => <option key={j.id} value={j.id}>{j.title} — {j.company || ''}</option>)}
          </select>
        </div>
      </div>

      {loading && <div className="loader"><div className="spinner" /></div>}

      {!loading && rankings.length > 0 && (
        <div>
          {rankings.map((r, i) => (
            <div key={r.resume_id} className="candidate-row">
              <div className="candidate-rank" style={i < 3 ? { background: i === 0 ? 'linear-gradient(135deg, #f59e0b, #d97706)' : i === 1 ? 'linear-gradient(135deg, #94a3b8, #64748b)' : 'linear-gradient(135deg, #b45309, #92400e)' } : {}}>
                {i + 1}
              </div>
              <div className="candidate-info">
                <div className="candidate-name">{r.candidate_name}</div>
                <div className="candidate-meta">
                  Matched: {(r.matched_skills || []).slice(0, 3).join(', ')}
                  {(r.matched_skills || []).length > 3 && ` +${r.matched_skills.length - 3}`}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 120 }}>
                  <div className="progress-bar">
                    <div className={`progress-fill ${getScoreClass(r.similarity_score)}`} style={{ width: `${r.similarity_score}%` }} />
                  </div>
                </div>
                <div className={`score-circle ${getScoreClass(r.similarity_score)}`} style={{ width: 48, height: 48, fontSize: 14 }}>
                  {r.similarity_score}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && selectedJob && rankings.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <BarChart3 size={48} />
            <h3>No Rankings Yet</h3>
            <p>Run bulk matching first from the Matching page</p>
          </div>
        </div>
      )}
    </div>
  );
}
