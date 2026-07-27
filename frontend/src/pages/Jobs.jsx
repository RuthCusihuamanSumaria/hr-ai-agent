import React, { useState } from 'react'
import { MOCK_JOBS } from '../mockData.js'

export default function Jobs({ showToast }) {
  const [jobs, setJobs] = useState(MOCK_JOBS)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    title: '', department: '', description: '', requirements: '',
    skills_required: '', experience_years: 2, salary_range: '', location: '',
    score_threshold: 70,
  })

  const handleCreate = () => {
    if (!form.title.trim()) { showToast('El título es obligatorio', 'error'); return }
    const newJob = { ...form, id: Date.now(), status: 'open', candidates_count: 0, shortlisted: 0, created_at: new Date().toISOString() }
    setJobs(prev => [newJob, ...prev])
    setShowModal(false)
    setForm({ title: '', department: '', description: '', requirements: '', skills_required: '', experience_years: 2, salary_range: '', location: '', score_threshold: 70 })
    showToast('Puesto creado exitosamente ✅')
  }

  const toggleStatus = (id) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status: j.status === 'open' ? 'paused' : 'open' } : j))
    showToast('Estado del puesto actualizado')
  }

  const deleteJob = (id) => {
    setJobs(prev => prev.filter(j => j.id !== id))
    showToast('Puesto eliminado')
  }

  const STATUS_COLOR = { open: 'open', paused: 'pending', closed: 'rejected' }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>💼 Puestos de Trabajo</h2>
          <p>Gestiona las vacantes activas y su configuración de filtro IA</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Nuevo Puesto</button>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-value">{jobs.filter(j => j.status === 'open').length}</div>
          <div className="stat-label">Puestos Abiertos</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">⏸</div>
          <div className="stat-value">{jobs.filter(j => j.status === 'paused').length}</div>
          <div className="stat-label">Pausados</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">👥</div>
          <div className="stat-value">{jobs.reduce((s, j) => s + (j.candidates_count || 0), 0)}</div>
          <div className="stat-label">Total Candidatos</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⭐</div>
          <div className="stat-value">{jobs.reduce((s, j) => s + (j.shortlisted || 0), 0)}</div>
          <div className="stat-label">Preseleccionados</div>
        </div>
      </div>

      <div className="jobs-grid">
        {jobs.map(job => (
          <div key={job.id} className="job-card">
            <div className="job-card-header">
              <div>
                <div className="job-title">{job.title}</div>
                <div className="job-dept">{job.department} • {job.location}</div>
              </div>
              <span className={`status-badge ${STATUS_COLOR[job.status] || 'pending'}`}>
                {job.status === 'open' ? 'Abierto' : job.status === 'paused' ? 'Pausado' : 'Cerrado'}
              </span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.5 }}>
              {job.description?.slice(0, 100)}...
            </p>

            {/* Skills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '12px' }}>
              {job.skills_required?.split(',').slice(0, 4).map((s, i) => (
                <span key={i} className="tag">{s.trim()}</span>
              ))}
            </div>

            {/* Salary & experience */}
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>💰 {job.salary_range}</span>
              <span>📆 {job.experience_years}+ años</span>
              <span>🎯 Score ≥ {job.score_threshold}</span>
            </div>

            <div className="job-stats">
              <div className="job-stat">
                <div className="job-stat-num">{job.candidates_count || 0}</div>
                <div className="job-stat-lbl">Candidatos</div>
              </div>
              <div className="job-stat">
                <div className="job-stat-num" style={{ color: 'var(--accent-purple)' }}>{job.shortlisted || 0}</div>
                <div className="job-stat-lbl">Presel.</div>
              </div>
            </div>

            <hr className="divider" />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => toggleStatus(job.id)}>
                {job.status === 'open' ? '⏸ Pausar' : '▶ Activar'}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => deleteJob(job.id)}>🗑 Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal nuevo puesto */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">➕ Nuevo Puesto de Trabajo</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Título del Puesto *</label>
                  <input className="form-input" placeholder="ej: Desarrollador Full Stack" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Departamento</label>
                  <input className="form-input" placeholder="ej: Tecnología" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea className="form-textarea" placeholder="Descripción del puesto..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Requisitos (para análisis IA)</label>
                <textarea className="form-textarea" placeholder="React, Node.js, 3+ años, inglés B2..." value={form.requirements} onChange={e => setForm(p => ({ ...p, requirements: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Rango Salarial</label>
                  <input className="form-input" placeholder="$2,000 - $3,500 USD" value={form.salary_range} onChange={e => setForm(p => ({ ...p, salary_range: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Ubicación</label>
                  <input className="form-input" placeholder="Lima / Remoto" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Años de Experiencia</label>
                  <input type="number" className="form-input" min={0} max={20} value={form.experience_years} onChange={e => setForm(p => ({ ...p, experience_years: +e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Umbral Score IA (0-100)</label>
                  <input type="number" className="form-input" min={0} max={100} value={form.score_threshold} onChange={e => setForm(p => ({ ...p, score_threshold: +e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleCreate}>✅ Crear Puesto</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
