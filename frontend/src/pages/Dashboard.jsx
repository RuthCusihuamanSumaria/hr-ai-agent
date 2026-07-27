import React from 'react'
import { MOCK_CANDIDATES, DASHBOARD_STATS, SCORE_TREND, MOCK_JOBS } from '../mockData.js'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

const SCORE_COLORS = ['#10b981', '#4f8ef7', '#f59e0b', '#ef4444']

const STATUS_DATA = [
  { name: 'Preseleccionados', value: 10, color: '#8b5cf6' },
  { name: 'Entrevistados', value: 3, color: '#10b981' },
  { name: 'En revisión', value: 7, color: '#4f8ef7' },
  { name: 'Rechazados', value: 6, color: '#ef4444' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border-glow)',
        borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: 'var(--text-primary)'
      }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard({ showToast }) {
  const s = DASHBOARD_STATS
  const topCandidates = [...MOCK_CANDIDATES]
    .sort((a, b) => b.ai_score - a.ai_score)
    .slice(0, 4)

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard General</h2>
          <p>Resumen en tiempo real del proceso de reclutamiento • Actualizado ahora</p>
        </div>
        <button className="btn btn-primary" onClick={() => showToast('Reporte generado correctamente')}>
          📄 Exportar Reporte
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👥</div>
          <div className="stat-value">{s.totalCandidates}</div>
          <div className="stat-label">Total Candidatos</div>
          <div className="stat-delta up">+4 esta semana</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">⭐</div>
          <div className="stat-value">{s.shortlisted}</div>
          <div className="stat-label">Preseleccionados</div>
          <div className="stat-delta up">+2 esta semana</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📅</div>
          <div className="stat-value">{s.interviewsScheduled}</div>
          <div className="stat-label">Entrevistas Agendadas</div>
          <div className="stat-delta up">+1 hoy</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">💼</div>
          <div className="stat-value">{s.openJobs}</div>
          <div className="stat-label">Puestos Abiertos</div>
          <div className="stat-delta down">-1 cerrado</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">🎯</div>
          <div className="stat-value">{s.avgScore}</div>
          <div className="stat-label">Score IA Promedio</div>
          <div className="stat-delta up">+3.2 pts</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Score Trend */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📈 Tendencia de Scores IA</span>
            <span className="tooltip-tag">Últimas 4 semanas</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={SCORE_TREND}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f8ef7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f8ef7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="week" tick={{ fill: '#8b9dc3', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b9dc3', fontSize: 12 }} axisLine={false} tickLine={false} domain={[50, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="avg" name="Score Promedio" stroke="#4f8ef7"
                  strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ fill: '#4f8ef7', r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🎯 Estado de Candidatos</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={STATUS_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={72}
                  paddingAngle={3} dataKey="value">
                  {STATUS_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {STATUS_DATA.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)', flex: 1 }}>{item.name}</span>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Candidates */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🏆 Top Candidatos por Score IA</span>
          <a href="/candidates" style={{ fontSize: '13px', color: 'var(--accent-blue)', textDecoration: 'none' }}>
            Ver todos →
          </a>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {topCandidates.map((c, i) => {
            const score = c.ai_score
            const color = score >= 85 ? '#10b981' : score >= 70 ? '#4f8ef7' : score >= 55 ? '#f59e0b' : '#ef4444'
            return (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', gap: '14px',
                padding: '12px', borderRadius: '10px',
                background: i === 0 ? 'linear-gradient(135deg, rgba(79,142,247,0.08), rgba(139,92,246,0.05))' : 'transparent',
                border: i === 0 ? '1px solid var(--border-subtle)' : '1px solid transparent',
                transition: 'all 0.2s ease'
              }}>
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: i === 0 ? 'var(--grad-primary)' : 'var(--bg-card)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', fontWeight: 700, color: i === 0 ? 'white' : 'var(--text-muted)', flexShrink: 0
                }}>
                  {i + 1}
                </div>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'var(--grad-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, color: 'white', fontSize: '14px', flexShrink: 0
                }}>
                  {c.name.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.education}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: 800, color, fontFamily: 'Space Grotesk, sans-serif' }}>{score}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Score IA</div>
                </div>
                <div style={{ width: '80px' }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${score}%`, background: color }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Open Jobs Summary */}
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <span className="card-title">💼 Puestos Activos</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {MOCK_JOBS.filter(j => j.status === 'open').map(job => (
            <div key={job.id} style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              padding: '10px 14px', borderRadius: '10px',
              background: 'var(--bg-card)', border: '1px solid var(--border-card)'
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{job.title}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{job.department} • {job.location}</div>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent-blue)' }}>{job.candidates_count}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Candidatos</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent-purple)' }}>{job.shortlisted}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Presel.</div>
                </div>
                <span className="status-badge open">Abierto</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
