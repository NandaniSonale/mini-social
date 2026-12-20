export default function Navbar({ user, onLogin, onSignup, onLogout }) {
  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">M</span>
        <span>Mini Social</span>
      </div>
      <div className="nav-actions">
        {user ? (
          <>
            <span className="nav-user">
              <span className="nav-avatar">
                {(user.username?.[0] || "U").toUpperCase()}
              </span>
              <span className="welcome">{user.username}</span>
            </span>
            <button className="nav-button" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <>
            <button className="nav-button" onClick={onLogin}>Login</button>
            <button className="nav-button primary" onClick={onSignup}>Sign up</button>
          </>
        )}
      </div>
    </nav>
  );
}
