import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import axios from "axios";
import { Shield, ArrowRight, MapPin, User, Home, BadgeCheck, AlertCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const VolunteerRegisterPage = () => {
  const navigate = useNavigate();
  const { registerVolunteer } = useAuth();
  const [loading, setLoading] = useState(false);
  const [regions, setRegions] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    volunteer_id: "",
    assigned_zone: "",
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
    if (formData.volunteer_id.length < 6) {
      toast.error("Volunteer ID must be at least 6 characters");
      return;
    }
    if (!formData.assigned_zone) {
      toast.error("Please select your assigned zone");
      return;
    }

    setLoading(true);
    try {
      await registerVolunteer(formData);
      toast.success("Volunteer registration successful!");
      navigate("/volunteer");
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

          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-sm font-medium mb-4">
            <BadgeCheck className="w-4 h-4" />
            Field Volunteer Registration
          </div>

          <h1 className="text-3xl font-semibold text-[#0a2540] mb-2">Become a volunteer</h1>
          <p className="text-[#425466] mb-6">Help monitor and report health conditions in your community</p>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Important Information</p>
                <ul className="space-y-1 text-blue-700">
                  <li>• Your Volunteer ID must be unique and cannot be changed</li>
                  <li>• You will be assigned to one zone permanently</li>
                  <li>• All reports will be tagged to your ID and zone</li>
                </ul>
              </div>
            </div>
          </div>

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
                data-testid="volunteer-name"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <BadgeCheck className="w-4 h-4 inline mr-2" />Volunteer ID (Unique)
              </label>
              <input
                type="text"
                className="stripe-input"
                placeholder="e.g., VOL-2024-001 (min 6 characters)"
                value={formData.volunteer_id}
                onChange={(e) => setFormData({ ...formData, volunteer_id: e.target.value.toUpperCase() })}
                required
                minLength={6}
                data-testid="volunteer-id"
              />
              <p className="text-xs text-[#425466] mt-1">This ID will be used to verify your reports</p>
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
                data-testid="volunteer-email"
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
                data-testid="volunteer-password"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <MapPin className="w-4 h-4 inline mr-2" />Assigned Zone (Cannot be changed)
              </label>
              <select
                className="stripe-input"
                value={formData.assigned_zone}
                onChange={(e) => setFormData({ ...formData, assigned_zone: e.target.value })}
                required
                data-testid="volunteer-zone"
              >
                <option value="">Select your assigned zone</option>
                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}, {region.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">
                <Home className="w-4 h-4 inline mr-2" />Local Address
              </label>
              <input
                type="text"
                className="stripe-input"
                placeholder="e.g., Sector 5, Near Main Market"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                required
                data-testid="volunteer-locality"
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
                data-testid="volunteer-mobile"
              />
              <p className="text-xs text-[#425466] mt-1">
                📱 For zone-specific alerts and emergency updates only. Your privacy is protected.
              </p>
            </div>

            <button 
              type="submit" 
              className="stripe-btn w-full py-3 flex items-center justify-center gap-2 mt-6"
              disabled={loading}
              data-testid="volunteer-submit"
            >
              {loading ? "Registering..." : "Register as Volunteer"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-[#425466] mt-8">
            Already registered?{" "}
            <Link to="/login" className="text-[#635bff] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-[#ff8c42] to-[#ffbb00] items-center justify-center p-12">
        <div className="max-w-lg">
          <h2 className="text-3xl font-semibold text-white mb-6">
            Volunteer Responsibilities
          </h2>
          <div className="space-y-4">
            {[
              "Submit field observations from your assigned zone",
              "Report estimated affected populations",
              "Assess local water quality and sanitation",
              "Track health trends in your community",
              "Contribute to AI risk calculations"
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
          <div className="mt-8 p-4 bg-white/10 rounded-xl">
            <p className="text-white/80 text-sm">
              <strong className="text-white">Note:</strong> All your reports are automatically processed by our AI system and contribute to zone-level risk assessments. Individual reports are never shown to administrators.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerRegisterPage;
