import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/jobs', icon: '💼', label: 'Puestos de Trabajo' },
  { path: '/candidates', icon: '👥', label: 'Candidatos', badge: 3 },
  { path: '/analysis', icon: '🧠', label: 'Análisis IA' },
  { path: '/interviews', icon: '📅', label: 'Entrevistas', badge: 3 },
  { path: '/chat', icon: '💬', label: 'Chat con Agente' },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">🤖</div>
          <div className="logo-text">
            <h1>TalentAI</h1>
            <span>Agente de Reclutamiento IA</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Módulos</div>
        {NAV_ITEMS.map(item => (
          <div
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </div>
        ))}
      </nav>

      {/* AI Status footer */}
      <div className="sidebar-footer">
        <div className="sidebar-ai-status">
          <div className="status-dot" />
          <div>
            <div className="ai-status-text">Agente IA Activo</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Gemini 1.5 Flash</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
