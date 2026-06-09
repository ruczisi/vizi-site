import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import ReportTemplate from './components/ReportTemplate'
import ShanyuanguCang from './pages/shanyuangu-cang'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shanyuangu-cang" element={<ShanyuanguCang />} />
        <Route path="/:reportId" element={<ReportTemplate />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
