import { Navigate, Route, Routes } from "react-router-dom";
import useCurrentUser from "./hooks/useCurrentUser";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Workspace from "./pages/Workspace";

export default function App() {
  const { loading, error } = useCurrentUser();

  return(
    <Routes>
      <Route
        path="/login"
        element={<Login loading={loading} currentUserError={error} />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute loading={loading}>
            <Workspace />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
