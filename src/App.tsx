import { AppRouter } from './router'
import { AuthProvider } from './features/auth/providers/AuthProvider'

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}

export default App
