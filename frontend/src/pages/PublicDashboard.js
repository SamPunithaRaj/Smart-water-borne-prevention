import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Switch } from "../components/ui/switch";
import { toast } from "sonner";
import axios from "axios";
import { 
  Shield, LogOut, MapPin, TrendingUp, TrendingDown, Minus, AlertTriangle,
  ClipboardCheck, MessageSquare, BookOpen, Bell, Home, CheckCircle2
} from "lucide-react";
import { NotificationBell } from "../components/NotificationBell";
import { LanguageSelector } from "../components/LanguageSelector";
import { ThemeToggle } from "../components/ThemeToggle";
import { ActionPanel } from "../components/ActionPanel";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RISK_COLORS = {
  low: "#00d4aa",
  moderate: "#ffbb00",
  elevated: "#ff8c42",
  high: "#ff5757"
};

const PublicDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [symptoms, setSymptoms] = useState({
    diarrhea: false,
    fever: false,
    vomiting: false,
    abdominal_pain: false,
    weakness: false
  });
  
  // Refs for smooth scrolling
  const zoneRiskRef = useRef(null);
  const guidanceRef = useRef(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API}/public/dashboard`);
      setDashboard(response.data);
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckin = async () => {
    setSubmitting(true);
    try {
      await axios.post(`${API}/public/checkin`, symptoms);
      toast.success("✓ Weekly check-in submitted successfully");
      setCheckinOpen(false);
      setSymptoms({ diarrhea: false, fever: false, vomiting: false, abdominal_pain: false, weakness: false });
      await fetchDashboard();
      
      // Smooth scroll to zone risk summary after successful submission
      setTimeout(() => {
        if (zoneRiskRef.current) {
          zoneRiskRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
          });
          
          // Add a subtle highlight effect
          zoneRiskRef.current.classList.add('highlight-pulse');
          setTimeout(() => {
            zoneRiskRef.current?.classList.remove('highlight-pulse');
          }, 2000);
        }
      }, 300);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit check-in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getTrendIcon = (direction) => {
    if (direction === "rising") return <TrendingUp className="w-4 h-4 text-[#ff5757]" />;
    if (direction === "declining") return <TrendingDown className="w-4 h-4 text-[#00d4aa]" />;
    return <Minus className="w-4 h-4 text-[#ffbb00]" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f9fc]">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-[#635bff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#425466]">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const zone = dashboard?.zone;

  return (
    <div className="min-h-screen bg-[#f6f9fc]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-[#0a2540]">PHEWS</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <button onClick={() => navigate("/awareness")} className="nav-link" data-testid="nav-awareness">
              Awareness
            </button>
            <button onClick={() => navigate("/chatbot")} className="nav-link" data-testid="nav-chatbot">
              Health Assistant
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#425466]">{user?.name}</span>
            <button onClick={handleLogout} className="p-2 text-[#425466] hover:text-[#0a2540]" data-testid="logout-btn">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="pt-20 pb-8 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-[#0a2540] mb-1" data-testid="public-dashboard-title">
              Welcome, {dashboard?.user?.name}
            </h1>
            <div className="flex items-center gap-2 text-[#425466]">
              <Home className="w-4 h-4" />
              <span>{dashboard?.user?.locality}</span>
            </div>
          </div>

          {zone ? (
            <div ref={zoneRiskRef} className="stripe-card p-6 mb-6 fade-in" data-testid="zone-status-card">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-[#635bff]" />
                    <span className="text-sm text-[#425466]">{zone.state}</span>
                  </div>
                  <h2 className="text-xl font-semibold text-[#0a2540]">{zone.zone_name}</h2>
                </div>
                <div className={`risk-badge risk-${zone.risk_level}`} data-testid="zone-risk-level">
                  {zone.risk_level} Risk
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Confidence</div>
                  <div className="text-2xl font-semibold text-[#0a2540]">{zone.confidence}%</div>
                </div>
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Trend</div>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(zone.trend_direction)}
                    <span className="text-lg font-semibold text-[#0a2540] capitalize">{zone.trend_direction}</span>
                  </div>
                </div>
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Last Updated</div>
                  <div className="text-lg font-semibold text-[#0a2540]">
                    {new Date(zone.updated_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {zone.historical_data && zone.historical_data.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-[#0a2540] mb-3">7-Day Trend</h3>
                  <div className="h-24 bg-[#f6f9fc] rounded-xl p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={zone.historical_data}>
                        <defs>
                          <linearGradient id="colorZone" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={RISK_COLORS[zone.risk_level]} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={RISK_COLORS[zone.risk_level]} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" tick={false} axisLine={false} />
                        <YAxis hide />
                        <Tooltip />
                        <Area 
                          type="monotone" 
                          dataKey="symptom_index" 
                          stroke={RISK_COLORS[zone.risk_level]} 
                          strokeWidth={2}
                          fill="url(#colorZone)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="stripe-card p-8 text-center mb-6">
              <MapPin className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-[#425466]">Zone information not available</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div 
              className="stripe-card p-6 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => !dashboard?.has_weekly_checkin && setCheckinOpen(true)}
              data-testid="checkin-card"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#635bff]/10 flex items-center justify-center">
                  <ClipboardCheck className="w-6 h-6 text-[#635bff]" />
                </div>
                {dashboard?.has_weekly_checkin ? (
                  <span className="px-3 py-1 bg-[#00d4aa]/10 text-[#00a67d] rounded-full text-sm font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Done
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-[#ffbb00]/10 text-[#cc9600] rounded-full text-sm font-medium">Pending</span>
                )}
              </div>
              <h3 className="text-lg font-semibold text-[#0a2540] mb-1">Weekly Check-in</h3>
              <p className="text-sm text-[#425466]">
                {dashboard?.has_weekly_checkin 
                  ? "You've completed this week's health check-in" 
                  : "Submit your weekly health status"}
              </p>
            </div>

            <div 
              className="stripe-card p-6 cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => navigate("/chatbot")}
              data-testid="chatbot-card"
            >
              <div className="w-12 h-12 rounded-xl bg-[#00d4aa]/10 flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6 text-[#00d4aa]" />
              </div>
              <h3 className="text-lg font-semibold text-[#0a2540] mb-1">Health Assistant</h3>
              <p className="text-sm text-[#425466]">Ask about diseases, symptoms, and prevention</p>
            </div>
          </div>

          {dashboard?.advisories && dashboard.advisories.length > 0 && (
            <div className="stripe-card p-6" data-testid="advisories-section">
              <h3 className="text-lg font-semibold text-[#0a2540] mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#635bff]" />
                Health Advisories
              </h3>
              <div className="space-y-3">
                {dashboard.advisories.map((advisory, idx) => (
                  <div 
                    key={idx}
                    className={`p-4 rounded-xl border ${
                      advisory.severity === "high" ? "bg-red-50 border-red-200" :
                      advisory.severity === "elevated" ? "bg-orange-50 border-orange-200" :
                      advisory.severity === "moderate" ? "bg-amber-50 border-amber-200" :
                      "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                        advisory.severity === "high" ? "text-red-600" :
                        advisory.severity === "elevated" ? "text-orange-600" :
                        "text-amber-600"
                      }`} />
                      <div>
                        <h4 className="font-semibold text-[#0a2540] mb-1">{advisory.title}</h4>
                        <p className="text-sm text-[#425466]">{advisory.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Panel */}
          <div className="mt-6">
            <ActionPanel zoneName={zone?.zone_name || "Your Zone"} />
          </div>

          <div className="mt-6 flex justify-center">
            <button 
              onClick={() => navigate("/awareness")}
              className="flex items-center gap-2 text-[#635bff] dark:text-teal-400 font-medium hover:underline"
              data-testid="awareness-link"
            >
              <BookOpen className="w-4 h-4" />
              View Health Awareness Content
            </button>
          </div>
        </div>
      </div>

      <Dialog open={checkinOpen} onOpenChange={setCheckinOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Weekly Health Check-in</DialogTitle>
          </DialogHeader>
          <div className="mt-4 pb-4">
            <p className="text-sm text-[#425466] mb-6">
              Have you experienced any of the following symptoms in the past week?
            </p>
            <div className="space-y-4">
              {[
                { key: "diarrhea", label: "Diarrhea", desc: "Loose or watery stools" },
                { key: "fever", label: "Fever", desc: "Elevated body temperature" },
                { key: "vomiting", label: "Vomiting", desc: "Nausea or throwing up" },
                { key: "abdominal_pain", label: "Abdominal Pain", desc: "Stomach cramps" },
                { key: "weakness", label: "Weakness", desc: "Unusual fatigue" }
              ].map((symptom) => (
                <div key={symptom.key} className="flex items-center justify-between p-4 bg-[#f6f9fc] rounded-xl">
                  <div>
                    <div className="font-medium text-[#0a2540]">{symptom.label}</div>
                    <div className="text-xs text-[#425466]">{symptom.desc}</div>
                  </div>
                  <Switch
                    checked={symptoms[symptom.key]}
                    onCheckedChange={(checked) => setSymptoms({ ...symptoms, [symptom.key]: checked })}
                    data-testid={`symptom-${symptom.key}`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm text-blue-800">
                Your responses are anonymized and aggregated. No personal health information is stored.
              </p>
            </div>
            <button 
              onClick={handleCheckin}
              className="stripe-btn w-full py-3 mt-6"
              disabled={submitting}
              data-testid="submit-checkin"
            >
              {submitting ? "Submitting..." : "Submit Check-in"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PublicDashboard;
