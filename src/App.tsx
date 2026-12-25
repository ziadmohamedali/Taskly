import { AppRouter } from './router'
import { AuthProvider } from './features/auth/providers/AuthProvider'
import { ProjectsProvider } from './features/projects/providers/ProjectsProvider'

function App() {
  return (
    <AuthProvider>
      <ProjectsProvider>
        <AppRouter />
      </ProjectsProvider>
    </AuthProvider>
  )
}

export default App
