import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";
import { api } from "./api";

function getSavedUser() {
  try {
    if (!localStorage.getItem("token")) {
      localStorage.removeItem("user");
      return null;
    }
    const savedUser = JSON.parse(localStorage.getItem("user"));
    if (savedUser && typeof savedUser.email === "string") {
      return normalizeUser(savedUser);
    }
  } catch {
    // Ignore malformed saved session data.
  }

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return null;
}

function normalizeUser(userData) {
  const emailName = userData.email?.split("@")[0]?.trim();
  return {
    ...userData,
    username:
      typeof userData.username === "string" && userData.username.trim()
        ? userData.username.trim()
        : emailName || "User",
  };
}

function AppRoutes() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getSavedUser);

  useEffect(() => {
    function handleAuthExpired() {
      setUser(null);
      navigate("/login", { replace: true });
    }

    window.addEventListener("auth-expired", handleAuthExpired);
    if (user) {
      api("/auth/me").catch(() => {});
    }

    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, [navigate, user]);

  function login(userData) {
    const normalizedUser = normalizeUser(userData);
    localStorage.setItem("user", JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    navigate("/feed", { replace: true });
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login", { replace: true });
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Login
            onLogin={login}
            onSignup={() => navigate("/signup")}
            onBrowseFeed={() => navigate("/feed")}
          />
        }
      />
      <Route
        path="/signup"
        element={
          <Signup
            onSignup={login}
            onLogin={() => navigate("/login")}
            onBrowseFeed={() => navigate("/feed")}
          />
        }
      />
      <Route
        path="/feed"
        element={
          <>
            <Navbar
              user={user}
              onLogin={() => navigate("/login")}
              onSignup={() => navigate("/signup")}
              onLogout={logout}
            />
            <Feed
              user={user}
              onLoginRequired={() => navigate("/login")}
            />
          </>
        }
      />
      <Route
        path="/"
        element={
          <Navigate
            to={user ? "/feed" : "/login"}
            replace
          />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
