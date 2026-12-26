import { AppRouter } from './router'
import { AuthProvider } from './features/auth/providers/AuthProvider'
import { ProjectProvider } from './features/projects/providers/ProjectProvider'

function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <AppRouter />
      </ProjectProvider>
    </AuthProvider>
  )
}

export default App
