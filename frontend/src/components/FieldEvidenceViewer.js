import { useState, useEffect } from "react";
import { X, Image as ImageIcon, MapPin, User, Calendar, MessageSquare, Eye } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const FieldEvidenceViewer = ({ className = "" }) => {
  const [zones, setZones] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    fetchZonesWithEvidence();
  }, []);

  const fetchZonesWithEvidence = async () => {
    try {
      const response = await axios.get(`${API}/admin/field-evidence/zones`);
      setZones(response.data.zones);
    } catch (error) {
      console.error("Failed to fetch zones:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchZoneEvidence = async (zoneId) => {
    try {
      const response = await axios.get(`${API}/admin/field-evidence/zone/${zoneId}`);
      setEvidence(response.data.submissions);
      setSelectedZone(zoneId);
    } catch (error) {
      toast.error("Failed to load field evidence");
    }
  };

  const getRoleBadgeColor = (role) => {
    return role === "volunteer"
      ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
      : "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading field evidence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          Field Evidence
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Visual reports submitted by public users and volunteers from the field
        </p>
      </div>

      {zones.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
          <ImageIcon className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            No Field Evidence Yet
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Evidence submissions from public users and volunteers will appear here
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Zone List */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
                Zones with Submissions ({zones.length})
              </h3>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {zones.map((zone) => (
                  <button
                    key={zone._id}
                    onClick={() => fetchZoneEvidence(zone._id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedZone === zone._id
                        ? "bg-teal-50 dark:bg-teal-900/30 border border-teal-200 dark:border-teal-800"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent"
                    }`}
                    data-testid={`zone-${zone._id}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-900 dark:text-white truncate">
                          {zone.zone_name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {zone.district}, {zone.state}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                          {zone.submission_count} reports
                        </span>
                        {zone.unviewed_count > 0 && (
                          <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                            {zone.unviewed_count} new
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Evidence Display */}
          <div className="lg:col-span-2">
            {!selectedZone ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
                <Eye className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  Select a zone to view field evidence
                </p>
              </div>
            ) : evidence.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
                <ImageIcon className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  No evidence found for this zone
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {evidence.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
                    data-testid={`evidence-${item.id}`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(item.user_role)}`}>
                          {item.user_role === "volunteer" ? "Volunteer" : "Public User"}
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {item.user_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.created_at).toLocaleString()}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div className="flex items-start gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-slate-600 dark:text-slate-400 flex-shrink-0 mt-0.5" />
                        <p className="text-sm font-medium text-slate-900 dark:text-white">Report Description:</p>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 pl-6">
                        {item.message}
                      </p>
                    </div>

                    {/* Photos Grid */}
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white mb-3">
                        Photo Evidence ({item.photos.length})
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        {item.photos.map((photo, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedPhoto(photo)}
                            className="group relative aspect-square rounded-lg overflow-hidden border-2 border-slate-200 dark:border-slate-700 hover:border-teal-500 dark:hover:border-teal-400 transition-colors"
                            data-testid={`photo-${idx}`}
                          >
                            <img
                              src={photo}
                              alt={`Evidence ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Photo Preview Modal */}
      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Photo Evidence</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {selectedPhoto && (
              <img
                src={selectedPhoto}
                alt="Evidence preview"
                className="w-full h-auto rounded-lg"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FieldEvidenceViewer;
