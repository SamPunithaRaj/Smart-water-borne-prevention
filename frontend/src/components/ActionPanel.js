import { useState, useRef } from "react";
import { Camera, Upload, X, AlertCircle, CheckCircle2, Image as ImageIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ActionPanel = ({ zoneName, className = "" }) => {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(true);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 5) {
      toast.error("Maximum 5 photos allowed");
      return;
    }

    files.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Each photo must be under 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotos((prev) => [...prev, {
          id: Date.now() + Math.random(),
          data: event.target.result,
          name: file.name
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = async () => {
    if (!message.trim() || message.trim().length < 10) {
      toast.error("Please provide a message (minimum 10 characters)");
      return;
    }

    if (photos.length === 0) {
      toast.error("Please upload at least one photo");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/field-evidence/submit`, {
        message: message.trim(),
        photos: photos.map(p => p.data)
      });

      toast.success("✓ Field evidence submitted successfully");
      setMessage("");
      setPhotos([]);
      setShowGuidelines(true);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit evidence");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm ${className}`} data-testid="action-panel">
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          Your Action Panel
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Submit visual evidence of area conditions to assist authorities
        </p>
      </div>

      {showGuidelines && (
        <div className="mx-6 mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">Important Guidelines</h4>
              <p className="text-sm text-amber-800 dark:text-amber-200 mb-2">
                Upload area condition photos only. <strong>Do not upload photos of people, faces, or patients.</strong>
              </p>
              <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                <li>✓ Water sources, drainage, flooding</li>
                <li>✓ Sanitation conditions, waste disposal</li>
                <li>✓ Environmental hazards, stagnant water</li>
                <li>✗ No photos of individuals or faces</li>
              </ul>
            </div>
            <button
              onClick={() => setShowGuidelines(false)}
              className="p-1 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded transition-colors"
            >
              <X className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </button>
          </div>
        </div>
      )}

      <div className="p-6 space-y-4">
        {/* Photo Upload Section */}
        <div>
          <label className="text-sm font-medium text-slate-900 dark:text-white mb-3 block">
            Upload Photos ({photos.length}/5)
          </label>
          
          <div className="grid grid-cols-2 gap-3 mb-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-teal-500 dark:hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
              disabled={photos.length >= 5}
              data-testid="upload-from-device"
            >
              <Upload className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload from Device</span>
            </button>

            <button
              onClick={() => cameraInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-teal-500 dark:hover:border-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
              disabled={photos.length >= 5}
              data-testid="capture-from-camera"
            >
              <Camera className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Capture Photo</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Photo Preview Grid */}
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mt-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative group">
                  <img
                    src={photo.data}
                    alt="Evidence"
                    className="w-full h-24 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                  <button
                    onClick={() => removePhoto(photo.id)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`remove-photo-${photo.id}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Input */}
        <div>
          <label className="text-sm font-medium text-slate-900 dark:text-white mb-2 block">
            Describe the Issue
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what you observed in the area (e.g., stagnant water near main road, overflowing drainage...)"
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent resize-none"
            rows={4}
            minLength={10}
            data-testid="evidence-message"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Minimum 10 characters • Be specific about location and conditions
          </p>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={submitting || photos.length === 0 || message.trim().length < 10}
          className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:cursor-not-allowed"
          data-testid="submit-evidence"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Submitting...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Submit to Admin
            </>
          )}
        </button>

        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
          Your submission will be tagged to <strong>{zoneName}</strong>. Personal details remain private.
        </p>
      </div>
    </div>
  );
};

export default ActionPanel;
