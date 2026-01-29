import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import axios from "axios";
import { Shield, ArrowRight, MapPin, User, Home } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PublicRegisterPage = () => {
  const navigate = useNavigate();
  const { registerPublic } = useAuth();
  const [loading, setLoading] = useState(false);
  const [regions, setRegions] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    zone_id: "",
    locality: "",
    mobile_number: ""
  });

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await axios.get(`${API}/regions`);
        setRegions(response.data);
      } catch (error) {
        console.error("Failed to fetch regions:", error);
      }
    };
    fetchRegions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!formData.zone_id) {
      toast.error("Please select your zone");
      return;
    }

    setLoading(true);
    try {
      await registerPublic(formData);
      toast.success("Registration successful!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#635bff] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-[#0a2540]">PHEWS</span>
          </Link>

          <h1 className="text-3xl font-semibold text-[#0a2540] mb-2">Create your account</h1>
          <p className="text-[#425466] mb-8">Join the community health monitoring network</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <User className="w-4 h-4 inline mr-2" />Full Name
              </label>
              <input
                type="text"
                className="stripe-input"
                placeholder="Your full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                data-testid="register-name"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Email</label>
              <input
                type="email"
                className="stripe-input"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="register-email"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Password</label>
              <input
                type="password"
                className="stripe-input"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                data-testid="register-password"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <MapPin className="w-4 h-4 inline mr-2" />Your Zone
              </label>
              <select
                className="stripe-input"
                value={formData.zone_id}
                onChange={(e) => setFormData({ ...formData, zone_id: e.target.value })}
                required
                data-testid="register-zone"
              >
                <option value="">Select your zone</option>
                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}, {region.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <Home className="w-4 h-4 inline mr-2" />Locality / Ward
              </label>
              <input
                type="text"
                className="stripe-input"
                placeholder="e.g., Andheri West, Ward 5"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                required
                data-testid="register-locality"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                Mobile Number
              </label>
              <input
                type="tel"
                className="stripe-input"
                placeholder="10-digit mobile number"
                value={formData.mobile_number}
                onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value.replace(/\D/g, '') })}
                required
                minLength={10}
                maxLength={10}
                pattern="[0-9]{10}"
                data-testid="register-mobile"
              />
              <p className="text-xs text-[#425466] mt-1">
                📱 For zone-specific alerts and health updates only. Your privacy is protected.
              </p>
            </div>

            <button 
              type="submit" 
              className="stripe-btn w-full py-3 flex items-center justify-center gap-2 mt-6"
              disabled={loading}
              data-testid="register-submit"
            >
              {loading ? "Creating account..." : "Create Account"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-[#425466] mt-8">
            Already have an account?{" "}
            <Link to="/login" className="text-[#635bff] font-medium hover:underline">
              Sign in
            </Link>
          </p>

          <p className="text-center text-[#425466] mt-4">
            Want to be a field volunteer?{" "}
            <Link to="/register/volunteer" className="text-[#635bff] font-medium hover:underline" data-testid="volunteer-register-link">
              Register as Volunteer
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-[#635bff] to-[#8b85ff] items-center justify-center p-12">
        <div className="max-w-lg">
          <h2 className="text-3xl font-semibold text-white mb-6">
            What you can do
          </h2>
          <div className="space-y-4">
            {[
              "View your zone's risk status and confidence score",
              "Submit weekly health check-ins",
              "Access disease awareness information",
              "Receive health advisories for your area",
              "Chat with our health awareness assistant"
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-white/90">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicRegisterPage;
