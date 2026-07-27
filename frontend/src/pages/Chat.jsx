import React, { useState, useRef, useEffect } from 'react'

const INITIAL_MESSAGES = [
  {
    id: 1, role: 'agent',
    text: '¡Hola! Soy **TalentAI**, tu asistente inteligente de Recursos Humanos. 🤖\n\nEstoy aquí para ayudarte con:\n• 📄 Análisis y filtrado de CVs\n• 🎯 Recomendación de candidatos idóneos\n• 📧 Contacto automatizado a candidatos\n• 📅 Agendamiento de entrevistas\n\n¿En qué parte del proceso de reclutamiento puedo ayudarte hoy?',
    time: new Date(),
  }
]

const QUICK_PROMPTS = [
  '¿Quiénes son los mejores candidatos para el puesto de Full Stack?',
  '¿Cómo filtrar candidatos con score mayor a 80?',
  '¿Puedes contactar a los candidatos preseleccionados?',
  '¿Cuántas entrevistas tenemos programadas esta semana?',
  '¿Qué candidatos debería rechazar?',
  'Explícame cómo funciona el análisis IA de CVs',
]

const AI_RESPONSES = {
  candidato: '📊 He analizado los perfiles disponibles en el sistema. Los candidatos con mayor puntuación son:\n\n• **Carlos Mendoza Ríos** — Score: 91/100 ⭐ (Dev Full Stack)\n• **Lucia Torres Paredes** — Score: 88/100 (RRHH)\n• **Ana Sofía Vargas** — Score: 84/100 (Dev Full Stack)\n\nTe recomiendo priorizar a Carlos y Lucia para entrevistas inmediatas. ¿Deseas que prepare los correos de invitación?',
  filtrar: '🎯 El sistema de filtrado IA funciona evaluando:\n\n**1. Habilidades técnicas (40%)** — Coincidencia entre el CV y los requisitos del puesto\n**2. Experiencia relevante (35%)** — Años y proyectos relacionados al rol\n**3. Formación académica (25%)** — Grado académico y especialización\n\nPuedes ajustar el umbral de score en la configuración de cada puesto. Actualmente tenemos:\n• 10 candidatos con score ≥ 70 (preseleccionados)\n• 3 candidatos con score ≥ 85 (prioritarios)',
  contactar: '📧 Puedo enviar correos personalizados a todos los candidatos preseleccionados simultáneamente.\n\nCada correo incluirá:\n• Nombre personalizado del candidato\n• El puesto al que aplica\n• Próximos pasos del proceso\n• Datos de contacto del equipo\n\n¿Confirmas el envío masivo a los **5 candidatos preseleccionados**? El sistema enviará automáticamente y registrará la fecha de contacto.',
  entrevista: '📅 Tienes **3 entrevistas programadas** esta semana:\n\n• **29 Jul** — Lucia Torres (Especialista RRHH) con Dra. Carmen López · 60 min\n• **30 Jul** — Carlos Mendoza (Dev Full Stack) con Ing. Marco Torres · 90 min\n• **02 Ago** — Ana Sofía Vargas (Dev Full Stack) · Presencial · 75 min\n\n¿Necesitas reagendar alguna o agregar un nuevo candidato al calendario?',
  rechazar: '❌ Basándome en el análisis IA, los candidatos con menor idoneidad son:\n\n• **Roberto Silva Campos** — Score: 55/100 — Perfil administrativo sin experiencia técnica específica\n• **Miguel Ángel Flores** — Score: 62/100 — Perfil junior sin proyectos de escala empresarial\n\nAmbos están por debajo del umbral de 65 puntos. ¿Confirmas marcarlos como rechazados y enviar correos de agradecimiento?',
  analisis: '🧠 El análisis IA de CVs funciona en 4 pasos:\n\n**1. Extracción de texto** — El sistema lee el PDF y extrae todo el contenido\n**2. Procesamiento con Gemini** — El modelo de IA de Google analiza el texto\n**3. Evaluación de idoneidad** — Compara el CV con los requisitos del puesto\n**4. Score 0-100** — Genera una puntuación con resumen, fortalezas y brechas\n\nEl análisis tarda aproximadamente **2-5 segundos** por CV. ¿Deseas analizar algún CV específico ahora?',
  default: '🤖 Entendido. Basándome en el estado actual del sistema:\n\n• **26 candidatos** registrados en total\n• **10 preseleccionados** con score ≥ 70\n• **3 entrevistas** programadas esta semana\n• **3 puestos** activos en proceso\n\nPuedo ayudarte a filtrar candidatos, enviar correos, agendar entrevistas o analizar nuevos CVs. ¿Qué necesitas?',
}

function getResponse(msg) {
  const m = msg.toLowerCase()
  if (m.includes('candidato') || m.includes('mejor') || m.includes('perfil')) return AI_RESPONSES.candidato
  if (m.includes('filtrar') || m.includes('score') || m.includes('ranking')) return AI_RESPONSES.filtrar
  if (m.includes('contactar') || m.includes('correo') || m.includes('email') || m.includes('notificar')) return AI_RESPONSES.contactar
  if (m.includes('entrevista') || m.includes('agendar') || m.includes('programada')) return AI_RESPONSES.entrevista
  if (m.includes('rechazar') || m.includes('descartar')) return AI_RESPONSES.rechazar
  if (m.includes('análisis') || m.includes('analizar') || m.includes('cv') || m.includes('como funciona')) return AI_RESPONSES.analisis
  return AI_RESPONSES.default
}

function formatMessage(text) {
  // Simple bold markdown parsing
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')
}

export default function Chat() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')

    const userMsg = { id: Date.now(), role: 'user', text: msg, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    // Simulate AI thinking delay
    const delay = 800 + Math.random() * 1000
    setTimeout(() => {
      const responseText = getResponse(msg)
      const agentMsg = { id: Date.now() + 1, role: 'agent', text: responseText, time: new Date() }
      setMessages(prev => [...prev, agentMsg])
      setLoading(false)
    }, delay)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>💬 Chat con TalentAI</h2>
          <p>Habla con el agente IA para gestionar el proceso de reclutamiento</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px', height: 'calc(100vh - 160px)' }}>
        {/* Chat main */}
        <div className="chat-container">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-agent-avatar">🤖</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>TalentAI Agent</div>
              <div style={{ fontSize: '12px', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div className="status-dot" style={{ width: '6px', height: '6px' }} />
                En línea • Gemini 1.5 Flash
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.map(msg => (
              <div key={msg.id}>
                {msg.role === 'agent' && (
                  <div className="chat-bubble agent">
                    <div className="bubble-label">TalentAI</div>
                    <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }} />
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '6px' }}>
                      {msg.time?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                )}
                {msg.role === 'user' && (
                  <div className="chat-bubble user">
                    <div>{msg.text}</div>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', marginTop: '6px', textAlign: 'right' }}>
                      {msg.time?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble agent">
                <div className="bubble-label">TalentAI</div>
                <div style={{ display: 'flex', gap: '5px', padding: '4px 0' }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: '7px', height: '7px', borderRadius: '50%',
                      background: 'var(--accent-blue)',
                      animation: `bounce 1s ease ${i * 0.15}s infinite`,
                    }} />
                  ))}
                </div>
                <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }`}</style>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <input
              id="chat-input"
              className="chat-input"
              placeholder="Escribe tu consulta al agente IA..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
            />
            <button className="chat-send-btn" onClick={() => send()} disabled={!input.trim() || loading}>
              ➤
            </button>
          </div>
        </div>

        {/* Quick prompts panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="card" style={{ flex: 1 }}>
            <div className="card-title" style={{ marginBottom: '14px' }}>⚡ Consultas Rápidas</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {QUICK_PROMPTS.map((p, i) => (
                <button key={i} className="btn btn-ghost btn-sm"
                  style={{ textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', lineHeight: 1.4 }}
                  onClick={() => send(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-title" style={{ marginBottom: '12px' }}>📊 Estado del Sistema</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Candidatos totales', value: '26', color: 'var(--accent-blue)' },
                { label: 'Preseleccionados', value: '10', color: 'var(--accent-purple)' },
                { label: 'Entrevistas', value: '3', color: 'var(--accent-green)' },
                { label: 'Puestos abiertos', value: '3', color: 'var(--accent-amber)' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: item.color, fontFamily: 'Space Grotesk' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
