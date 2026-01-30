import { useState, useEffect } from "react";
import { X, AlertTriangle, Send, Shield, Users, CheckCircle2, Info } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ZoneAlertPanel = ({ zone, onClose, onAlertSent }) => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [sending, setSending] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get(`${API}/admin/alert-templates`);
      setTemplates(response.data.templates);
      if (response.data.templates.length > 0) {
        setSelectedTemplate(response.data.templates[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    }
  };

  const handleSendAlert = async () => {
    if (!selectedTemplate) {
      toast.error("Please select an alert template");
      return;
    }

    setSending(true);
    try {
      const response = await axios.post(`${API}/admin/zone-alert/send`, {
        zone_id: zone.zone_id,
        alert_template_id: selectedTemplate
      });

      toast.success(`${response.data.message}`, { duration: 5000 });
      setShowConfirmation(false);
      onAlertSent?.(response.data);
      
      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (error) {
      const errorMsg = typeof error.response?.data?.detail === 'string' 
        ? error.response.data.detail 
        : error.response?.data?.message || "Failed to send alert";
      toast.error(errorMsg);
      console.error("Alert send error:", error.response?.data);
    } finally {
      setSending(false);
    }
  };

  const getRiskColor = (level) => {
    const colors = {
      low: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700",
      moderate: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700",
      elevated: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700",
      high: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700"
    };
    return colors[level] || colors.moderate;
  };

  const selectedTemplateData = templates.find(t => t.id === selectedTemplate);

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      ></div>
      
      <div className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-white dark:bg-slate-900 shadow-2xl z-50 overflow-y-auto slide-in-right">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 p-6 z-10">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Zone Alert Authorisation
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Admin-controlled public communication
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              data-testid="close-alert-panel"
            >
              <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Zone Information */}
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Target Zone
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">Zone:</span>
                <span className="font-medium text-slate-900 dark:text-white">{zone.zone_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">District:</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {zone.district || zone.zone_name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">State:</span>
                <span className="font-medium text-slate-900 dark:text-white">{zone.state}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">Current Risk:</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(zone.risk_level)}`}>
                  {zone.risk_level.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Information Banner */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Alert Distribution
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  This alert will be sent to <strong>all registered public users and volunteers</strong> in this zone via:
                </p>
                <ul className="text-xs text-blue-700 dark:text-blue-300 mt-1 ml-4 list-disc">
                  <li>In-app dashboard notifications</li>
                  <li><strong>SMS to registered mobile numbers</strong></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Alert Template Selection */}
          <div>
            <label className="text-sm font-semibold text-slate-900 dark:text-white mb-3 block">
              Select Pre-Approved Alert Message
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent"
              data-testid="alert-template-select"
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
          </div>

          {/* Message Preview */}
          {selectedTemplateData && (
            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                Message Preview
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedTemplateData.message}
              </p>
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                  selectedTemplateData.category === 'alert' 
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                    : selectedTemplateData.category === 'advisory'
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                }`}>
                  {selectedTemplateData.category}
                </span>
              </div>
            </div>
          )}

          {/* Governance Notice */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900 dark:text-amber-100 mb-1">
                  Governance Guidelines
                </p>
                <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                  <li>• Messages are informational and preventive only</li>
                  <li>• No medical diagnosis or treatment advice</li>
                  <li>• One-way communication (users cannot reply)</li>
                  <li>• All alerts are logged for audit purposes</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Send Button */}
          <button
            onClick={() => setShowConfirmation(true)}
            disabled={!selectedTemplate || sending}
            className="w-full py-4 px-6 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-3 disabled:cursor-not-allowed"
            data-testid="send-zone-alert-btn"
          >
            <Send className="w-5 h-5" />
            Send Zone Alert
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <>
          <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white text-center mb-2">
                Confirm Alert Dispatch
              </h3>
              
              <p className="text-sm text-slate-600 dark:text-slate-400 text-center mb-6">
                Are you sure you want to send this alert to <strong>all users in {zone.zone_name}</strong>? 
                This action cannot be undone.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmation(false)}
                  disabled={sending}
                  className="flex-1 py-3 px-4 border border-slate-300 dark:border-slate-600 rounded-xl font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  data-testid="cancel-alert"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendAlert}
                  disabled={sending}
                  className="flex-1 py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  data-testid="confirm-send-alert"
                >
                  {sending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Yes, Send Alert
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        .slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }

        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }

        .animate-scale-in {
          animation: scaleIn 0.2s ease-out;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
};

export default ZoneAlertPanel;
