import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { MapPin, Navigation, Compass, Star, ChevronRight, Info } from "lucide-react";

declare global {
  interface Window {
    L: any;
  }
}

export default function NearbyMap() {
  const { internships, setView, setSelectedInternship } = useApp();
  const mapRef = useRef<any>(null);
  const mapContainerId = "leaflet-nearby-map";
  
  // Center coordinates (Simulated Silicon Valley area for rich local internship density!)
  const defaultLat = 37.422;
  const defaultLng = -122.084;

  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [routeSteps, setRouteSteps] = useState<string[]>([]);
  const [distanceInfo, setDistanceInfo] = useState<string>("");

  // Internship locations simulation mapping (latitude/longitude coordinates around Palo Alto/Mountain View)
  const mapCoordinates: Record<string, { lat: number, lng: number }> = {
    "intern_sf_eng": { lat: 37.422, lng: -122.084 },     // Google Mountain View
    "intern_meta_front": { lat: 37.484, lng: -122.148 }, // Meta Menlo Park
    "intern_amazon_data": { lat: 37.338, lng: -121.886 }, // Amazon San Jose
    "intern_figma_design": { lat: 37.774, lng: -122.419 }, // Figma San Francisco
    "intern_cs_security": { lat: 37.728, lng: -122.156 }   // Oakland area
  };

  // Generate distance helper
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3958.8; // Radius of the Earth in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c;
    return d.toFixed(1);
  };

  useEffect(() => {
    // Check if Leaflet is loaded from CDN
    if (!window.L) {
      console.error("Leaflet CDN script not yet available.");
      return;
    }

    // Initialize map if not already done
    if (!mapRef.current) {
      try {
        const L = window.L;
        const mapInstance = L.map(mapContainerId).setView([defaultLat, defaultLng], 11);
        
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapInstance);

        // Add user profile current location marker with high-contrast color
        const userIcon = L.divIcon({
          className: 'custom-div-icon',
          html: `<div class="w-5 h-5 bg-indigo-600 border-2 border-white rounded-full shadow-lg animate-pulse"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        L.marker([defaultLat, defaultLng], { icon: userIcon }).addTo(mapInstance)
          .bindPopup("<b class='text-indigo-600'>My Simulated Location</b><br>Palo Alto, CA")
          .openPopup();

        mapRef.current = mapInstance;
        setMapLoaded(true);
      } catch (err) {
        console.error("Error creating Leaflet instance:", err);
      }
    }

    return () => {
      // Keep map persisted or destroy on unmount to prevent leaks
    };
  }, []);

  // Update Markers when map is loaded or internships list changes
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !window.L) return;
    const L = window.L;
    const map = mapRef.current;

    // Clear existing non-tile layers or let's add custom markers
    internships.filter(i => i.approved).forEach((intern) => {
      const coord = mapCoordinates[intern.id] || { lat: defaultLat + (Math.random() - 0.5) * 0.1, lng: defaultLng + (Math.random() - 0.5) * 0.1 };
      
      const markerHtml = `
        <div class="flex items-center justify-center w-8 h-8 bg-indigo-100 border border-indigo-600 rounded-full shadow-md text-indigo-700 hover:scale-110 transition-transform">
          <img src="${intern.companyLogo}" class="w-5 h-5 object-contain" referrerPolicy="no-referrer" />
        </div>
      `;
      const customIcon = L.divIcon({
        className: 'company-marker',
        html: markerHtml,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([coord.lat, coord.lng], { icon: customIcon }).addTo(map);
      marker.bindPopup(`
        <div class="p-1 max-w-[180px]">
          <h4 class="font-bold text-xs text-slate-800">${intern.title}</h4>
          <p class="text-[10px] text-slate-500 font-semibold mb-1">${intern.companyName}</p>
          <p class="text-[10px] text-indigo-700 font-bold mb-1">${intern.stipend}</p>
          <button id="btn-${intern.id}" class="w-full py-1 text-center bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold text-[9px] cursor-pointer">
            Details Page
          </button>
        </div>
      `);

      // Event listener for details inside popup
      marker.on("popupopen", () => {
        const btn = document.getElementById(`btn-${intern.id}`);
        if (btn) {
          btn.onclick = () => {
            setSelectedInternship(intern);
            setView("internship-details");
          };
        }
      });
    });
  }, [mapLoaded, internships]);

  const handleSelectListing = (intern: any) => {
    setSelectedListing(intern);
    const coord = mapCoordinates[intern.id] || { lat: defaultLat, lng: defaultLng };
    
    if (mapRef.current && window.L) {
      const map = mapRef.current;
      map.setView([coord.lat, coord.lng], 13);
      
      // Calculate distance
      const dist = calculateDistance(defaultLat, defaultLng, coord.lat, coord.lng);
      setDistanceInfo(`${dist} miles away`);

      // Generate Route instructions simulation
      setRouteSteps([
        "Start heading South-East on University Ave toward High St.",
        "Use the middle lane to turn left onto Middlefield Rd.",
        `Continue straight for 2.4 miles, passing regional landmarks.`,
        `Arrive at ${intern.companyName} Local Tech Campus on your right.`
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-100 p-4 rounded-xl shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <Compass className="w-5 h-5 text-indigo-600 animate-spin-slow" />
            Nearby Internship Radar
          </h2>
          <p className="text-xs text-slate-500">Detecting local opportunities in Palo Alto, CA. Zoom and click markers to navigate.</p>
        </div>
        <button 
          onClick={() => {
            if (mapRef.current) mapRef.current.setView([defaultLat, defaultLng], 12);
          }}
          className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Navigation className="w-4 h-4 text-indigo-600" />
          Recenter
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Container */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-2 shadow-sm">
          <div 
            id={mapContainerId} 
            className="h-[450px] w-full rounded-xl z-10"
            style={{ minHeight: "450px" }}
          ></div>
        </div>

        {/* Sidebar panels */}
        <div className="space-y-5">
          
          {/* List of nearby opportunities */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Local Listings</h3>
            
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {internships.filter(i => i.approved).map((intern) => {
                const coord = mapCoordinates[intern.id] || { lat: defaultLat, lng: defaultLng };
                const dist = calculateDistance(defaultLat, defaultLng, coord.lat, coord.lng);
                return (
                  <div 
                    key={intern.id}
                    onClick={() => handleSelectListing(intern)}
                    className={`p-3 border rounded-xl transition-all cursor-pointer flex justify-between items-center ${
                      selectedListing?.id === intern.id 
                        ? "border-indigo-600 bg-indigo-50/20" 
                        : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={intern.companyLogo} 
                        alt={intern.companyName}
                        className="w-8 h-8 rounded-lg object-contain bg-slate-100 border p-1"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{intern.title}</h4>
                        <span className="text-[10px] text-slate-500 block">{intern.companyName}</span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                      {dist} mi
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Route steps */}
          {selectedListing && (
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-md space-y-3 animate-fade-in">
              <div className="flex justify-between items-start border-b border-white/10 pb-2">
                <div>
                  <h4 className="text-xs font-bold text-indigo-200">Commute Routes</h4>
                  <p className="text-sm font-bold mt-0.5">{selectedListing.title}</p>
                </div>
                <span className="text-xs font-semibold bg-white/15 px-2 py-0.5 rounded-full">
                  {distanceInfo}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-100">
                {routeSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-indigo-400 font-bold">{idx + 1}.</span>
                    <p className="leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setSelectedInternship(selectedListing);
                  setView("internship-details");
                }}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs mt-2 transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <Info className="w-4 h-4" />
                Go to Details Page
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
