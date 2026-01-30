import { useState, useEffect } from "react";
import { Bell, X, AlertTriangle, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const NotificationBell = ({ className = "" }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const response = await axios.get(`${API}/notifications/my`);
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unread_count);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.post(`${API}/notifications/${notificationId}/read`);
      fetchNotifications();
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setShowPanel(!showPanel)}
        className={`relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${className}`}
        data-testid="notification-bell"
      >
        <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showPanel && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowPanel(false)}
          ></div>
          <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 max-h-[500px] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {t('notifications.title')}
                </h3>
                {unreadCount > 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {unreadCount} unread
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowPanel(false)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {t('notifications.noNotifications')}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  {notifications.map((notification) => {
                    const isUnread = !notification.read_by.includes(user.id);
                    const isZoneAlert = notification.type === 'zone_alert';
                    const isHighRisk = notification.risk_level === 'high';
                    
                    return (
                      <div
                        key={notification.id}
                        className={`p-4 transition-colors ${
                          isUnread 
                            ? 'bg-teal-50 dark:bg-teal-900/20 hover:bg-teal-100 dark:hover:bg-teal-900/30' 
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                        data-testid={`notification-${notification.id}`}
                      >
                        {isZoneAlert ? (
                          /* Zone Alert Notification */
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center flex-shrink-0">
                              <Bell className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div>
                                  <span className="inline-block px-2 py-0.5 text-xs font-medium bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded mb-1">
                                    OFFICIAL ZONE ALERT
                                  </span>
                                  <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                                    {notification.alert_title}
                                  </h4>
                                </div>
                                {isUnread && (
                                  <button
                                    onClick={() => markAsRead(notification.id)}
                                    className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded transition-colors"
                                    title="Mark as read"
                                  >
                                    <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                  </button>
                                )}
                              </div>
                              
                              <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                                <strong>{notification.zone_name}, {notification.state}</strong>
                              </p>
                              
                              <div className="p-2 bg-white dark:bg-slate-800 rounded text-xs text-slate-700 dark:text-slate-300 mb-2">
                                <p>{notification.alert_message}</p>
                              </div>
                              
                              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span>Zone Risk: <strong className={`${
                                  notification.risk_level === 'high' ? 'text-red-600 dark:text-red-400' :
                                  notification.risk_level === 'elevated' ? 'text-orange-600 dark:text-orange-400' :
                                  notification.risk_level === 'moderate' ? 'text-yellow-600 dark:text-yellow-400' :
                                  'text-green-600 dark:text-green-400'
                                }`}>{notification.risk_level.toUpperCase()}</strong></span>
                                <span>•</span>
                                <span>{new Date(notification.created_at).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* Risk Alert Notification */
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                              isHighRisk 
                                ? 'bg-red-100 dark:bg-red-900/30' 
                                : 'bg-amber-100 dark:bg-amber-900/30'
                            }`}>
                              <AlertTriangle className={`w-5 h-5 ${
                                isHighRisk 
                                  ? 'text-red-600 dark:text-red-400' 
                                  : 'text-amber-600 dark:text-amber-400'
                              }`} />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div>
                                  <span className="inline-block px-2 py-0.5 text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded mb-1">
                                    {t('notifications.demoLabel')}
                                  </span>
                                  <h4 className="font-semibold text-slate-900 dark:text-white text-sm">
                                    {t('notifications.highRiskAlert')} - {notification.zone_name}
                                  </h4>
                                </div>
                                {isUnread && (
                                  <button
                                    onClick={() => markAsRead(notification.id)}
                                    className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded transition-colors"
                                    title="Mark as read"
                                  >
                                    <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                  </button>
                                )}
                              </div>
                              
                              <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                                <strong>{notification.district}, {notification.state}</strong>
                              </p>
                              
                              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                                <div className="flex items-center gap-4">
                                  <span className={`font-medium ${
                                    isHighRisk 
                                      ? 'text-red-600 dark:text-red-400' 
                                      : 'text-amber-600 dark:text-amber-400'
                                  }`}>
                                    Risk: {notification.risk_level.toUpperCase()}
                                  </span>
                                  <span>Confidence: {notification.confidence}%</span>
                                </div>
                              </div>
                              
                              <div className="mt-2 p-2 bg-white dark:bg-slate-800 rounded text-xs text-slate-700 dark:text-slate-300">
                                <p className="font-medium mb-1">{t('notifications.preventiveGuidance')}:</p>
                                <p className="whitespace-pre-line">{notification.preventive_guidance}</p>
                              </div>
                              
                              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                                {new Date(notification.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
