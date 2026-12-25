import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import Navbar from './components/layout/Navbar'
import LoadingScreen from './components/ui/LoadingScreen'

const HomePage = lazy(() => import('./pages/HomePage'))
const ChemistryLab = lazy(() => import('./pages/ChemistryLab'))
const PhysicsLab = lazy(() => import('./pages/PhysicsLab'))
const BiologyLab = lazy(() => import('./pages/BiologyLab'))
const CurriculumGuide = lazy(() => import('./pages/CurriculumGuide'))

function NotFoundPage() {
  const location = useLocation()
  return (
    <section className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold tracking-widest text-sky-400">404 · SAYFA BULUNAMADI</p>
      <h1 className="mt-3 text-3xl font-bold text-white">Bu laboratuvar yolu bulunamadı</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        "{location.pathname}" adresi mevcut değil. Ana sayfaya dönerek deney alanlarından birini seçebilirsin.
      </p>
      <a href="/" className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950">Ana sayfaya dön</a>
    </section>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/mufredat" element={<CurriculumGuide />} />
            {/* Turkish & English route aliases */}
            <Route path="/kimya/*" element={<ChemistryLab />} />
            <Route path="/chemistry/*" element={<Navigate to="/kimya" replace />} />
            <Route path="/fizik/*" element={<PhysicsLab />} />
            <Route path="/physics/*" element={<Navigate to="/fizik" replace />} />
            <Route path="/biyoloji/*" element={<BiologyLab />} />
            <Route path="/biology/*" element={<Navigate to="/biyoloji" replace />} />
            {/* Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App
