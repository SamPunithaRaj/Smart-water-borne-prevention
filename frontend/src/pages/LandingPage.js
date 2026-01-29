import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Shield, Activity, MapPin, Users, ChevronRight, Zap } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#635bff] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-[#0a2540]">PHEWS</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => navigate("/awareness")} className="nav-link" data-testid="nav-awareness">
              Awareness
            </button>
            <button onClick={() => navigate("/chatbot")} className="nav-link" data-testid="nav-chatbot">
              Health Assistant
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/login")} 
              className="text-[#425466] font-medium hover:text-[#0a2540] transition-colors"
              data-testid="nav-login"
            >
              Sign in
            </button>
            <button 
              onClick={() => navigate("/register")} 
              className="stripe-btn"
              data-testid="nav-register"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#635bff]/8 rounded-full mb-8">
              <Zap className="w-4 h-4 text-[#635bff]" />
              <span className="text-sm font-medium text-[#635bff]">AI-Powered Health Intelligence</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-[#0a2540] leading-[1.1] tracking-tight mb-6">
              Early warning for
              <br />
              <span className="text-[#635bff]">water-borne diseases</span>
            </h1>
            <p className="text-xl text-[#425466] leading-relaxed mb-10 max-w-2xl">
              Predict community-level disease outbreaks before they happen. Our AI analyzes symptoms, environmental data, and field reports to protect communities across India.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => navigate("/register")} 
                className="stripe-btn text-base px-8 py-4 flex items-center justify-center gap-2"
                data-testid="hero-get-started"
              >
                Start protecting your community
                <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => navigate("/login")} 
                className="px-8 py-4 text-base font-medium text-[#0a2540] bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                data-testid="hero-demo"
              >
                View Demo Dashboard
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-b from-white to-[#f6f9fc]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: Activity,
                title: "AI Risk Analysis",
                description: "Random Forest models analyze symptom patterns, environmental indicators, and field data to generate confidence-scored risk assessments.",
                color: "#635bff"
              },
              {
                icon: MapPin,
                title: "Zone Intelligence",
                description: "Real-time monitoring of 25+ zones across India with historical trends, contributing factors, and AI-suggested preventive actions.",
                color: "#00d4aa"
              },
              {
                icon: Users,
                title: "Community Network",
                description: "Connect public users, field volunteers, and health authorities in a unified early warning ecosystem.",
                color: "#ff8c42"
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="stripe-card p-8"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{ backgroundColor: `${feature.color}12` }}
                >
                  <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                </div>
                <h3 className="text-xl font-semibold text-[#0a2540] mb-3">{feature.title}</h3>
                <p className="text-[#425466] leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-6 bg-[#0a2540]">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-semibold text-white mb-6">
                Intelligence that saves lives
              </h2>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed">
                Traditional disease surveillance detects outbreaks 2-3 weeks after they begin. PHEWS provides early warnings before cases surge, enabling preventive action that protects communities.
              </p>
              <div className="space-y-4">
                {[
                  "Explainable AI with confidence scores",
                  "Historical trend analysis per zone",
                  "AI-suggested preventive actions",
                  "Real-time volunteer field reports"
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-[#635bff] flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-gray-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "25+", label: "Monitored Zones" },
                { value: "< 24h", label: "Early Warning" },
                { value: "95%", label: "AI Confidence" },
                { value: "24/7", label: "Active Monitoring" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 backdrop-blur rounded-xl p-6 border border-white/10"
                >
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-400">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-semibold text-[#0a2540] mb-6">
            Join the early warning network
          </h2>
          <p className="text-xl text-[#425466] mb-10">
            Whether you're a community member, field volunteer, or health official—contribute to protecting India from water-borne disease outbreaks.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate("/register")} 
              className="stripe-btn text-base px-8 py-4"
              data-testid="cta-public"
            >
              Register as Community Member
            </button>
            <button 
              onClick={() => navigate("/register/volunteer")} 
              className="px-8 py-4 text-base font-medium text-[#635bff] bg-[#635bff]/8 rounded-lg hover:bg-[#635bff]/12 transition-colors"
              data-testid="cta-volunteer"
            >
              Register as Field Volunteer
            </button>
          </div>
        </div>
      </section>

      <footer className="py-12 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#635bff] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-[#0a2540]">PHEWS</span>
            <span className="text-[#425466]">•</span>
            <span className="text-sm text-[#425466]">Public Health Early Warning System</span>
          </div>
          <p className="text-sm text-[#425466]">
            Prototype demonstration. Data shown is for demonstration purposes only.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
