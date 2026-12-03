import { Navigate, Route, Routes } from 'react-router-dom'
import AuthGate from './components/AuthGate'
import Shell from './components/Shell'
import Board from './pages/Board'
import Ideas from './pages/Ideas'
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
        <Route path="/ideeen" element={<Ideas />} />
        <Route path="/producties" element={<Soon title="Producties" step="stap 4" />} />
        <Route path="/kansen" element={<Board key="kansen" kind="opportunity" />} />
        <Route path="/leren" element={<Board key="leren" kind="learning" />} />
        <Route path="/agenda" element={<Soon title="Agenda" step="stap 4" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
    </AuthGate>
  )
}
