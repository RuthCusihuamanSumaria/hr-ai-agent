import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { MOCK_JOBS } from '../mockData.js'

const SCORE_COLOR = (s) => s >= 85 ? '#10b981' : s >= 70 ? '#4f8ef7' : s >= 55 ? '#f59e0b' : '#ef4444'
const SCORE_CLASS = (s) => s >= 85 ? 'excellent' : s >= 70 ? 'good' : s >= 55 ? 'average' : 'poor'

function BigScoreRing({ score }) {
  const r = 44, c = 2 * Math.PI * r
  const fill = (score / 100) * c
  const color = SCORE_COLOR(score)
  return (
    <div className="score-circle-big">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle fill="none" stroke="var(--bg-base)" strokeWidth="8" cx="50" cy="50" r={r} />
        <circle fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          cx="50" cy="50" r={r}
          strokeDasharray={`${fill} ${c}`}
          style={{ transition: 'stroke-dasharray 1.2s ease', transform: 'rotate(-90deg)', transformOrigin: '50px 50px' }} />
      </svg>
      <div className="score-num" style={{
        position: 'absolute', inset: 0, display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
      }}>
        <span style={{ fontSize: '26px', fontWeight: 800, fontFamily: 'Space Grotesk', color }}>{score}</span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>/ 100</span>
      </div>
    </div>
  )
}

// Simulated AI analysis results
const simulateAnalysis = (name, jobTitle, score) => ({
  score,
  summary: `${name} presenta un perfil ${score >= 80 ? 'muy sólido' : score >= 65 ? 'adecuado' : 'parcialmente apto'} para el puesto de ${jobTitle}. La IA detectó ${score >= 75 ? 'alta' : 'moderada'} coincidencia con los requisitos técnicos y experiencia relevante en el área.`,
  skills_found: score >= 80
    ? ['React', 'Node.js', 'Docker', 'PostgreSQL', 'TypeScript', 'Git', 'REST APIs']
    : score >= 65
    ? ['JavaScript', 'React', 'SQL', 'Git', 'HTML', 'CSS']
    : ['HTML', 'CSS', 'JavaScript', 'Git'],
  experience_years: Math.floor(score / 15),
  education: 'Ingeniería de Sistemas — Universidad Nacional',
  strengths: ['Formación académica relevante', 'Habilidades técnicas verificadas'],
  gaps: score < 75 ? ['Poca experiencia en proyectos de escala'] : [],
  recommendation: score >= 75 ? 'CONTRATAR' : score >= 60 ? 'CONSIDERAR' : 'RECHAZAR',
  interview_suggested: score >= 65,
})

export default function Analysis({ showToast }) {
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', jobId: '' })
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState(null)

  const onDrop = useCallback(accepted => {
    if (accepted.length > 0) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
  })

  const handleAnalyze = () => {
    if (!file) { showToast('Por favor sube un archivo PDF', 'error'); return }
    if (!form.name) { showToast('Ingresa el nombre del candidato', 'error'); return }

    setAnalyzing(true)
    setResult(null)

    // Simulate AI analysis with delay
    setTimeout(() => {
      const job = MOCK_JOBS.find(j => j.id === +form.jobId)
      const score = Math.floor(Math.random() * 40) + 55 // 55-95
      const res = simulateAnalysis(form.name, job?.title || 'Puesto General', score)
      setResult(res)
      setAnalyzing(false)
      showToast(`✅ Análisis completado — Score: ${score}/100`)
    }, 2800)
  }

  const RECO_COLOR = { CONTRATAR: '#10b981', CONSIDERAR: '#4f8ef7', RECHAZAR: '#ef4444' }
  const RECO_ICON = { CONTRATAR: '✅', CONSIDERAR: '🤔', RECHAZAR: '❌' }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>🧠 Análisis IA de CV</h2>
          <p>Sube un currículum en PDF y el agente IA evaluará al candidato en segundos</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Upload panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '16px' }}>📤 Subir CV</div>

            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              {file ? (
                <>
                  <span className="dropzone-icon">📄</span>
                  <h3>{file.name}</h3>
                  <p style={{ color: 'var(--accent-green)' }}>✅ Archivo listo para analizar</p>
                  <p style={{ marginTop: '8px', fontSize: '12px' }}>{(file.size / 1024).toFixed(1)} KB</p>
                </>
              ) : (
                <>
                  <span className="dropzone-icon">📂</span>
                  <h3>{isDragActive ? '¡Suelta el archivo aquí!' : 'Arrastra tu CV aquí'}</h3>
                  <p>o haz clic para seleccionar un PDF</p>
                  <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>Solo archivos PDF • Máx. 10 MB</p>
                </>
              )}
            </div>

            {file && (
              <button className="btn btn-ghost btn-sm" style={{ marginTop: '10px' }} onClick={() => setFile(null)}>
                ✕ Quitar archivo
              </button>
            )}
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: '16px' }}>👤 Datos del Candidato</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Nombre completo *</label>
                <input className="form-input" placeholder="Carlos Mendoza Ríos" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" placeholder="candidato@email.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Puesto al que aplica</label>
                <select className="form-select" value={form.jobId} onChange={e => setForm(p => ({ ...p, jobId: e.target.value }))}>
                  <option value="">— Seleccionar puesto —</option>
                  {MOCK_JOBS.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                </select>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAnalyze}
                disabled={analyzing}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {analyzing ? '🔄 Analizando con IA...' : '🧠 Analizar CV con IA'}
              </button>
            </div>
          </div>
        </div>

        {/* Results panel */}
        <div>
          {!result && !analyzing && (
            <div className="empty-state" style={{ background: 'var(--bg-surface)', border: '1px dashed var(--border-card)', borderRadius: 'var(--radius-xl)', padding: '64px 32px' }}>
              <div className="empty-icon">🤖</div>
              <h3>Esperando análisis</h3>
              <p>Sube un PDF e ingresa los datos del candidato para que el agente IA evalúe el perfil</p>
            </div>
          )}

          {analyzing && (
            <div className="card" style={{ textAlign: 'center', padding: '64px 32px' }}>
              <div className="spinner" style={{ margin: '0 auto 20px' }} />
              <h3 style={{ fontFamily: 'Space Grotesk', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Analizando CV con Gemini AI...
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                Extrayendo habilidades, experiencia y calculando score de idoneidad
              </p>
              <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' }}>
                {['📄 Extrayendo texto del PDF...', '🔍 Detectando habilidades técnicas...', '📊 Calculando score de idoneidad...', '✉️ Preparando recomendación...'].map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '13px' }}>
                    <div className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }} />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result && (
            <div className="analysis-result">
              {/* Score Hero */}
              <div className="score-hero">
                <BigScoreRing score={result.score} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk', color: 'var(--text-primary)' }}>
                    {form.name}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    {result.education} • {result.experience_years} años de experiencia
                  </div>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px',
                    padding: '8px 16px', borderRadius: '99px',
                    background: `${RECO_COLOR[result.recommendation]}22`,
                    border: `1px solid ${RECO_COLOR[result.recommendation]}44`,
                    color: RECO_COLOR[result.recommendation],
                    fontWeight: 700, fontSize: '14px'
                  }}>
                    {RECO_ICON[result.recommendation]} Recomendación: {result.recommendation}
                  </div>
                </div>
              </div>

              <hr className="divider" />

              {/* Summary */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-blue)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  🤖 Análisis IA
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.summary}</p>
              </div>

              {/* Skills */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-blue)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  🛠 Habilidades Detectadas
                </div>
                <div>
                  {result.skills_found.map((s, i) => <span key={i} className="skill-chip">{s}</span>)}
                </div>
              </div>

              {/* Strengths & Gaps */}
              <div className="grid-2" style={{ marginBottom: '20px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#10b981', marginBottom: '8px', textTransform: 'uppercase' }}>✅ Fortalezas</div>
                  {result.strengths.map((s, i) => (
                    <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>• {s}</div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#f59e0b', marginBottom: '8px', textTransform: 'uppercase' }}>⚠️ Brechas</div>
                  {result.gaps.length === 0
                    ? <div style={{ fontSize: '13px', color: 'var(--accent-green)' }}>✅ Sin brechas significativas</div>
                    : result.gaps.map((g, i) => (
                      <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>• {g}</div>
                    ))
                  }
                </div>
              </div>

              {result.interview_suggested && (
                <div style={{
                  padding: '14px 16px', borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))',
                  border: '1px solid rgba(16,185,129,0.25)',
                  display: 'flex', alignItems: 'center', gap: '12px'
                }}>
                  <span style={{ fontSize: '24px' }}>📅</span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--accent-green)', fontSize: '14px' }}>Entrevista Recomendada</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      El agente IA recomienda agendar una entrevista con este candidato
                    </div>
                  </div>
                  <button className="btn btn-success btn-sm" style={{ marginLeft: 'auto' }}>
                    Agendar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
