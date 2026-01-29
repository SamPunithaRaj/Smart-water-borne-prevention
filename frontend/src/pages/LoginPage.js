import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { Shield, ArrowRight } from "lucide-react";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      toast.success("Welcome back!");
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "volunteer") navigate("/volunteer");
      else navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      await login("admin@phews.gov.in", "admin123");
      toast.success("Demo admin access granted");
      navigate("/admin");
    } catch (error) {
      toast.error("Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-[#635bff] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-[#0a2540]">PHEWS</span>
          </Link>

          <h1 className="text-3xl font-semibold text-[#0a2540] mb-2">Welcome back</h1>
          <p className="text-[#425466] mb-8">Sign in to access your dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Email</label>
              <input
                type="email"
                className="stripe-input"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="login-email"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Password</label>
              <input
                type="password"
                className="stripe-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                data-testid="login-password"
              />
            </div>
            <button 
              type="submit" 
              className="stripe-btn w-full py-3 flex items-center justify-center gap-2"
              disabled={loading}
              data-testid="login-submit"
            >
              {loading ? "Signing in..." : "Sign in"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-[#f6f9fc] text-sm text-[#425466]">or</span>
            </div>
          </div>

          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-3 px-4 border border-gray-200 rounded-lg font-medium text-[#0a2540] hover:bg-white hover:border-gray-300 transition-colors flex items-center justify-center gap-2"
            data-testid="demo-login"
          >
            <Shield className="w-4 h-4 text-[#635bff]" />
            Demo Admin Login
          </button>

          <p className="text-center text-[#425466] mt-8">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#635bff] font-medium hover:underline" data-testid="register-link">
              Register as Public User
            </Link>
            {" "}or{" "}
            <Link to="/register/volunteer" className="text-[#635bff] font-medium hover:underline" data-testid="volunteer-link">
              Field Volunteer
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-[#0a2540] items-center justify-center p-12">
        <div className="max-w-lg text-center">
          <div className="w-20 h-20 rounded-2xl bg-[#635bff] flex items-center justify-center mx-auto mb-8">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-semibold text-white mb-4">
            Health Intelligence Platform
          </h2>
          <p className="text-gray-400 text-lg leading-relaxed">
            AI-powered early warning system protecting communities across India from water-borne disease outbreaks.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
