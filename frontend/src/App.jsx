import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jobs from './pages/Jobs.jsx'
import Candidates from './pages/Candidates.jsx'
import Analysis from './pages/Analysis.jsx'
import Interviews from './pages/Interviews.jsx'
import Chat from './pages/Chat.jsx'

export default function App() {
  const [toast, setToast] = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        {/* Background orbs */}
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />

        <Sidebar />

        <main className="main-content">
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard showToast={showToast} />} />
              <Route path="/jobs" element={<Jobs showToast={showToast} />} />
              <Route path="/candidates" element={<Candidates showToast={showToast} />} />
              <Route path="/analysis" element={<Analysis showToast={showToast} />} />
              <Route path="/interviews" element={<Interviews showToast={showToast} />} />
              <Route path="/chat" element={<Chat />} />
            </Routes>
          </div>
        </main>

        {/* Toast notification */}
        {toast && (
          <div className={`toast ${toast.type}`}>
            <span>{toast.type === 'success' ? '✅' : '❌'}</span>
            <span>{toast.msg}</span>
          </div>
        )}
      </div>
    </BrowserRouter>
  )
}
