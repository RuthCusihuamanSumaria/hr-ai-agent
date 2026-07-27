import React, { useState } from 'react'
import { MOCK_INTERVIEWS, MOCK_CANDIDATES, MOCK_JOBS } from '../mockData.js'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Interviews({ showToast }) {
  const [interviews, setInterviews] = useState(MOCK_INTERVIEWS)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    candidateId: '', jobId: '', interviewer: 'Equipo de RRHH',
    date: '', time: '', duration: 60, mode: 'virtual',
    meetingLink: 'https://meet.google.com/new', notes: '',
  })

  const schedule = () => {
    if (!form.candidateId || !form.date || !form.time) {
      showToast('Candidato, fecha y hora son obligatorios', 'error'); return
    }
    const candidate = MOCK_CANDIDATES.find(c => c.id === +form.candidateId)
    const job = MOCK_JOBS.find(j => j.id === +form.jobId)
    const newInterview = {
      id: Date.now(),
      candidate_id: +form.candidateId,
      candidate_name: candidate?.name || 'Candidato',
      candidate_email: candidate?.email || '',
      job_title: job?.title || 'Puesto General',
      interviewer: form.interviewer,
      scheduled_at: `${form.date}T${form.time}:00Z`,
      duration_minutes: +form.duration,
      mode: form.mode,
      meeting_link: form.meetingLink,
      notes: form.notes,
      status: 'scheduled',
      created_at: new Date().toISOString(),
    }
    setInterviews(prev => [...prev, newInterview])
    setShowModal(false)
    showToast('📅 Entrevista agendada y correo enviado al candidato')
  }

  const cancel = (id) => {
    setInterviews(prev => prev.map(i => i.id === id ? { ...i, status: 'cancelled' } : i))
    showToast('Entrevista cancelada')
  }

  const complete = (id) => {
    setInterviews(prev => prev.map(i => i.id === id ? { ...i, status: 'completed' } : i))
    showToast('✅ Entrevista marcada como completada')
  }

  const formatDate = (dt) => {
    try {
      return format(new Date(dt), "EEEE dd 'de' MMMM, yyyy — HH:mm", { locale: es })
    } catch { return dt }
  }

  const upcoming = interviews.filter(i => i.status === 'scheduled')
  const completed = interviews.filter(i => i.status === 'completed')
  const cancelled = interviews.filter(i => i.status === 'cancelled')

  return (
    <>
      <div className="page-header">
        <div>
          <h2>📅 Entrevistas</h2>
          <p>Agenda y gestiona las entrevistas de candidatos preseleccionados</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Agendar Entrevista</button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-icon blue">📅</div>
          <div className="stat-value">{upcoming.length}</div>
          <div className="stat-label">Próximas</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-value">{completed.length}</div>
          <div className="stat-label">Completadas</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">❌</div>
          <div className="stat-value">{cancelled.length}</div>
          <div className="stat-label">Canceladas</div>
        </div>
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
            📌 Próximas Entrevistas
          </div>
          <div className="interviews-grid" style={{ marginBottom: '24px' }}>
            {upcoming.map(iv => (
              <div key={iv.id} className="interview-card">
                <div className="interview-date-badge">
                  📅 {formatDate(iv.scheduled_at)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>{iv.candidate_name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{iv.job_title}</div>
                  </div>
                  <span className="status-badge scheduled">Agendada</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    👤 Entrevistador: <span style={{ color: 'var(--text-primary)' }}>{iv.interviewer}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    ⏱ Duración: <span style={{ color: 'var(--text-primary)' }}>{iv.duration_minutes} min</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    🖥 Modalidad: <span style={{ color: 'var(--text-primary)' }}>{iv.mode === 'virtual' ? 'Virtual' : 'Presencial'}</span>
                  </div>
                  {iv.meeting_link && (
                    <a href={iv.meeting_link} target="_blank" rel="noreferrer"
                      style={{ fontSize: '13px', color: 'var(--accent-blue)', textDecoration: 'none' }}>
                      🔗 {iv.meeting_link.slice(0, 40)}...
                    </a>
                  )}
                </div>
                {iv.notes && (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '14px', padding: '8px', background: 'var(--bg-base)', borderRadius: '6px' }}>
                    📝 {iv.notes}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-success btn-sm" onClick={() => complete(iv.id)}>✅ Completar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => cancel(iv.id)}>❌ Cancelar</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-green)', marginBottom: '12px' }}>
            ✅ Completadas ({completed.length})
          </div>
          <div className="interviews-grid" style={{ marginBottom: '24px', opacity: 0.75 }}>
            {completed.map(iv => (
              <div key={iv.id} className="interview-card" style={{ borderColor: 'rgba(16,185,129,0.2)' }}>
                <div style={{ fontSize: '13px', color: 'var(--accent-green)', marginBottom: '8px' }}>✅ Completada</div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>{iv.candidate_name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{iv.job_title} • {formatDate(iv.scheduled_at)}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {interviews.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>Sin entrevistas agendadas</h3>
          <p>Agenda la primera entrevista con un candidato preseleccionado</p>
          <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setShowModal(true)}>
            + Agendar Primera Entrevista
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">📅 Agendar Entrevista</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Candidato *</label>
                <select className="form-select" value={form.candidateId} onChange={e => setForm(p => ({ ...p, candidateId: e.target.value }))}>
                  <option value="">— Seleccionar candidato —</option>
                  {MOCK_CANDIDATES.filter(c => ['shortlisted', 'contacted'].includes(c.status)).map(c => (
                    <option key={c.id} value={c.id}>{c.name} — Score: {c.ai_score}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Puesto</label>
                <select className="form-select" value={form.jobId} onChange={e => setForm(p => ({ ...p, jobId: e.target.value }))}>
                  <option value="">— Seleccionar puesto —</option>
                  {MOCK_JOBS.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Fecha *</label>
                  <input type="date" className="form-input" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Hora *</label>
                  <input type="time" className="form-input" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Duración (min)</label>
                  <select className="form-select" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: +e.target.value }))}>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                    <option value={120}>2 horas</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Modalidad</label>
                  <select className="form-select" value={form.mode} onChange={e => setForm(p => ({ ...p, mode: e.target.value }))}>
                    <option value="virtual">Virtual</option>
                    <option value="presencial">Presencial</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Entrevistador</label>
                <input className="form-input" value={form.interviewer} onChange={e => setForm(p => ({ ...p, interviewer: e.target.value }))} />
              </div>
              {form.mode === 'virtual' && (
                <div className="form-group">
                  <label className="form-label">Link de videollamada</label>
                  <input className="form-input" placeholder="https://meet.google.com/..." value={form.meetingLink} onChange={e => setForm(p => ({ ...p, meetingLink: e.target.value }))} />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Notas adicionales</label>
                <textarea className="form-textarea" placeholder="Instrucciones para el candidato..." value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={schedule}>📅 Agendar y Notificar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
