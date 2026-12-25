import { Navigate, Route, Routes } from 'react-router-dom'
import { SocialPreviewRoutes } from '@/modules/social-preview/SocialPreviewRoutes'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/social-preview" replace />} />
      <Route path="/social-preview/*" element={<SocialPreviewRoutes />} />
      <Route path="*" element={<Navigate to="/social-preview" replace />} />
    </Routes>
  )
}
