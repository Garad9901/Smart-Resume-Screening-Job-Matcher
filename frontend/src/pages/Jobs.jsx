import { useState, useEffect } from 'react';
import { jobAPI } from '../services/api';
import { Plus, Trash2, X } from 'lucide-react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', description: '', required_skills: '', min_experience: 0 });
  const [toast, setToast] = useState(null);

  useEffect(() => { loadJobs(); }, []);

  const loadJobs = async () => {
    try {
      const res = await jobAPI.list();
      setJobs(res.data);
    } catch {}
  };

  const showToastMsg = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        required_skills: form.required_skills.split(',').map(s => s.trim()).filter(Boolean),
        min_experience: parseFloat(form.min_experience) || 0
      };
      await jobAPI.create(data);
      showToastMsg('Job created successfully');
      setShowForm(false);
      setForm({ title: '', company: '', description: '', required_skills: '', min_experience: 0 });
      loadJobs();
    } catch {
      showToastMsg('Failed to create job', 'error');
    }
  };

  const deleteJob = async (id) => {
    try {
      await jobAPI.delete(id);
      showToastMsg('Job deleted');
      loadJobs();
    } catch { showToastMsg('Delete failed', 'error'); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Job Postings</h2>
          <p>Create and manage job descriptions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Job
        </button>
      </div>

      {jobs.length > 0 ? (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Company</th>
                  <th>Min Experience</th>
                  <th>Required Skills</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map(j => (
                  <tr key={j.id}>
                    <td style={{ fontWeight: 600 }}>{j.title}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{j.company || '—'}</td>
                    <td>{j.min_experience} yrs</td>
                    <td>
                      <div className="skills-grid">
                        {(j.required_skills || []).slice(0, 5).map(s => (
                          <span key={s} className="badge badge-skill">{s}</span>
                        ))}
                        {(j.required_skills || []).length > 5 && (
                          <span className="badge badge-skill">+{j.required_skills.length - 5}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteJob(j.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <h3>No Jobs Yet</h3>
            <p>Create your first job posting to start matching</p>
          </div>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3>Create Job Posting</h3>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowForm(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-input" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills (comma-separated)</label>
                <input className="form-input" value={form.required_skills} onChange={e => setForm({...form, required_skills: e.target.value})} placeholder="python, react, mysql" />
              </div>
              <div className="form-group">
                <label className="form-label">Min Experience (years)</label>
                <input className="form-input" type="number" min="0" step="0.5" value={form.min_experience} onChange={e => setForm({...form, min_experience: e.target.value})} />
              </div>
              <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>Create Job</button>
            </form>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
