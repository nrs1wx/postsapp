import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="card">
      <div className="avatar" aria-hidden="true">
        {(user.email || "?").charAt(0).toUpperCase()}
      </div>
      <h1>Profile</h1>
      <dl className="details">
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>UID</dt>
        <dd>{user.uid}</dd>
      </dl>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
