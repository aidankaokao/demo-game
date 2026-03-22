import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './components/Home'
import QingfengRPG from './QingfengRPG'
import Jianghu from './Jianghu'
import Trivia from './Trivia'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<QingfengRPG />} />
        <Route path="/jianghu" element={<Jianghu />} />
        <Route path="/trivia" element={<Trivia />} />
      </Routes>
    </BrowserRouter>
  )
}
