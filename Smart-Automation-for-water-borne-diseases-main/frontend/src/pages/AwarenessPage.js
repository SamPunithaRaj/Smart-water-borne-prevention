import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Shield, Droplet, AlertTriangle, ShieldCheck, Activity, Phone, ArrowLeft, ChevronDown } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AwarenessPage = () => {
  const navigate = useNavigate();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState("understanding");

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await axios.get(`${API}/awareness`);
        setContent(response.data);
      } catch (error) {
        console.error("Failed to fetch content:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const icons = {
    droplet: Droplet,
    alert: AlertTriangle,
    shield: ShieldCheck,
    activity: Activity
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f9fc]">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-[#635bff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#425466]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#425466]" />
            </button>
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-semibold text-[#0a2540]">PHEWS</span>
            </Link>
          </div>
          <button 
            onClick={() => navigate("/chatbot")}
            className="stripe-btn text-sm py-2"
            data-testid="chatbot-btn"
          >
            Health Assistant
          </button>
        </div>
      </nav>

      <div className="pt-28 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-semibold text-[#0a2540] mb-4" data-testid="awareness-title">
              Health Awareness
            </h1>
            <p className="text-xl text-[#425466]">
              Essential information about water-borne diseases and how to protect yourself and your community.
            </p>
          </div>

          <div className="space-y-4" data-testid="awareness-sections">
            {content?.sections?.map((section, index) => {
              const Icon = icons[section.icon] || AlertTriangle;
              const isExpanded = expandedSection === section.id;
              
              return (
                <div 
                  key={section.id}
                  className="stripe-card overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedSection(isExpanded ? null : section.id)}
                    className="w-full p-6 flex items-center justify-between text-left"
                    data-testid={`section-${section.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#635bff]/10 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-[#635bff]" />
                      </div>
                      <h2 className="text-lg font-semibold text-[#0a2540]">{section.title}</h2>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-[#425466] transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isExpanded && (
                    <div className="px-6 pb-6 fade-in">
                      {section.content && (
                        <p className="text-[#425466] leading-relaxed mb-4 pl-16">
                          {section.content}
                        </p>
                      )}
                      {section.items && (
                        <ul className="space-y-3 pl-16">
                          {section.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="w-2 h-2 rounded-full bg-[#635bff] mt-2 flex-shrink-0"></div>
                              <span className="text-[#425466]">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {content?.emergency_contacts && (
            <div className="mt-8 stripe-card p-6 bg-gradient-to-r from-red-50 to-white border-l-4 border-red-500" data-testid="emergency-contacts">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#0a2540] mb-4">Emergency Contacts</h3>
                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div className="p-4 bg-white rounded-xl border border-red-100">
                      <div className="text-sm text-[#425466] mb-1">National Health Helpline</div>
                      <div className="text-2xl font-bold text-red-600">{content.emergency_contacts.national_health_helpline}</div>
                    </div>
                    <div className="p-4 bg-white rounded-xl border border-red-100">
                      <div className="text-sm text-[#425466] mb-1">Emergency Services</div>
                      <div className="text-2xl font-bold text-red-600">{content.emergency_contacts.emergency}</div>
                    </div>
                  </div>
                  <p className="text-sm text-[#425466]">{content.emergency_contacts.note}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 p-6 bg-[#f6f9fc] rounded-2xl border border-gray-200">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-[#635bff] flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-[#0a2540] mb-2">Important Disclaimer</h3>
                <p className="text-sm text-[#425466]">
                  This information is provided for educational and awareness purposes only. It does not constitute medical advice, diagnosis, or treatment. If you are experiencing symptoms, please consult a qualified healthcare professional immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AwarenessPage;
