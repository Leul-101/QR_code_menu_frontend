import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Spinner from "../../components/common/Spinner.jsx";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || "/staff/dashboard";
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password, remember);
      const redirectTo = location.state?.from?.pathname || "/staff/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-gutter">
      {/* Atmospheric background blur — decorative, matches the real mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-20"
      >
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-secondary-fixed blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-surface-variant blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-md">
        <div
          className="rounded-xl border border-surface-container bg-surface-container-lowest p-lg backdrop-blur-sm"
          style={{ boxShadow: "0 8px 32px rgba(62, 39, 35, 0.08)" }}
        >
          <div className="mb-xl flex flex-col items-center">
            <div className="mb-sm flex h-16 w-16 items-center justify-center rounded-full bg-primary-container shadow-md">
              <span
                className="material-symbols-outlined text-3xl text-white"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                coffee
              </span>
            </div>
            <h1 className="font-display text-display-lg text-primary">Addis Café</h1>
            <p className="mt-xs text-body-md text-on-surface-variant">
              Staff Portal Access
            </p>
          </div>

          <section>
            <header className="mb-md">
              <h2 className="font-display text-headline-sm text-on-surface">
                Welcome Back
              </h2>
            </header>

            <form onSubmit={handleSubmit} className="space-y-md">
              <div className="space-y-xs">
                <label
                  htmlFor="username"
                  className="block px-1 text-label-lg uppercase text-on-surface-variant"
                >
                  Username
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                    person
                  </span>
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter your username"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-3 pl-12 pr-4 text-body-md text-on-surface outline-none transition-all placeholder:text-outline focus:border-secondary focus:ring-2 focus:ring-secondary/10"
                  />
                </div>
              </div>

              <div className="space-y-xs">
                <label
                  htmlFor="password"
                  className="block px-1 text-label-lg uppercase text-on-surface-variant"
                >
                  Password
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                    lock
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-3 pl-12 pr-12 text-body-md text-on-surface outline-none transition-all placeholder:text-outline focus:border-secondary focus:ring-2 focus:ring-secondary/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-outline transition-colors hover:text-primary"
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-outline-variant text-secondary focus:ring-secondary"
                  />
                  <span className="text-body-md text-on-surface-variant">
                    Remember me
                  </span>
                </label>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="text-body-md text-secondary hover:underline"
                  title="No forgot-password flow exists yet"
                >
                  Forgot?
                </a>
              </div>

              {error && (
                <p className="text-center text-label-lg text-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-md flex w-full items-center justify-center gap-2 rounded-full bg-secondary py-4 font-display text-headline-sm text-on-secondary shadow-lg transition-all duration-200 hover:scale-[1.01] hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <Spinner size={20} />
                ) : (
                  <>
                    Login
                    <span className="material-symbols-outlined">arrow_forward</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        {USE_MOCK && (
          <p className="mt-md text-center text-body-md text-on-surface-variant">
            Mock mode — try{" "}
            <span className="font-semibold text-on-surface">
              keber@addis.cafe
            </span>{" "}
            / <span className="font-semibold text-on-surface">addis123</span>
          </p>
        )}
      </main>
    </div>
  );
}

export default LoginPage;
