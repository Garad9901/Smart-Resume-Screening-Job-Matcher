import { useState, useEffect } from 'react';
import { jobAPI, matchAPI } from '../services/api';
import { CheckCircle, XCircle, Lightbulb, Search } from 'lucide-react';

export default function GapAnalysis() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [rankings, setRankings] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { jobAPI.list().then(r => setJobs(r.data)).catch(() => {}); }, []);

  const loadRankings = async (jobId) => {
    setSelectedJob(jobId);
    setAnalysis(null);
    if (!jobId) { setRankings([]); return; }
    try {
      const res = await matchAPI.rankings(parseInt(jobId));
      setRankings(res.data);
    } catch { setRankings([]); }
  };

  const loadGap = async (matchId) => {
    setLoading(true);
    try {
      const res = await matchAPI.gapAnalysis(matchId);
      setAnalysis(res.data);
    } catch { setAnalysis(null); }
    setLoading(false);
  };

  const getScoreClass = (s) => s >= 70 ? 'high' : s >= 40 ? 'medium' : 'low';

  // We need match IDs but rankings don't have them—use resume_id based matching
  // For simplicity, fetch all matches for this job and map
  const [matches, setMatches] = useState([]);
  useEffect(() => {
    if (!selectedJob) return;
    matchAPI.rankings(parseInt(selectedJob)).then(r => {
      // rankings endpoint returns resume_id based data
      // We'll use gap-analysis via a bulk approach
      setMatches(r.data);
    }).catch(() => {});
  }, [selectedJob]);

  return (
    <div>
      <div className="page-header">
        <h2>Skill Gap Analysis</h2>
        <p>Detailed gap analysis and resume improvement suggestions</p>
      </div>

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Select Job</label>
              <select className="form-select" value={selectedJob} onChange={e => loadRankings(e.target.value)}>
                <option value="">Choose a job...</option>
                {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
            </div>
          </div>

          {rankings.map((r, i) => (
            <div key={r.resume_id} className="candidate-row" onClick={() => {
              // Use single match to get gap analysis
              matchAPI.single({ resume_id: r.resume_id, job_id: parseInt(selectedJob) })
                .then(res => {
                  matchAPI.gapAnalysis(res.data.id).then(g => setAnalysis(g.data)).catch(() => {});
                }).catch(() => {});
            }}>
              <div className="candidate-rank">{i + 1}</div>
              <div className="candidate-info">
                <div className="candidate-name">{r.candidate_name}</div>
                <div className="candidate-meta">Score: {r.similarity_score}%</div>
              </div>
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
            </div>
          ))}

          {selectedJob && rankings.length === 0 && (
            <div className="card"><div className="empty-state"><p>Run matching first</p></div></div>
          )}
        </div>

        <div>
          {analysis ? (
            <div className="card" style={{ position: 'sticky', top: 32 }}>
              <h3 style={{ marginBottom: 4 }}>{analysis.candidate_name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>for {analysis.job_title}</p>

              <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                <div style={{ textAlign: 'center' }}>
                  <div className={`score-circle ${getScoreClass(analysis.similarity_score)}`}>{analysis.similarity_score}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Overall</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div className={`score-circle ${getScoreClass(analysis.skill_match_percentage)}`} style={{ width: 64, height: 64, fontSize: 16 }}>
                    {analysis.skill_match_percentage}%
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>Skill Match</div>
                </div>
              </div>

              <div className="gap-section">
                <h4><CheckCircle size={16} style={{ color: 'var(--success)' }} /> Matched ({(analysis.matched_skills || []).length})</h4>
                <div className="skills-grid">
                  {(analysis.matched_skills || []).map(s => <span key={s} className="badge badge-matched">{s}</span>)}
                </div>
              </div>

              <div className="gap-section">
                <h4><XCircle size={16} style={{ color: 'var(--danger)' }} /> Missing ({(analysis.missing_skills || []).length})</h4>
                <div className="skills-grid">
                  {(analysis.missing_skills || []).map(s => <span key={s} className="badge badge-missing">{s}</span>)}
                </div>
              </div>

              <div className="gap-section">
                <h4><Lightbulb size={16} style={{ color: 'var(--warning)' }} /> Suggestions</h4>
                {(analysis.suggestions || []).map((s, i) => (
                  <div key={i} className="suggestion-item"><Lightbulb size={14} /><span>{s}</span></div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <Lightbulb size={48} />
                <h3>Select a Candidate</h3>
                <p>Click on a candidate to view detailed gap analysis</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
