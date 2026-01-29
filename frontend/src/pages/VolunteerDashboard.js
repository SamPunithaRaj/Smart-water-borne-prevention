import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import { toast } from "sonner";
import axios from "axios";
import { 
  Shield, LogOut, MapPin, TrendingUp, TrendingDown, Minus, Plus,
  FileText, BadgeCheck, AlertTriangle, Droplets, Trash2, CheckCircle2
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

const VolunteerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reportForm, setReportForm] = useState({
    estimated_affected: "",
    observed_risk: "moderate",
    trend_indicator: "stable",
    water_quality_concern: false,
    sanitation_issue: false,
    notes: ""
  });
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);
  
  // Refs for smooth scrolling
  const zoneStatusRef = useRef(null);
  const reportsRef = useRef(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API}/volunteer/dashboard`);
      setDashboard(response.data);
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!reportForm.estimated_affected) {
      toast.error("Please enter estimated affected count");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/volunteer/report`, {
        ...reportForm,
        estimated_affected: parseInt(reportForm.estimated_affected)
      });
      toast.success("✓ Report submitted and processed by AI");
      setReportOpen(false);
      setReportForm({
        estimated_affected: "",
        observed_risk: "moderate",
        trend_indicator: "stable",
        water_quality_concern: false,
        sanitation_issue: false,
        notes: ""
      });
      await fetchDashboard();
      
      // Show success banner
      setShowSuccessBanner(true);
      setTimeout(() => setShowSuccessBanner(false), 5000);
      
      // Smooth scroll to zone status after successful submission
      setTimeout(() => {
        if (zoneStatusRef.current) {
          zoneStatusRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start',
            inline: 'nearest'
          });
          
          // Add highlight effect
          zoneStatusRef.current.classList.add('highlight-pulse');
          setTimeout(() => {
            zoneStatusRef.current?.classList.remove('highlight-pulse');
          }, 2000);
        }
      }, 300);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getTrendIcon = (direction) => {
    if (direction === "rising" || direction === "increasing") return <TrendingUp className="w-4 h-4 text-[#ff5757]" />;
    if (direction === "declining" || direction === "decreasing") return <TrendingDown className="w-4 h-4 text-[#00d4aa]" />;
    return <Minus className="w-4 h-4 text-[#ffbb00]" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f9fc]">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-[#635bff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#425466]">Loading volunteer dashboard...</p>
        </div>
      </div>
    );
  }

  const zone = dashboard?.zone;

  return (
    <div className="min-h-screen bg-[#f6f9fc]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-semibold text-[#0a2540]">PHEWS</span>
                <span className="text-xs text-[#ff8c42] ml-2 px-2 py-0.5 bg-[#ff8c42]/10 rounded-full">Volunteer</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setReportOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#635bff] text-white rounded-lg font-medium hover:bg-[#5851e6] transition-colors"
              data-testid="new-report-btn"
            >
              <Plus className="w-4 h-4" />
              Submit Report
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <span className="text-sm text-[#425466]">{user?.name}</span>
              <button onClick={handleLogout} className="p-2 text-[#425466] hover:text-[#0a2540]" data-testid="logout-btn">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-20 pb-8 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Success Banner */}
          {showSuccessBanner && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-center gap-3 slide-down" data-testid="success-banner">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100">Report Processed Successfully</h3>
                <p className="text-sm text-green-700 dark:text-green-300">Your zone update has been analyzed by our AI system and integrated into the risk assessment.</p>
              </div>
            </div>
          )}
          
          <div className="stripe-card p-6 mb-6 fade-in" data-testid="volunteer-info-card">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-[#0a2540] mb-1" data-testid="volunteer-dashboard-title">
                  Volunteer Dashboard
                </h1>
                <p className="text-[#425466]">{dashboard?.user?.locality}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-sm text-[#425466] mb-1">
                  <BadgeCheck className="w-4 h-4 text-[#635bff]" />
                  Volunteer ID
                </div>
                <div className="text-lg font-mono font-semibold text-[#0a2540]" data-testid="volunteer-id-display">
                  {dashboard?.user?.volunteer_id}
                </div>
              </div>
            </div>
            <div className="mt-4 p-4 bg-[#f6f9fc] rounded-xl flex items-center gap-4">
              <MapPin className="w-5 h-5 text-[#635bff]" />
              <div>
                <div className="text-sm text-[#425466]">Assigned Zone (Locked)</div>
                <div className="font-semibold text-[#0a2540]">
                  {zone?.zone_name}, {zone?.state}
                </div>
              </div>
            </div>
          </div>

          <div ref={zoneStatusRef} className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="stripe-card p-5">
              <div className="text-sm text-[#425466] mb-1">Total Reports</div>
              <div className="text-3xl font-semibold text-[#0a2540]">{dashboard?.total_reports || 0}</div>
            </div>
            <div className="stripe-card p-5">
              <div className="text-sm text-[#425466] mb-1">Zone Risk Level</div>
              <div className={`risk-badge risk-${zone?.risk_level || 'moderate'} mt-2`}>
                {zone?.risk_level || "N/A"}
              </div>
            </div>
            <div className="stripe-card p-5">
              <div className="text-sm text-[#425466] mb-1">Zone Confidence</div>
              <div className="text-3xl font-semibold text-[#0a2540]">{zone?.confidence || 0}%</div>
            </div>
          </div>

          <div className="stripe-card p-6" data-testid="reports-list">
            <h2 className="text-lg font-semibold text-[#0a2540] mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#635bff]" />
              My Submitted Reports
            </h2>
            {dashboard?.my_reports && dashboard.my_reports.length > 0 ? (
              <div className="space-y-3">
                {dashboard.my_reports.map((report, idx) => (
                  <div key={idx} className="p-4 bg-[#f6f9fc] rounded-xl">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`risk-badge risk-${report.observed_risk}`}>
                          {report.observed_risk}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-[#425466]">
                          {getTrendIcon(report.trend_indicator)}
                          <span className="capitalize">{report.trend_indicator}</span>
                        </div>
                      </div>
                      <span className="text-xs text-[#425466]">
                        {new Date(report.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-[#425466]">Affected: </span>
                        <span className="font-medium text-[#0a2540]">{report.estimated_affected}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Droplets className={`w-4 h-4 ${report.water_quality_concern ? 'text-[#ff5757]' : 'text-gray-300'}`} />
                        <span className={report.water_quality_concern ? 'text-[#ff5757]' : 'text-[#425466]'}>
                          Water Concern
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trash2 className={`w-4 h-4 ${report.sanitation_issue ? 'text-[#ff5757]' : 'text-gray-300'}`} />
                        <span className={report.sanitation_issue ? 'text-[#ff5757]' : 'text-[#425466]'}>
                          Sanitation Issue
                        </span>
                      </div>
                    </div>
                    {report.notes && (
                      <p className="mt-3 text-sm text-[#425466] border-t border-gray-200 pt-3">{report.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-[#425466]">No reports submitted yet</p>
                <button 
                  onClick={() => setReportOpen(true)}
                  className="mt-4 text-[#635bff] font-medium hover:underline"
                >
                  Submit your first report
                </button>
              </div>
            )}
          </div>

          {/* Action Panel */}
          <div className="mt-6">
            <ActionPanel zoneName={zone?.zone_name || "Your Zone"} />
          </div>
        </div>
      </div>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submit Field Report</DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-4 pb-4">
            <div className="p-4 bg-[#f6f9fc] rounded-xl">
              <div className="flex items-center gap-2 text-sm text-[#425466] mb-1">
                <MapPin className="w-4 h-4" />
                Report will be tagged to:
              </div>
              <div className="font-semibold text-[#0a2540]">{zone?.zone_name}, {zone?.state}</div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Estimated People Affected</label>
              <input
                type="number"
                className="stripe-input"
                placeholder="e.g., 50"
                value={reportForm.estimated_affected}
                onChange={(e) => setReportForm({ ...reportForm, estimated_affected: e.target.value })}
                data-testid="report-affected"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Observed Risk Level</label>
              <div className="grid grid-cols-4 gap-2">
                {["low", "moderate", "elevated", "high"].map((level) => (
                  <button
                    key={level}
                    onClick={() => setReportForm({ ...reportForm, observed_risk: level })}
                    className={`py-2 px-3 rounded-lg text-sm font-medium capitalize transition-all ${
                      reportForm.observed_risk === level 
                        ? "ring-2 ring-offset-1" 
                        : "opacity-60 hover:opacity-100"
                    }`}
                    style={{ 
                      backgroundColor: `${RISK_COLORS[level]}20`,
                      color: RISK_COLORS[level],
                      ringColor: RISK_COLORS[level]
                    }}
                    data-testid={`risk-${level}`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Trend Direction</label>
              <div className="grid grid-cols-3 gap-2">
                {["decreasing", "stable", "increasing"].map((trend) => (
                  <button
                    key={trend}
                    onClick={() => setReportForm({ ...reportForm, trend_indicator: trend })}
                    className={`py-2 px-3 rounded-lg text-sm font-medium capitalize border transition-all ${
                      reportForm.trend_indicator === trend 
                        ? "border-[#635bff] bg-[#635bff]/5 text-[#635bff]" 
                        : "border-gray-200 text-[#425466] hover:border-gray-300"
                    }`}
                    data-testid={`trend-${trend}`}
                  >
                    {trend}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-[#f6f9fc] rounded-xl">
                <div className="flex items-center gap-3">
                  <Droplets className="w-5 h-5 text-[#635bff]" />
                  <div>
                    <div className="font-medium text-[#0a2540]">Water Quality Concern</div>
                    <div className="text-xs text-[#425466]">Observed water contamination issues</div>
                  </div>
                </div>
                <Switch
                  checked={reportForm.water_quality_concern}
                  onCheckedChange={(checked) => setReportForm({ ...reportForm, water_quality_concern: checked })}
                  data-testid="water-concern-switch"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-[#f6f9fc] rounded-xl">
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-[#635bff]" />
                  <div>
                    <div className="font-medium text-[#0a2540]">Sanitation Issue</div>
                    <div className="text-xs text-[#425466]">Poor sanitation conditions observed</div>
                  </div>
                </div>
                <Switch
                  checked={reportForm.sanitation_issue}
                  onCheckedChange={(checked) => setReportForm({ ...reportForm, sanitation_issue: checked })}
                  data-testid="sanitation-switch"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Additional Notes (Optional)</label>
              <Textarea
                placeholder="Any additional observations..."
                value={reportForm.notes}
                onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
                rows={3}
                data-testid="report-notes"
              />
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm text-blue-800">
                Your report will be processed by AI and contribute to zone-level risk assessment. Individual reports are never shown to administrators.
              </p>
            </div>

            <button 
              onClick={handleSubmitReport}
              className="stripe-btn w-full py-3"
              disabled={submitting}
              data-testid="submit-report"
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VolunteerDashboard;
