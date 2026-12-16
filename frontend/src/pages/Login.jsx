import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { signInWithPopup } from "firebase/auth";
import BrandLogo from "../components/BrandLogo";
import BackButton from "../components/BackButton";
import { auth, googleProvider } from "../firebase";
import { setUserData } from "../redux/slices/userSlice";

export default function Login({ loading, currentUserError }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from?.pathname || "/";

  if (loading) {
    return (
      <main className="auth-loading" aria-live="polite">
        <span className="loading-spinner" />
        <p>Getting your workspace ready...</p>
      </main>
    );
  }

  if (user) return <Navigate to="/" replace />;

  async function handleLogin() {
    setMessage("");
    setIsSubmitting(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const firebaseToken = await credential.user.getIdToken();
      const apiBaseUrl =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const { data } = await axios.post(
        `${apiBaseUrl}/api/auth/login`,
        { Firebase_token: firebaseToken },
        { withCredentials: true },
      );

      dispatch(setUserData(data.user));
      navigate(returnTo, { replace: true });
    } catch (signInError) {
      setMessage(
        signInError.response?.data?.message ||
          signInError.message ||
          "We couldn't sign you in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-label="Sign in to Automate AI">
        <aside className="login-story">
          <div className="story-glow story-glow-one" />
          <div className="story-glow story-glow-two" />
          <BrandLogo light />

          <div className="story-copy">
            <span className="eyebrow"><span /> YOUR WORKFLOW, REIMAGINED</span>
            <h1>Make room for work that matters.</h1>
            <p>
              Automate the busywork, connect your tools, and keep your best
              ideas moving forward.
            </p>
          </div>

          <div className="story-note">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
              <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
            </svg>
            <span>Less repetitive work. More room to think.</span>
          </div>
        </aside>

        <section className="login-panel">
          <div className="login-back-button"><BackButton fallback="/" /></div>
          <div className="mobile-brand"><BrandLogo /></div>
          <div className="login-content">
            <div className="welcome-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3.5 14.3 9.7 20.5 12l-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3L12 3.5Z" />
              </svg>
            </div>
            <p className="panel-kicker">WELCOME TO AUTOMATE AI</p>
            <h2>Sign in to continue</h2>
            <p className="login-description">
              Your focused workspace is just one step away.
            </p>

            {(message || currentUserError) && (
              <div className="login-error" role="alert">
                {message || currentUserError}
              </div>
            )}

            <button
              className="google-button"
              type="button"
              onClick={handleLogin}
              disabled={isSubmitting || loading}
            >
              {isSubmitting ? (
                <span className="button-spinner" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(2 2) scale(.92)" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.65 5.93c4.47-4.13 7.12-10.2 7.12-17.58Z" transform="translate(1 1) scale(.94)" />
                  <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19Z" transform="translate(2 2) scale(.92)" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.87l-7.65-5.93c-2.13 1.43-4.85 2.28-8.25 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(2 2) scale(.92)" />
                </svg>
              )}
              <span>{isSubmitting ? "Connecting..." : "Continue with Google"}</span>
              {!isSubmitting && (
                <svg className="button-arrow" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4.5 10h11m-4.5-4.5L15.5 10 11 14.5" />
                </svg>
              )}
            </button>

            <div className="secure-note">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 2.5 4 5v4.3c0 3.8 2.6 6.8 6 8.2 3.4-1.4 6-4.4 6-8.2V5l-6-2.5Z" />
                <path d="m7.5 10 1.7 1.7 3.5-3.5" />
              </svg>
              <span>Secure sign-in powered by Google and Firebase</span>
            </div>

            <p className="terms-copy">
              By continuing, you agree to use Automate AI responsibly.
            </p>
          </div>
          <footer className="login-footer">
            <span>© {new Date().getFullYear()} Automate AI</span>
            <span>Built for your best work.</span>
          </footer>
        </section>
      </section>
    </main>
  );
}
