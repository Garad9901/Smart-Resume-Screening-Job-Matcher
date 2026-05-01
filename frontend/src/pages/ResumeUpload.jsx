import { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { resumeAPI } from '../services/api';
import { Upload, FileText, Trash2, Eye, X } from 'lucide-react';

export default function ResumeUpload() {
  const [resumes, setResumes] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => { loadResumes(); }, []);

  const loadResumes = async () => {
    try {
      const res = await resumeAPI.list();
      setResumes(res.data);
    } catch {}
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const onDrop = useCallback(async (files) => {
    setUploading(true);
    for (const file of files) {
      try {
        const fd = new FormData();
        fd.append('file', file);
        await resumeAPI.upload(fd);
        showToast(`${file.name} uploaded & parsed`);
      } catch (e) {
        showToast(`Failed: ${file.name}`, 'error');
      }
    }
    await loadResumes();
    setUploading(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'], 'text/plain': ['.txt'] },
    multiple: true
  });

  const deleteResume = async (id) => {
    try {
      await resumeAPI.delete(id);
      showToast('Resume deleted');
      loadResumes();
    } catch { showToast('Delete failed', 'error'); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Resume Management</h2>
        <p>Upload, parse, and manage candidate resumes</p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
          <input {...getInputProps()} />
          <div className="dropzone-icon"><Upload size={24} /></div>
          {uploading ? (
            <>
              <h3>Processing...</h3>
              <p>Parsing resume and extracting skills</p>
            </>
          ) : (
            <>
              <h3>Drop resumes here or click to browse</h3>
              <p>Supports PDF, DOCX, TXT — Multiple files allowed</p>
            </>
          )}
        </div>
      </div>

      {resumes.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Uploaded Resumes ({resumes.length})</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Experience</th>
                  <th>Skills</th>
                  <th>Education</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{r.email || '—'}</td>
                    <td>{r.experience_years} yrs</td>
                    <td>
                      <div className="skills-grid">
                        {(r.parsed_skills || []).slice(0, 4).map(s => (
                          <span key={s} className="badge badge-skill">{s}</span>
                        ))}
                        {(r.parsed_skills || []).length > 4 && (
                          <span className="badge badge-skill">+{r.parsed_skills.length - 4}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{r.education || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setSelected(r)} title="View">
                          <Eye size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => deleteResume(r.id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3>{selected.name}</h3>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setSelected(null)}><X size={16} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <p>{selected.email || 'Not found'}</p>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <p>{selected.phone || 'Not found'}</p>
            </div>
            <div className="form-group">
              <label className="form-label">Experience</label>
              <p>{selected.experience_years} years</p>
            </div>
            <div className="form-group">
              <label className="form-label">Education</label>
              <p>{selected.education || 'Not found'}</p>
            </div>
            <div className="form-group">
              <label className="form-label">Extracted Skills</label>
              <div className="skills-grid">
                {(selected.parsed_skills || []).map(s => (
                  <span key={s} className="badge badge-skill">{s}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
