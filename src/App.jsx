import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import OfflineBanner from "./components/OfflineBanner";
import PwaUpdatePrompt from "./components/PwaUpdatePrompt";
import ProtectedRoute from "./components/ProtectedRoute";
import Posts from "./pages/Posts";
import PostDetails from "./pages/PostDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Offline from "./pages/Offline";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <NavBar />
      <OfflineBanner />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/posts" replace />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/posts/:id" element={<PostDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="/offline" element={<Offline />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <PwaUpdatePrompt />
    </>
  );
}
