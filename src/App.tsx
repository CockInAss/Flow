import { Navigate, Route, Routes } from 'react-router-dom'
import AuthGate from './components/AuthGate'
import Shell from './components/Shell'
import Inbox from './pages/Inbox'
import Soon from './pages/Soon'
import Tasks from './pages/Tasks'
import Today from './pages/Today'

export default function App() {
  return (
    <AuthGate>
    <Shell>
      <Routes>
        <Route path="/" element={<Today />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/taken" element={<Tasks />} />
        <Route path="/ideeen" element={<Soon title="Ideeën" step="stap 3" />} />
        <Route path="/producties" element={<Soon title="Producties" step="stap 4" />} />
        <Route path="/kansen" element={<Soon title="Kansen" step="stap 3" />} />
        <Route path="/leren" element={<Soon title="Leren" step="stap 3" />} />
        <Route path="/agenda" element={<Soon title="Agenda" step="stap 4" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
    </AuthGate>
  )
}
