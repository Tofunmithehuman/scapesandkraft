import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { login, selectIsAuthenticated } from "../../redux/slices/authSlice";
import { ToastProvider, useToast } from "../../components/Toastprovider";

// Toasts need to render inside the provider, so the provider wraps a
// separate inner component rather than AdminLogin itself.
const AdminLogin = () => (
  <ToastProvider>
    <AdminLoginContent />
  </ToastProvider>
);

const AdminLoginContent = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const navigate = useNavigate();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { status, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ username: "", password: "" });

  useEffect(() => {
    if (isAuthenticated) navigate("/admin");
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) toast.error(error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="min-h-screen bg-[#f0f1f2] flex items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-sm rounded-sm p-8 w-full max-w-sm flex flex-col gap-4"
      >
        <h1 className="text-2xl font-bold text-black/90 mb-2">Admin Login</h1>

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          required
          className="border border-black/10 rounded-sm px-4 py-3 text-base outline-none focus:border-[#256a48] transition-colors"
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="border border-black/10 rounded-sm px-4 py-3 text-base outline-none focus:border-[#256a48] transition-colors"
        />

        <button
          type="submit"
          disabled={status === "loading"}
          className="bg-[#256a48] text-white text-sm font-semibold px-8 py-3 rounded-sm shadow-md disabled:opacity-60"
        >
          {status === "loading" ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;