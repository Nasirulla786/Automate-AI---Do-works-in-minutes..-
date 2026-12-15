import { useSelector } from "react-redux";
import BrandLogo from "../components/BrandLogo";

export default function Workspace() {
  const user = useSelector((state) => state.user.user);
  const displayName = user?.name || user?.email?.split("@")[0] || "there";

  return (
    <main className="workspace-page">
      <header className="workspace-header">
        <BrandLogo />
      </header>

      <section className="workspace-content">
        <div className="workspace-orbit" aria-hidden="true">
          <svg viewBox="0 0 72 72">
            <path d="M36 9 42.5 29.5 63 36 42.5 42.5 36 63 29.5 42.5 9 36l20.5-6.5L36 9Z" />
            <circle cx="55" cy="16" r="4" />
            <circle cx="17" cy="55" r="3" />
          </svg>
        </div>
        <p className="panel-kicker">YOUR WORKSPACE</p>
        <h1>Welcome in, {displayName}.</h1>
        <p className="workspace-description">
          You’re signed in and ready to make your work flow.
        </p>

        <div className="profile-card">
          {user?.profileImage ? (
            <img className="profile-avatar" src={user.profileImage} alt="" />
          ) : (
            <div className="profile-avatar profile-avatar-fallback" aria-hidden="true">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <span className="profile-label">SIGNED IN AS</span>
            <strong>{user?.name || displayName}</strong>
            <span className="profile-email">{user?.email}</span>
          </div>
          <span className="signed-in-indicator" aria-label="Signed in" />
        </div>

      </section>
      <footer className="workspace-footer">
        A little more focus. A lot less busywork.
      </footer>
    </main>
  );
}
