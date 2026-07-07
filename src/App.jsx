import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import ThemeToggle from "./components/common/ThemeToggle.jsx";
import AuthProvider from "./context/AuthContext.jsx";
import ThemeProvider from "./context/ThemeContext.jsx";
import AppRoutes from "./router/routes.jsx";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <ThemeToggle />
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
