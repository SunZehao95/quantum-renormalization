import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import SimulationPage from './pages/SimulationPage'
import ConceptsPage from './pages/ConceptsPage'
import ExplorePage from './pages/ExplorePage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/simulation" element={<SimulationPage />} />
      <Route path="/concepts" element={<ConceptsPage />} />
      <Route path="/explore" element={<ExplorePage />} />
    </Routes>
  )
}
