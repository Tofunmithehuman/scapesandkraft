import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../redux/slices/authSlice";

const linkClass = ({ isActive }) =>
  `px-3 py-1.5 sm:px-4 sm:py-2 rounded-sm text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
    isActive ? "bg-[#256a48] text-white" : "text-black/70 hover:bg-black/5"
  }`;

const AdminLayout = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#f0f1f2]">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h1 className="text-lg sm:text-xl font-bold text-black/90">
            Scapes &amp; Kraft <span className="text-[#256a48]">Admin</span>
          </h1>
          <nav className="flex flex-wrap items-center gap-2">
            <NavLink to="/admin" end className={linkClass}>
              Gallery
            </NavLink>
            <NavLink to="/admin/blogs" className={linkClass}>
              Blog
            </NavLink>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-sm text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">{children}</main>
    </div>
  );
};

export default AdminLayout;