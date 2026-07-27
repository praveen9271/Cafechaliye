import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { FiArrowLeft, FiCoffee, FiEye, FiEyeOff, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, loading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const authMode = location.state?.authModal;
  const currentPath = `${location.pathname}${location.search}${location.hash}`;
  const isSignup = authMode ? authMode === "signup" : location.pathname === "/signup";
  const backgroundLocation = location.state?.backgroundLocation;

  const closeTo = useMemo(() => {
    if (authMode) return currentPath;
    if (!backgroundLocation) return "/";
    return `${backgroundLocation.pathname || "/"}${backgroundLocation.search || ""}${backgroundLocation.hash || ""}`;
  }, [authMode, backgroundLocation, currentPath]);

  const modalState = backgroundLocation ? { backgroundLocation } : undefined;
  const loginTabState = authMode ? { authModal: "login" } : modalState;
  const signupTabState = authMode ? { authModal: "signup" } : modalState;
  const loginTabTo = authMode ? currentPath : "/login";
  const signupTabTo = authMode ? currentPath : "/signup";

  const closeModal = useCallback(() => {
    navigate(closeTo, { replace: true, state: null });
  }, [closeTo, navigate]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setError(""));
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "" },
    validate: (values) => {
      const errors = {};
      if (isSignup && !values.name.trim()) errors.name = "Full name is required";
      if (!values.email.trim()) errors.email = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email";
      if (!values.password) errors.password = "Password is required";
      else if (isSignup && values.password.length < 8) errors.password = "Password must be at least 8 characters";
      return errors;
    },
    onSubmit: async (values) => {
      setError("");
      try {
        if (isSignup) await register(values);
        else await login(values.email, values.password);
      } catch (err) {
        setError(String(err));
      }
    },
  });

  const fieldClass = "w-full rounded-xl border border-white/80 bg-black/28 py-3.5 pl-11 pr-4 text-white outline-none transition placeholder:text-white/45 focus:border-[#d4af37] focus:bg-black/42";

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/42 px-3 py-5 backdrop-blur-md sm:px-5"
      onMouseDown={closeModal}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="relative w-full max-w-[405px] overflow-hidden rounded-2xl border border-white/80 bg-[#171717]/78 p-6 text-white shadow-[0_30px_100px_rgba(0,0,0,.55)] backdrop-blur-2xl sm:p-7"
      >
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_8%,rgba(212,175,55,.28),transparent_28%),radial-gradient(circle_at_10%_100%,rgba(255,255,255,.12),transparent_32%),linear-gradient(135deg,rgba(112,82,42,.58),rgba(15,15,15,.82)_48%,rgba(118,118,118,.34))]" />

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={closeModal}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/14 bg-white/[.04] text-white/75 transition hover:border-[#d4af37] hover:text-[#d4af37]"
            aria-label="Close login"
          >
            <FiArrowLeft />
          </button>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#d4af37] text-black">
              <FiCoffee size={21} />
            </span>
            <span className="font-display text-xl font-black">Cafe Chaliye</span>
          </div>
        </div>

        <div className="mt-8">
          <p className="section-label">{isSignup ? "New member" : "Member login"}</p>
          <h1 id="auth-title" className="font-display mt-2 text-4xl font-black leading-none">
            {isSignup ? "Sign up" : "Log in"}
          </h1>
          <p className="mt-3 text-sm font-semibold leading-6 text-white/78">
            {isSignup ? "Create your Cafe Chaliye account." : "Continue to your Cafe Chaliye account."}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[.04] p-1">
          <Link
            to={loginTabTo}
            state={loginTabState}
            replace={Boolean(authMode)}
            className={`rounded-lg py-3 text-center text-sm font-black uppercase tracking-[.14em] transition ${!isSignup ? "bg-[#d4af37] text-black" : "text-white/45 hover:text-[#d4af37]"}`}
          >
            Log in
          </Link>
          <Link
            to={signupTabTo}
            state={signupTabState}
            replace={Boolean(authMode)}
            className={`rounded-lg py-3 text-center text-sm font-black uppercase tracking-[.14em] transition ${isSignup ? "bg-[#d4af37] text-black" : "text-white/45 hover:text-[#d4af37]"}`}
          >
            Sign up
          </Link>
        </div>

        <form onSubmit={formik.handleSubmit} className="mt-6 space-y-4">
          {isSignup && (
            <label className="relative block">
              <span className="sr-only">Full name</span>
              <FiUser className="absolute left-4 top-4 text-[#d4af37]" />
              <input
                required
                autoComplete="name"
                name="name"
                value={formik.values.name}
                onBlur={formik.handleBlur}
                onChange={formik.handleChange}
                placeholder="Full name"
                className={fieldClass}
              />
              {formik.touched.name && formik.errors.name && <span className="mt-1 block text-xs text-red-200">{formik.errors.name}</span>}
            </label>
          )}

          <label className="relative block">
            <span className="sr-only">Email address</span>
            <FiMail className="absolute left-4 top-4 text-[#d4af37]" />
            <input
              required
              autoComplete="email"
              name="email"
              type="email"
              value={formik.values.email}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="Email address"
              className={fieldClass}
            />
            {formik.touched.email && formik.errors.email && <span className="mt-1 block text-xs text-red-200">{formik.errors.email}</span>}
          </label>

          <label className="relative block">
            <span className="sr-only">Password</span>
            <FiLock className="absolute left-4 top-4 text-[#d4af37]" />
            <input
              required
              autoComplete={isSignup ? "new-password" : "current-password"}
              name="password"
              minLength={isSignup ? 8 : 1}
              type={showPassword ? "text" : "password"}
              value={formik.values.password}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="Password"
              className={`${fieldClass} pr-12`}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-4 top-4 text-white/58 transition hover:text-[#d4af37]"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
            {formik.touched.password && formik.errors.password && <span className="mt-1 block text-xs text-red-200">{formik.errors.password}</span>}
          </label>

          {error && <p role="alert" className="rounded-lg border border-red-300/25 bg-red-500/12 p-3 text-sm text-red-100">{error}</p>}

          <button disabled={loading} className="btn-filled w-full rounded-xl py-4 disabled:cursor-not-allowed disabled:opacity-55">
            {loading ? "Please wait..." : isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs font-semibold leading-5 text-white/76">
          By continuing, you agree to Cafe Chaliye customer terms and privacy policy.
        </p>
      </section>
    </div>
  );
};

export default Login;
