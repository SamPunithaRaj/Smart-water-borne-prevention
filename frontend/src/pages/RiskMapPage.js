import { useState, useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { Header } from "../components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import axios from "axios";
import { MapPin, AlertTriangle, Shield, Activity } from "lucide-react";
import "leaflet/dist/leaflet.css";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RISK_COLORS = {
  low: "#10B981",
  moderate: "#F59E0B",
  warning: "#F97316",
  high: "#EF4444"
};

const RISK_LABELS = {
  low: "Low Risk",
  moderate: "Moderate Risk",
  warning: "Warning",
  high: "High Risk"
};

const MapBounds = () => {
  const map = useMap();
  useEffect(() => {
    map.setView([22.5, 82.5], 5);
    map.setMaxBounds([[6, 65], [38, 100]]);
    map.setMinZoom(4);
  }, [map]);
  return null;
};

const RiskMapPage = () => {
  const [riskZones, setRiskZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);

  useEffect(() => {
    fetchRiskZones();
  }, []);

  const fetchRiskZones = async () => {
    try {
      const response = await axios.get(`${API}/risk-zones`);
      setRiskZones(response.data);
    } catch (error) {
      console.error("Failed to fetch risk zones:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskStats = () => {
    const stats = { low: 0, moderate: 0, warning: 0, high: 0 };
    riskZones.forEach(zone => {
      if (stats[zone.risk_level] !== undefined) {
        stats[zone.risk_level]++;
      }
    });
    return stats;
  };

  const stats = getRiskStats();

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <div className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="map-page-title">
              India Risk Map
            </h1>
            <p className="text-slate-600">
              Real-time community-level water-borne disease risk assessment across India
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { level: "low", icon: Shield, label: "Low Risk" },
              { level: "moderate", icon: Activity, label: "Moderate" },
              { level: "warning", icon: AlertTriangle, label: "Warning" },
              { level: "high", icon: AlertTriangle, label: "High Risk" }
            ].map(({ level, icon: Icon, label }) => (
              <Card key={level} className="border-slate-200" data-testid={`stat-card-${level}`}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${RISK_COLORS[level]}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: RISK_COLORS[level] }} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{stats[level]}</p>
                    <p className="text-xs text-slate-500">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <Card className="border-slate-200 overflow-hidden" data-testid="map-container">
                <div className="h-[600px]">
                  {loading ? (
                    <div className="h-full flex items-center justify-center bg-slate-100">
                      <div className="text-center">
                        <Skeleton className="w-16 h-16 rounded-full mx-auto mb-4" />
                        <Skeleton className="w-32 h-4 mx-auto" />
                      </div>
                    </div>
                  ) : (
                    <MapContainer
                      center={[22.5, 82.5]}
                      zoom={5}
                      className="h-full w-full"
                      scrollWheelZoom={true}
                    >
                      <MapBounds />
                      <TileLayer
                        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                      />
                      {riskZones.map((zone) => (
                        <CircleMarker
                          key={zone.region_id}
                          center={[zone.lat, zone.lng]}
                          radius={15}
                          pathOptions={{
                            fillColor: RISK_COLORS[zone.risk_level],
                            fillOpacity: 0.6,
                            color: RISK_COLORS[zone.risk_level],
                            weight: 2
                          }}
                          eventHandlers={{
                            click: () => setSelectedZone(zone)
                          }}
                        >
                          <Popup>
                            <div className="min-w-[200px]">
                              <h3 className="font-bold text-slate-900 mb-1">{zone.region_name}</h3>
                              <p className="text-sm text-slate-500 mb-2">{zone.state}</p>
                              <div className="flex items-center gap-2 mb-2">
                                <span 
                                  className="px-2 py-1 rounded text-xs font-medium text-white"
                                  style={{ backgroundColor: RISK_COLORS[zone.risk_level] }}
                                >
                                  {RISK_LABELS[zone.risk_level]}
                                </span>
                                <span className="text-sm font-medium text-slate-700">
                                  {zone.confidence}% confidence
                                </span>
                              </div>
                              {zone.factors && zone.factors.length > 0 && (
                                <div className="text-xs text-slate-600">
                                  <p className="font-medium mb-1">Contributing factors:</p>
                                  <ul className="list-disc list-inside">
                                    {zone.factors.map((factor, i) => (
                                      <li key={i}>{factor}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </Popup>
                        </CircleMarker>
                      ))}
                    </MapContainer>
                  )}
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card className="border-slate-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-900">Legend</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(RISK_COLORS).map(([level, color]) => (
                    <div key={level} className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: color }}
                      ></div>
                      <span className="text-sm text-slate-700 capitalize">{level} Risk</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {selectedZone && (
                <Card className="border-slate-200 animate-fade-in" data-testid="selected-zone-card">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg font-semibold text-slate-900">
                          {selectedZone.region_name}
                        </CardTitle>
                        <p className="text-sm text-slate-500">{selectedZone.state}</p>
                      </div>
                      <Badge 
                        className="text-white"
                        style={{ backgroundColor: RISK_COLORS[selectedZone.risk_level] }}
                      >
                        {RISK_LABELS[selectedZone.risk_level]}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-slate-500 mb-1">Confidence Score</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{ 
                              width: `${selectedZone.confidence}%`,
                              backgroundColor: RISK_COLORS[selectedZone.risk_level]
                            }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-slate-700">
                          {selectedZone.confidence}%
                        </span>
                      </div>
                    </div>
                    
                    {selectedZone.factors && selectedZone.factors.length > 0 && (
                      <div>
                        <p className="text-sm text-slate-500 mb-2">Contributing Factors</p>
                        <ul className="space-y-1">
                          {selectedZone.factors.map((factor, i) => (
                            <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0"></span>
                              {factor}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="border-slate-200 bg-teal-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-teal-900 mb-1">
                        Click on any zone
                      </p>
                      <p className="text-xs text-teal-700">
                        Select a risk zone on the map to view detailed information including confidence scores and contributing factors.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskMapPage;
