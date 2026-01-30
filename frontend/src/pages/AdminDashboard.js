import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { MapContainer, TileLayer, CircleMarker, useMap } from "react-leaflet";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, AreaChart, Area } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { 
  Shield, LogOut, MapPin, TrendingUp, TrendingDown, Minus, AlertTriangle,
  Activity, Users, FileText, Bell, ChevronRight, Zap, Info, Check, Download, Image as ImageIcon, Map, Send
} from "lucide-react";
import { NotificationBell } from "../components/NotificationBell";
import { LanguageSelector } from "../components/LanguageSelector";
import { ThemeToggle } from "../components/ThemeToggle";
import { FieldEvidenceViewer } from "../components/FieldEvidenceViewer";
import { ZoneAlertPanel } from "../components/ZoneAlertPanel";
import "leaflet/dist/leaflet.css";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RISK_COLORS = {
  low: "#00d4aa",
  moderate: "#ffbb00",
  elevated: "#ff8c42",
  high: "#ff5757"
};

const MapController = () => {
  const map = useMap();
  useEffect(() => {
    map.setView([22.5, 80], 5);
    map.setMaxBounds([[4, 60], [40, 100]]);
    map.setMinZoom(4);
  }, [map]);
  return null;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [advisoryOpen, setAdvisoryOpen] = useState(false);
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [advisoryForm, setAdvisoryForm] = useState({ title: "", content: "", severity: "moderate", preventive_actions: [] });
  const [overrideForm, setOverrideForm] = useState({ risk_level: "", justification: "" });
  const [activeTab, setActiveTab] = useState("map"); // "map" or "evidence"
  const [showZoneAlert, setShowZoneAlert] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/admin/dashboard`);
      setDashboard(response.data);
      if (!selectedZone && response.data.zones?.length > 0) {
        setSelectedZone(response.data.zones[0]);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedZone]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleZoneClick = (zone) => {
    setSelectedZone(zone);
  };

  const handlePublishAdvisory = async () => {
    if (!advisoryForm.title || !advisoryForm.content) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      await axios.post(`${API}/admin/advisory`, {
        ...advisoryForm,
        zone_ids: selectedZone ? [selectedZone.zone_id] : [],
        preventive_actions: advisoryForm.content.split("\n").filter(l => l.trim())
      });
      toast.success("Advisory published successfully");
      setAdvisoryOpen(false);
      setAdvisoryForm({ title: "", content: "", severity: "moderate", preventive_actions: [] });
      fetchDashboard();
    } catch (error) {
      toast.error("Failed to publish advisory");
    }
  };

  const handleOverride = async () => {
    if (!overrideForm.justification || overrideForm.justification.length < 20) {
      toast.error("Justification must be at least 20 characters");
      return;
    }
    try {
      await axios.put(`${API}/admin/zones/${selectedZone.zone_id}/override`, overrideForm);
      toast.success("Zone risk level overridden");
      setOverrideOpen(false);
      setOverrideForm({ risk_level: "", justification: "" });
      fetchDashboard();
    } catch (error) {
      toast.error("Failed to override zone");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleExportPDF = async () => {
    if (!selectedZone) {
      toast.error("Please select a zone first");
      return;
    }
    
    try {
      toast.info("Generating PDF report...");
      const response = await axios.get(
        `${API}/admin/zones/${selectedZone.zone_id}/export-pdf`,
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `PHEWS_Report_${selectedZone.zone_name.replace(' ', '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success("PDF report downloaded successfully");
    } catch (error) {
      console.error("Failed to export PDF:", error);
      toast.error("Failed to generate PDF report");
    }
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
          <p className="text-[#425466]">Loading intelligence dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-[#f6f9fc] dark:bg-slate-950">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-semibold text-[#0a2540] dark:text-white">PHEWS</span>
                <span className="text-xs text-[#425466] dark:text-slate-400 ml-2 px-2 py-0.5 bg-[#635bff]/8 rounded-full">Admin</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSelector />
            <NotificationBell />
            <button
              onClick={() => setAdvisoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#635bff] text-white rounded-lg font-medium hover:bg-[#5851e6] transition-colors"
              data-testid="publish-advisory-btn"
            >
              <Bell className="w-4 h-4" />
              {t('dashboard.publishAdvisory')}
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-slate-700">
              <span className="text-sm text-[#425466] dark:text-slate-400">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="p-2 text-[#425466] dark:text-slate-400 hover:text-[#0a2540] dark:hover:text-white transition-colors"
                data-testid="logout-btn"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Tab Navigation */}
      <div className="pt-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="px-6">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${
                activeTab === "map"
                  ? "border-teal-600 dark:border-teal-400 text-teal-600 dark:text-teal-400"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              data-testid="tab-map"
            >
              <Map className="w-4 h-4" />
              Zone Intelligence
            </button>
            <button
              onClick={() => setActiveTab("evidence")}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 ${
                activeTab === "evidence"
                  ? "border-teal-600 dark:border-teal-400 text-teal-600 dark:text-teal-400"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
              data-testid="tab-evidence"
            >
              <ImageIcon className="w-4 h-4" />
              Field Evidence
            </button>
          </div>
        </div>
      </div>

      {activeTab === "map" ? (
        <div className="flex h-[calc(100vh-128px)]">
          <div className="flex-1 p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-[#0a2540] dark:text-white" data-testid="admin-title">
                  Health Intelligence Command
                </h1>
              <p className="text-[#425466] text-sm">Real-time AI-processed risk monitoring across India</p>
            </div>
            <div className="flex items-center gap-6">
              {Object.entries(dashboard?.summary?.risk_distribution || {}).map(([level, count]) => (
                <div key={level} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: RISK_COLORS[level] }}></div>
                  <span className="text-sm text-[#425466] capitalize">{level}</span>
                  <span className="text-sm font-semibold text-[#0a2540]">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="h-[calc(100%-80px)] rounded-2xl overflow-hidden shadow-lg" data-testid="risk-map">
            <MapContainer center={[22.5, 80]} zoom={5} className="h-full w-full" scrollWheelZoom={true}>
              <MapController />
              <TileLayer
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              {dashboard?.zones?.map((zone) => (
                <CircleMarker
                  key={zone.zone_id}
                  center={[zone.lat, zone.lng]}
                  radius={selectedZone?.zone_id === zone.zone_id ? 18 : 14}
                  pathOptions={{
                    fillColor: RISK_COLORS[zone.risk_level],
                    fillOpacity: selectedZone?.zone_id === zone.zone_id ? 0.9 : 0.7,
                    color: selectedZone?.zone_id === zone.zone_id ? "#0a2540" : RISK_COLORS[zone.risk_level],
                    weight: selectedZone?.zone_id === zone.zone_id ? 3 : 2
                  }}
                  eventHandlers={{
                    click: () => handleZoneClick(zone)
                  }}
                />
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="w-[420px] bg-white border-l border-gray-100 overflow-y-auto">
          {selectedZone ? (
            <div className="p-6 slide-in" data-testid="zone-intelligence-panel">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-4 h-4 text-[#635bff]" />
                    <span className="text-sm text-[#425466]">{selectedZone.state}</span>
                  </div>
                  <h2 className="text-xl font-semibold text-[#0a2540]">{selectedZone.zone_name}</h2>
                </div>
                <div 
                  className={`risk-badge risk-${selectedZone.risk_level}`}
                  data-testid="zone-risk-badge"
                >
                  {selectedZone.risk_level}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Confidence</div>
                  <div className="text-2xl font-semibold text-[#0a2540]">{selectedZone.confidence}%</div>
                </div>
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Trend</div>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(selectedZone.trend_direction)}
                    <span className="text-lg font-semibold text-[#0a2540] capitalize">{selectedZone.trend_direction}</span>
                  </div>
                </div>
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Escalation Risk</div>
                  <div className="text-2xl font-semibold text-[#0a2540]">{selectedZone.escalation_probability}%</div>
                </div>
                <div className="bg-[#f6f9fc] rounded-xl p-4">
                  <div className="text-sm text-[#425466] mb-1">Field Reports</div>
                  <div className="text-2xl font-semibold text-[#0a2540]">{selectedZone.volunteer_reports_count || 0}</div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-medium text-[#0a2540] mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#635bff]" />
                  Historical Trend (14 Days)
                </h3>
                <div className="h-32 bg-[#f6f9fc] rounded-xl p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedZone.historical_data || []}>
                      <defs>
                        <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={RISK_COLORS[selectedZone.risk_level]} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={RISK_COLORS[selectedZone.risk_level]} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" tick={false} axisLine={false} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ 
                          background: 'white', 
                          border: '1px solid #e5e5e5', 
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="cases" 
                        stroke={RISK_COLORS[selectedZone.risk_level]} 
                        strokeWidth={2}
                        fill="url(#colorCases)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-medium text-[#0a2540] mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#635bff]" />
                  Contributing Factors
                </h3>
                <div className="space-y-2">
                  {selectedZone.contributing_factors?.map((factor, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-[#f6f9fc] rounded-lg">
                      <span className="text-sm text-[#425466]">{factor.factor}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full" 
                            style={{ width: `${factor.strength}%`, backgroundColor: RISK_COLORS[selectedZone.risk_level] }}
                          ></div>
                        </div>
                        <span className="text-xs font-medium text-[#0a2540] w-10">{factor.strength}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-medium text-[#0a2540] mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#635bff]" />
                  AI-Suggested Actions
                </h3>
                <div className="space-y-2">
                  {selectedZone.ai_suggested_actions?.map((action, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-[#635bff]/5 rounded-lg border border-[#635bff]/10">
                      <div className="w-5 h-5 rounded-full bg-[#635bff]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <ChevronRight className="w-3 h-3 text-[#635bff]" />
                      </div>
                      <span className="text-sm text-[#0a2540]">{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-medium text-[#0a2540] dark:text-white mb-3">Environmental Indicators</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedZone.environmental_indicators || {}).map(([key, value]) => (
                    <div key={key} className="p-3 bg-[#f6f9fc] dark:bg-slate-800 rounded-lg">
                      <div className="text-xs text-[#425466] dark:text-slate-400 capitalize">{key.replace(/_/g, " ")}</div>
                      <div className="text-lg font-semibold text-[#0a2540] dark:text-white">{value}%</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={handleExportPDF}
                  className="flex-1 py-3 px-4 bg-[#635bff] text-white rounded-xl font-medium hover:bg-[#5851e6] transition-colors flex items-center justify-center gap-2"
                  data-testid="export-pdf-btn"
                >
                  <Download className="w-4 h-4" />
                  {t('dashboard.exportPDF')}
                </button>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setShowZoneAlert(true)}
                  className="flex-1 py-3 px-4 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
                  data-testid="send-alert-btn"
                >
                  <Send className="w-4 h-4" />
                  Send Zone Alert
                </button>
              </div>

              <button
                onClick={() => {
                  setOverrideForm({ risk_level: selectedZone.risk_level, justification: "" });
                  setOverrideOpen(true);
                }}
                className="w-full py-3 px-4 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl text-[#425466] dark:text-slate-400 font-medium hover:border-[#635bff] hover:text-[#635bff] dark:hover:text-[#635bff] transition-colors flex items-center justify-center gap-2"
                data-testid="override-btn"
              >
                <AlertTriangle className="w-4 h-4" />
                {t('dashboard.emergencyOverride')}
              </button>
            </div>
          ) : (
            <div className="p-6 flex items-center justify-center h-full">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-[#425466]">Select a zone on the map to view intelligence</p>
              </div>
            </div>
          )}
        </div>
      </div>
    ) : (
      <div className="p-6 h-[calc(100vh-128px)] overflow-y-auto">
        <FieldEvidenceViewer />
      </div>
    )}
    </div>

      {/* Dialogs - outside conditional */}
      <Dialog open={advisoryOpen} onOpenChange={setAdvisoryOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Publish Health Advisory</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4 pb-4">
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Title</label>
              <input
                type="text"
                className="stripe-input"
                placeholder="Advisory title"
                value={advisoryForm.title}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, title: e.target.value })}
                data-testid="advisory-title"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Content & Actions</label>
              <Textarea
                placeholder="Enter advisory content and preventive actions (one per line)"
                value={advisoryForm.content}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, content: e.target.value })}
                rows={5}
                data-testid="advisory-content"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Severity</label>
              <select
                className="stripe-input"
                value={advisoryForm.severity}
                onChange={(e) => setAdvisoryForm({ ...advisoryForm, severity: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="elevated">Elevated</option>
                <option value="high">High</option>
              </select>
            </div>
            <button onClick={handlePublishAdvisory} className="stripe-btn w-full py-3" data-testid="submit-advisory">
              Publish Advisory
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={overrideOpen} onOpenChange={setOverrideOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Emergency Risk Override</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4 pb-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800">
                  Manual overrides should only be used in emergency situations. AI risk calculations will resume on the next data update cycle.
                </p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">New Risk Level</label>
              <div className="grid grid-cols-4 gap-2">
                {["low", "moderate", "elevated", "high"].map((level) => (
                  <button
                    key={level}
                    onClick={() => setOverrideForm({ ...overrideForm, risk_level: level })}
                    className={`py-3 px-4 rounded-lg text-sm font-medium capitalize transition-all ${
                      overrideForm.risk_level === level 
                        ? "ring-2 ring-offset-2" 
                        : "opacity-60 hover:opacity-100"
                    }`}
                    style={{ 
                      backgroundColor: `${RISK_COLORS[level]}20`,
                      color: RISK_COLORS[level],
                      ringColor: RISK_COLORS[level]
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-[#0a2540] mb-2 block">Justification (required)</label>
              <Textarea
                placeholder="Provide detailed justification for this override (min 20 characters)"
                value={overrideForm.justification}
                onChange={(e) => setOverrideForm({ ...overrideForm, justification: e.target.value })}
                rows={4}
                data-testid="override-justification"
              />
            </div>
            <button 
              onClick={handleOverride} 
              className="stripe-btn w-full py-3 bg-amber-500 hover:bg-amber-600"
              data-testid="submit-override"
            >
              Confirm Override
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Zone Alert Panel */}
      {showZoneAlert && selectedZone && (
        <ZoneAlertPanel
          zone={selectedZone}
          onClose={() => setShowZoneAlert(false)}
          onAlertSent={(data) => {
            toast.success(`Alert sent to ${data.users_notified} users`);
            fetchDashboard();
          }}
        />
      )}
    </>
  );
};


export default AdminDashboard;
