
import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import Notes from "./pages/Notes";
import Files from "./pages/Files";
import Analytics from "./pages/Analytics";
import PublicProject from "./pages/PublicProject";
import README from "./pages/README";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public page */}
      <Route
        path="/public/projects/:shareToken"
        element={<PublicProject />}
      />

      {/* Protected pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/projects/:projectId"
          element={<ProjectDetails />}
        />

        <Route
          path="/projects/:projectId/notes"
          element={<Notes />}
        />

        <Route
          path="/projects/:projectId/files"
          element={<Files />}
        />

        <Route
          path="/projects/:projectId/analytics"
          element={<Analytics />}
        />

        <Route
          path="/projects/:projectId/readme"
          element={<README />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
