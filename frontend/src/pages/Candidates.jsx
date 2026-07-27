import React, { useState } from 'react'
import { MOCK_CANDIDATES, MOCK_JOBS } from '../mockData.js'

const SCORE_COLOR = (s) => s >= 85 ? '#10b981' : s >= 70 ? '#4f8ef7' : s >= 55 ? '#f59e0b' : '#ef4444'
const SCORE_CLASS = (s) => s >= 85 ? 'excellent' : s >= 70 ? 'good' : s >= 55 ? 'average' : 'poor'

function ScoreRing({ score }) {
  const r = 28, c = 2 * Math.PI * r
  const fill = (score / 100) * c
  return (
    <div className="score-ring">
      <svg width="68" height="68" viewBox="0 0 68 68">
        <circle className="ring-bg" cx="34" cy="34" r={r} />
        <circle className={`ring-fill ${SCORE_CLASS(score)}`} cx="34" cy="34" r={r}
          strokeDasharray={`${fill} ${c}`} strokeDashoffset={0} />
      </svg>
      <div className="score-label">{score}</div>
    </div>
  )
}

const STATUS_MAP = {
  pending: 'Pendiente', reviewed: 'Revisado', shortlisted: 'Preseleccionado',
  contacted: 'Contactado', interview_scheduled: 'Entrevista', rejected: 'Rechazado'
}

export default function Candidates({ showToast }) {
  const [candidates, setCandidates] = useState(MOCK_CANDIDATES)
  const [filter, setFilter] = useState('all')
  const [minScore, setMinScore] = useState(0)
  const [selected, setSelected] = useState(null)
  const [jobFilter, setJobFilter] = useState('all')

  const filtered = candidates.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false
    if (jobFilter !== 'all' && c.job_id !== +jobFilter) return false
    if (c.ai_score < minScore) return false
    return true
  })

  const contactCandidate = (id) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, contacted: true, status: c.status === 'shortlisted' ? 'contacted' : c.status } : c))
    showToast('📧 Correo de contacto enviado al candidato')
  }

  const rejectCandidate = (id) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: 'rejected' } : c))
    showToast('Candidato marcado como rechazado')
    setSelected(null)
  }

  const getJobTitle = (jobId) => MOCK_JOBS.find(j => j.id === jobId)?.title || 'Puesto General'

  return (
    <>
      <div className="page-header">
        <div>
          <h2>👥 Candidatos</h2>
          <p>Revisa, filtra y gestiona todos los perfiles evaluados por la IA</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-success btn-sm" onClick={() => { candidates.filter(c => c.status === 'shortlisted' && !c.contacted).forEach(c => contactCandidate(c.id)) }}>
            📧 Contactar Preseleccionados
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '20px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select className="form-select" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="reviewed">Revisados</option>
            <option value="shortlisted">Preseleccionados</option>
            <option value="contacted">Contactados</option>
            <option value="interview_scheduled">Con Entrevista</option>
            <option value="rejected">Rechazados</option>
          </select>
          <select className="form-select" style={{ width: 'auto' }} value={jobFilter} onChange={e => setJobFilter(e.target.value)}>
            <option value="all">Todos los puestos</option>
            {MOCK_JOBS.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>Score mín: {minScore}</span>
            <input type="range" min={0} max={100} value={minScore} onChange={e => setMinScore(+e.target.value)}
              style={{ accentColor: 'var(--accent-blue)' }} />
          </div>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {filtered.length} candidato{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No se encontraron candidatos</h3>
          <p>Prueba cambiando los filtros de búsqueda</p>
        </div>
      ) : (
        <div className="candidates-grid">
          {filtered.map(c => {
            const skills = (() => { try { return JSON.parse(c.skills_found || '[]') } catch { return [] } })()
            return (
              <div key={c.id} className="candidate-card" onClick={() => setSelected(c)}>
                <ScoreRing score={c.ai_score} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <div className="candidate-name">{c.name}</div>
                    <span className={`status-badge ${c.status}`} style={{ fontSize: '10px', flexShrink: 0, marginLeft: '8px' }}>
                      {STATUS_MAP[c.status]}
                    </span>
                  </div>
                  <div className="candidate-meta">
                    📧 {c.email} • 🎓 {c.education}
                  </div>
                  <div className="candidate-meta">
                    💼 {c.experience_years} años exp • 🏢 {getJobTitle(c.job_id)}
                  </div>
                  <div className="candidate-tags">
                    {skills.slice(0, 3).map((s, i) => <span key={i} className="tag">{s}</span>)}
                    {skills.length > 3 && <span className="tag purple">+{skills.length - 3}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                    {!c.contacted && (c.status === 'shortlisted') && (
                      <button className="btn btn-success btn-sm" onClick={e => { e.stopPropagation(); contactCandidate(c.id) }}>
                        📧 Contactar
                      </button>
                    )}
                    {c.contacted && <span style={{ fontSize: '11px', color: 'var(--accent-green)' }}>✅ Contactado</span>}
                    {c.status !== 'rejected' && (
                      <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); rejectCandidate(c.id) }}>Rechazar</button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal" style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <span className="modal-title">👤 Perfil del Candidato</span>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  background: 'var(--grad-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px', fontWeight: 700, color: 'white', flexShrink: 0
                }}>{selected.name.charAt(0)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>{selected.name}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{selected.email} • {selected.phone}</div>
                  <div style={{ marginTop: '6px' }}>
                    <span className={`status-badge ${selected.status}`}>{STATUS_MAP[selected.status]}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <ScoreRing score={selected.ai_score} />
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Score IA</div>
                </div>
              </div>
              <hr className="divider" />
              <div>
                <div style={{ fontSize: '12px', color: 'var(--accent-blue)', fontWeight: 600, marginBottom: '6px' }}>🤖 ANÁLISIS IA</div>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{selected.ai_summary}</p>
              </div>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--accent-blue)', fontWeight: 600, marginBottom: '8px' }}>🛠 HABILIDADES DETECTADAS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {(() => { try { return JSON.parse(selected.skills_found || '[]') } catch { return [] } })().map((s, i) => (
                    <span key={i} className="skill-chip">{s}</span>
                  ))}
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Formación</div>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>{selected.education}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Experiencia</div>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>{selected.experience_years} años</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              {selected.status !== 'rejected' && (
                <button className="btn btn-danger" onClick={() => rejectCandidate(selected.id)}>Rechazar</button>
              )}
              {!selected.contacted && selected.status === 'shortlisted' && (
                <button className="btn btn-success" onClick={() => { contactCandidate(selected.id); setSelected(null) }}>
                  📧 Contactar
                </button>
              )}
              <button className="btn btn-primary" onClick={() => setSelected(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
