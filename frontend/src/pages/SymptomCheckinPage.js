import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "../components/layout/Header";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "sonner";
import axios from "axios";
import { ClipboardCheck, MapPin, ThermometerSun, Droplets, Activity, CheckCircle2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SymptomCheckinPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [regions, setRegions] = useState([]);
  const [formData, setFormData] = useState({
    region_id: "",
    diarrhea: false,
    fever: false,
    vomiting: false
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchRegions();
  }, []);

  const fetchRegions = async () => {
    try {
      const response = await axios.get(`${API}/regions`);
      setRegions(response.data);
    } catch (error) {
      console.error("Failed to fetch regions:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.region_id) {
      toast.error("Please select your region");
      return;
    }
    
    setLoading(true);
    
    try {
      await axios.post(`${API}/checkin`, formData);
      setSubmitted(true);
      toast.success("Check-in submitted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit check-in");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="pt-24 pb-16 px-4">
          <div className="max-w-lg mx-auto">
            <Card className="border-slate-200 shadow-lg text-center" data-testid="checkin-success-card">
              <CardContent className="pt-12 pb-8">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Thank You!
                </h2>
                <p className="text-slate-600 mb-6">
                  Your weekly health check-in has been recorded. This helps us monitor community health and provide early warnings.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button 
                    onClick={() => navigate("/map")}
                    className="bg-teal-600 hover:bg-teal-700"
                    data-testid="view-map-btn"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    View Risk Map
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                    data-testid="go-dashboard-btn"
                  >
                    Go to Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-lg mx-auto">
          <Card className="border-slate-200 shadow-lg" data-testid="checkin-form-card">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-xl bg-teal-600 flex items-center justify-center mx-auto mb-4">
                <ClipboardCheck className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Weekly Health Check-in
              </CardTitle>
              <CardDescription className="text-slate-500">
                Help monitor community health by answering a few simple questions
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-slate-700 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600" />
                    Your Region
                  </Label>
                  <Select
                    value={formData.region_id}
                    onValueChange={(value) => setFormData({ ...formData, region_id: value })}
                  >
                    <SelectTrigger className="border-slate-200" data-testid="region-select">
                      <SelectValue placeholder="Select your region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region.id} value={region.id}>
                          {region.name}, {region.state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4 pt-4">
                  <p className="text-sm text-slate-500 font-medium">
                    Have you experienced any of the following in the past week?
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Droplets className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <Label htmlFor="diarrhea" className="text-slate-900 font-medium cursor-pointer">
                            Diarrhea
                          </Label>
                          <p className="text-xs text-slate-500">Loose or watery stools</p>
                        </div>
                      </div>
                      <Switch
                        id="diarrhea"
                        checked={formData.diarrhea}
                        onCheckedChange={(checked) => setFormData({ ...formData, diarrhea: checked })}
                        data-testid="diarrhea-switch"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                          <ThermometerSun className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <Label htmlFor="fever" className="text-slate-900 font-medium cursor-pointer">
                            Fever
                          </Label>
                          <p className="text-xs text-slate-500">Elevated body temperature</p>
                        </div>
                      </div>
                      <Switch
                        id="fever"
                        checked={formData.fever}
                        onCheckedChange={(checked) => setFormData({ ...formData, fever: checked })}
                        data-testid="fever-switch"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                          <Activity className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <Label htmlFor="vomiting" className="text-slate-900 font-medium cursor-pointer">
                            Vomiting
                          </Label>
                          <p className="text-xs text-slate-500">Nausea or throwing up</p>
                        </div>
                      </div>
                      <Switch
                        id="vomiting"
                        checked={formData.vomiting}
                        onCheckedChange={(checked) => setFormData({ ...formData, vomiting: checked })}
                        data-testid="vomiting-switch"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-teal-50 rounded-xl p-4 border border-teal-100">
                  <p className="text-sm text-teal-800">
                    <strong>Privacy Note:</strong> Your responses are anonymized and aggregated. No personal health information is stored or shared.
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-teal-600 hover:bg-teal-700"
                  disabled={loading}
                  data-testid="submit-checkin-btn"
                >
                  {loading ? "Submitting..." : "Submit Check-in"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SymptomCheckinPage;
