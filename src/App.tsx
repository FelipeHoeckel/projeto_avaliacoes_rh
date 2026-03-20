import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import Cadastros from './pages/Cadastros'
import Avaliacoes from './pages/Avaliacoes'
import PDI from './pages/PDI'
import PDC from './pages/PDC'
import Relatorios from './pages/Relatorios'
import Configuracoes from './pages/Configuracoes'

const App = () => (
  <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route element={<Layout />}>
          <Route path="/cadastros" element={<Cadastros />} />
          <Route path="/avaliacoes" element={<Avaliacoes />} />
          <Route path="/pdi" element={<PDI />} />
          <Route path="/pdc" element={<PDC />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="/configuracoes" element={<Configuracoes />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
