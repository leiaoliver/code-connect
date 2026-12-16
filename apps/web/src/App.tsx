import { Navigate, Route, Routes } from 'react-router'
import { FeedPage } from './pages/Feed'
import { LoginPage } from './pages/Login'
import { SignUpPage } from './pages/SignUp'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FeedPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignUpPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
