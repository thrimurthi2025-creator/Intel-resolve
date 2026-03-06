import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Navigation, Loader2 } from "lucide-react";
import axios from "axios";

import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import OSM from "ol/source/OSM";
import { fromLonLat, toLonLat } from "ol/proj";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { Vector as VectorLayer } from "ol/layer";
import { Vector as VectorSource } from "ol/source";
import { Style, Icon } from "ol/style";
import Overlay from "ol/Overlay";
import { Modify } from "ol/interaction";
import "ol/ol.css";

const renderHighlightedText = (text, highlight) => {
  if (!highlight || highlight.length < 2) return text;
  const parts = text.split(new RegExp(`(${highlight})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === highlight.toLowerCase() ? (
      <strong key={i} className="text-secondary">
        {part}
      </strong>
    ) : (
      part
    ),
  );
};

export default function LocationPicker({ onLocationSelect, initialLocation }) {
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchCache, setSearchCache] = useState({});

  // Default center (start with India or generic)
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);

  // OpenLayers References
  const mapElement = useRef(null);
  const mapRef = useRef(null);
  const markerSourceRef = useRef(new VectorSource());
  const popupElement = useRef(null);
  const popupOverlayRef = useRef(null);

  useEffect(() => {
    if (!mapElement.current) return;

    // Create marker layer
    const markerLayer = new VectorLayer({
      source: markerSourceRef.current,
      style: new Style({
        image: new Icon({
          anchor: [0.5, 1],
          src: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
        }),
      }),
      zIndex: 100,
    });

    const initialOLCenter = fromLonLat([mapCenter[1], mapCenter[0]]);

    const map = new Map({
      target: mapElement.current,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        markerLayer,
      ],
      view: new View({
        center: initialOLCenter,
        zoom: 13,
      }),
    });

    // Handle Clicks
    map.on("click", async (e) => {
      const coords = e.coordinate;
      const lonLat = toLonLat(coords);
      const lat = lonLat[1];
      const lng = lonLat[0];

      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
          { headers: { "Accept-Language": "en-US,en;q=0.9" } },
        );
        const clickedAddress = response.data.display_name;
        handleMapClickSelection({ lat, lng, address: clickedAddress });
      } catch (error) {
        console.error("Error fetching reverse address:", error);
        handleMapClickSelection({ lat, lng, address: "Unknown Location" });
      }
    });

    // Handle Draggable Marker
    const modify = new Modify({ source: markerSourceRef.current });
    modify.on("modifyend", async (e) => {
      const features = e.features.getArray();
      if (features.length > 0) {
        const coords = features[0].getGeometry().getCoordinates();
        const lonLat = toLonLat(coords);
        handleMarkerDragEnd(lonLat[1], lonLat[0]);
      }
    });
    map.addInteraction(modify);

    // Popup Initial Setup
    if (popupElement.current) {
      popupOverlayRef.current = new Overlay({
        element: popupElement.current,
        positioning: "bottom-center",
        stopEvent: false,
        offset: [0, -45],
      });
      map.addOverlay(popupOverlayRef.current);
    }

    mapRef.current = map;

    return () => {
      map.setTarget(null);
    };
  }, []); // Run once to mount DOM

  // Handle map center updates and positioning updates
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Animate map view center when updated
    if (mapCenter && mapCenter[0] && mapCenter[1]) {
      map.getView().animate({
        center: fromLonLat([mapCenter[1], mapCenter[0]]),
        duration: 800,
        zoom: 14,
      });
    }

    // Update markers and popup overlays safely
    if (position && position[0] && position[1]) {
      markerSourceRef.current.clear();
      const pt = fromLonLat([position[1], position[0]]);
      const newMarker = new Feature({
        geometry: new Point(pt),
      });
      markerSourceRef.current.addFeature(newMarker);
      if (popupOverlayRef.current) {
        popupOverlayRef.current.setPosition(pt);
      }
    } else {
      markerSourceRef.current.clear();
      if (popupOverlayRef.current) {
        popupOverlayRef.current.setPosition(undefined);
      }
    }
  }, [mapCenter, position]);

  // Sync with initial location if provided
  useEffect(() => {
    if (
      initialLocation &&
      initialLocation.latitude &&
      initialLocation.longitude
    ) {
      const { latitude, longitude, address: initAddress } = initialLocation;

      const hasChanged =
        !position ||
        Math.abs(position[0] - latitude) > 0.00001 ||
        Math.abs(position[1] - longitude) > 0.00001;

      if (hasChanged) {
        setPosition([latitude, longitude]);
        setMapCenter([latitude, longitude]);
        if (initAddress) {
          setAddress(initAddress);
          setSearchQuery(initAddress);
        }
      }
    }
  }, [initialLocation]);

  const handleSearch = async (query = searchQuery, isManual = false) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowSuggestions(false);
      setHighlightedIndex(-1);
      return;
    }

    const cacheKey = query.toLowerCase();
    if (searchCache[cacheKey]) {
      setSearchResults(searchCache[cacheKey]);
      if (isManual || query === searchQuery) {
        setShowSuggestions(true);
      }
      return;
    }

    setIsSearching(true);
    try {
      let enhancedQuery = query;

      const replacements = {
        mvd: "Motor Vehicles Department",
        kseb: "KSEB Office",
        klseb: "KSEB Office",
        police: "Police Station",
        hospital: "General Hospital",
        village: "Village Office",
        panchayat: "Panchayat Office",
        akshaya: "Akshaya Centre",
        collectorate: "District Collectorate",
        krishi: "Krishi Bhavan",
        pwd: "Public Works Department",
        rto: "Regional Transport Office",
        fire: "Fire and Rescue",
      };

      Object.keys(replacements).forEach((key) => {
        const regex = new RegExp(`\\b${key}\\b`, "gi");
        enhancedQuery = enhancedQuery.replace(regex, replacements[key]);
      });

      if (!enhancedQuery.toLowerCase().includes("kerala")) {
        enhancedQuery += ", Kerala, India";
      }

      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search`,
        {
          params: {
            q: enhancedQuery,
            format: "json",
            addressdetails: 1,
            limit: 15,
            countrycodes: "in",
          },
          headers: { "Accept-Language": "en" },
        },
      );

      let results = response.data;

      const filterTypes = ["city", "town", "village", "suburb", "hamlet"];
      const sortPriority = {
        city: 1,
        town: 2,
        village: 3,
        suburb: 4,
        hamlet: 5,
      };

      results.sort((a, b) => {
        const typeA = a.type || a.class;
        const typeB = b.type || b.class;

        const isFilterA = filterTypes.includes(typeA);
        const isFilterB = filterTypes.includes(typeB);

        if (isFilterA && !isFilterB) return -1;
        if (!isFilterA && isFilterB) return 1;

        const pA = sortPriority[typeA] || 99;
        const pB = sortPriority[typeB] || 99;
        return pA - pB;
      });

      const finalResults = results.slice(0, 5);

      setSearchCache((prev) => {
        const newCache = { ...prev, [cacheKey]: finalResults };
        if (Object.keys(newCache).length > 50) {
          delete newCache[Object.keys(newCache)[0]];
        }
        return newCache;
      });

      setSearchResults(finalResults);
      setHighlightedIndex(-1);
      if (isManual || query === searchQuery) {
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const [preventNextSearch, setPreventNextSearch] = useState(false);

  useEffect(() => {
    if (preventNextSearch || searchQuery.length < 2) {
      setPreventNextSearch(false);
      if (searchQuery.length < 2) {
        setSearchResults([]);
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      handleSearch(searchQuery);
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, preventNextSearch]);

  const quickSearch = (term) => {
    setSearchQuery(term);
    setPreventNextSearch(false);
    handleSearch(term, true);
  };

  const updateLocationDetails = async (
    lat,
    lng,
    addr = null,
    extraData = {},
  ) => {
    let finalAddress = addr;
    let district = extraData.district || null;

    if (!addr && lat && lng) {
      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        );
        finalAddress = response.data.display_name;
        const addrDetails = response.data.address;
        let rawDistrict =
          addrDetails.state_district ||
          addrDetails.county ||
          addrDetails.district ||
          addrDetails.city ||
          "";

        const districtMap = {
          Thiruvananthapuram: "Thiruvananthapuram",
          Trivandrum: "Thiruvananthapuram",
          Kollam: "Kollam",
          Quilon: "Kollam",
          Pathanamthitta: "Pathanamthitta",
          Alappuzha: "Alappuzha",
          Alleppey: "Alappuzha",
          Kottayam: "Kottayam",
          Idukki: "Idukki",
          Ernakulam: "Ernakulam",
          Kochi: "Ernakulam",
          Thrissur: "Thrissur",
          Trichur: "Thrissur",
          Palakkad: "Palakkad",
          Palghat: "Palakkad",
          Malappuram: "Malappuram",
          Kozhikode: "Kozhikode",
          Calicut: "Kozhikode",
          Wayanad: "Wayanad",
          Kannur: "Kannur",
          Cannanore: "Kannur",
          Kasaragod: "Kasaragod",
          Kasargod: "Kasaragod",
        };

        const normalized = Object.keys(districtMap).find((key) =>
          rawDistrict.toLowerCase().includes(key.toLowerCase()),
        );
        district = normalized ? districtMap[normalized] : rawDistrict;
      } catch (error) {
        finalAddress = "Custom Location";
      }
    }

    setPosition([lat, lng]);
    setAddress(finalAddress);

    setPreventNextSearch(true);
    setSearchQuery(finalAddress);

    if (onLocationSelect) {
      onLocationSelect({
        latitude: lat,
        longitude: lng,
        address: finalAddress,
        district: district,
        type: lat && lng ? "GPS" : "Manual",
      });
    }
  };

  const handleSelectSearchResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    const addrDetails = result.address || {};
    let rawDistrict =
      addrDetails.state_district ||
      addrDetails.county ||
      addrDetails.district ||
      addrDetails.city ||
      "";

    const districtMap = {
      Thiruvananthapuram: "Thiruvananthapuram",
      Trivandrum: "Thiruvananthapuram",
      Kollam: "Kollam",
      Quilon: "Kollam",
      Pathanamthitta: "Pathanamthitta",
      Alappuzha: "Alappuzha",
      Alleppey: "Alappuzha",
      Kottayam: "Kottayam",
      Idukki: "Idukki",
      Ernakulam: "Ernakulam",
      Kochi: "Ernakulam",
      Thrissur: "Thrissur",
      Trichur: "Thrissur",
      Palakkad: "Palakkad",
      Palghat: "Palakkad",
      Malappuram: "Malappuram",
      Kozhikode: "Kozhikode",
      Calicut: "Kozhikode",
      Wayanad: "Wayanad",
      Kannur: "Kannur",
      Cannanore: "Kannur",
      Kasaragod: "Kasaragod",
      Kasargod: "Kasaragod",
    };

    const normalized = Object.keys(districtMap).find((key) =>
      rawDistrict.toLowerCase().includes(key.toLowerCase()),
    );
    const district = normalized ? districtMap[normalized] : rawDistrict;

    setMapCenter([lat, lng]);
    updateLocationDetails(lat, lng, result.display_name, { district });
    setShowSuggestions(false);
  };

  const handleMapClickSelection = ({ lat, lng, address }) => {
    updateLocationDetails(lat, lng, address);
  };

  const handleMarkerDragEnd = (lat, lng) => {
    updateLocationDetails(lat, lng);
  };

  const handleGetGPSLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapCenter([latitude, longitude]);
        await updateLocationDetails(latitude, longitude);
        setLoadingLocation(false);
      },
      (err) => {
        setLoadingLocation(false);
        alert("GPS Error: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  return (
    <div className="space-y-4">
      {/* Search Input Area */}
      <div className="relative z-[500]">
        <div className="flex gap-2">
          <div className="relative flex-grow">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => {
                if (searchResults.length > 0) setShowSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (!showSuggestions || searchResults.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setHighlightedIndex((prev) =>
                    prev < searchResults.length - 1 ? prev + 1 : prev,
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (
                    highlightedIndex >= 0 &&
                    highlightedIndex < searchResults.length
                  ) {
                    handleSelectSearchResult(searchResults[highlightedIndex]);
                  } else {
                    handleSearch(searchQuery, true);
                  }
                } else if (e.key === "Escape") {
                  setShowSuggestions(false);
                  setHighlightedIndex(-1);
                }
              }}
              placeholder="Search building, office, or area..."
              className="w-full pl-10 pr-4 py-3 bg-white/5 backdrop-blur-md border border-white/20 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-white placeholder-gray-400 transition-all outline-none"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            {isSearching && (
              <Loader2 className="absolute right-4 top-1/2 transform -translate-y-1/2 text-secondary w-5 h-5 animate-spin" />
            )}

            {/* Suggestions Dropdown */}
            {showSuggestions &&
              (isSearching ||
                searchResults.length > 0 ||
                searchQuery.length > 2) && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-gray-900 border border-white/10 rounded-xl shadow-2xl max-h-72 overflow-y-auto z-[1000] divide-y divide-white/5 animate-in fade-in slide-in-from-top-2 duration-200">
                  {isSearching ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      Searching for locations...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <>
                      {searchResults.map((result, idx) => {
                        const category = result.type
                          ? result.type.replace(/_/g, " ")
                          : result.class || "location";
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectSearchResult(result)}
                            className={`w-full text-left px-4 py-3 text-gray-300 transition-colors flex items-start gap-3 group ${highlightedIndex === idx ? "bg-white/20 text-white" : "hover:bg-white/10 hover:text-white"}`}
                          >
                            <div
                              className={`p-2 rounded-lg transition-colors ${highlightedIndex === idx ? "bg-secondary/30" : "bg-secondary/10 group-hover:bg-secondary/20"}`}
                            >
                              <MapPin className="w-4 h-4 text-secondary" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium line-clamp-1">
                                {renderHighlightedText(
                                  result.display_name.split(",")[0],
                                  searchQuery,
                                )}
                              </span>
                              <span className="text-[10px] text-gray-500 uppercase tracking-tighter mt-0.5">
                                {category} •{" "}
                                {result.display_name
                                  .split(",")
                                  .slice(1, 3)
                                  .join(",")}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          updateLocationDetails(null, null, searchQuery);
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-secondary/10 text-secondary text-xs font-bold transition-colors flex items-center gap-3 border-t border-white/5"
                      >
                        <MapPin className="w-4 h-4" />
                        USE "{searchQuery.toUpperCase()}" AS MANUAL ADDRESS
                      </button>
                    </>
                  ) : (
                    <div className="p-4 flex flex-col items-center gap-2">
                      <p className="text-gray-500 text-sm">
                        No precise matches found.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          updateLocationDetails(null, null, searchQuery);
                          setShowSuggestions(false);
                        }}
                        className="px-4 py-2 bg-secondary/20 text-secondary rounded-lg text-xs font-bold hover:bg-secondary/30 transition-all border border-secondary/20"
                      >
                        USE AS MANUAL ADDRESS
                      </button>
                    </div>
                  )}
                </div>
              )}
          </div>

          <button
            type="button"
            onClick={() => handleSearch()}
            className="bg-secondary text-primary-dark px-4 rounded-xl hover:bg-secondary-light transition-all flex items-center justify-center gap-2 font-bold text-sm"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={handleGetGPSLocation}
            disabled={loadingLocation}
            className="bg-white/10 text-white p-3 rounded-xl hover:bg-white/20 transition-all disabled:opacity-50 flex-shrink-0 border border-white/10"
            title="My Current Location"
          >
            {loadingLocation ? (
              <Loader2 className="w-6 h-6 animate-spin text-secondary" />
            ) : (
              <Navigation className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="flex flex-wrap gap-2 pb-1">
        {[
          { icon: "👮", label: "Police", term: "Police Station" },
          { icon: "🚗", label: "MVD", term: "Motor Vehicles Department" },
          { icon: "⚡", label: "KSEB", term: "KSEB" },
          { icon: "🏥", label: "Medical", term: "Medical College" },
          { icon: "🏛️", label: "Village", term: "Village Office" },
          { icon: "📜", label: "Akshaya", term: "Akshaya Centre" },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => quickSearch(item.term)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[11px] font-bold text-gray-400 hover:text-secondary hover:border-secondary/50 transition-all uppercase tracking-wider"
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      {/* OpenLayers Map Component */}
      <div className="relative h-[400px] w-full rounded-2xl overflow-hidden border border-white/10 shadow-inner group map-picker-wrapper">
        <style>{`
          .map-picker-wrapper .ol-zoom { top: 10px; left: 10px; }
          .map-picker-wrapper .ol-control button { background-color: rgba(15, 23, 42, 0.8) !important; border-radius: 8px !important; color: white !important; font-weight: bold; border: 1px solid rgba(255,255,255,0.1) !important; }
          .map-picker-wrapper .ol-control button:hover { background-color: rgba(37, 99, 235, 1) !important; color: white !important; }
          .map-picker-wrapper .ol-attribution { background-color: rgba(15,23,42,0.6) !important; color: rgba(255,255,255,0.7) !important; border-radius: 4px; padding: 2px 4px; }
        `}</style>

        <div
          ref={mapElement}
          className="absolute inset-0 z-0 h-full w-full bg-slate-800"
        ></div>

        {/* OL Popup Overlay Element */}
        <div
          ref={popupElement}
          className={`custom-popup bg-white rounded-xl shadow-xl p-3 transform transition-opacity ${position && position[0] !== null ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          style={{ width: "max-content", minWidth: "150px" }}
        >
          <div className="flex flex-col items-center">
            <MapPin className="w-5 h-5 text-secondary mx-auto mb-1" />
            <p className="font-bold text-gray-900 text-sm">Selected Location</p>
            <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-wider">
              Drag me for 100% accuracy!
            </p>
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 transform origin-center shadow-[4px_4px_10px_rgba(0,0,0,0.1)] -z-10"></div>
        </div>

        {/* Map Overlay Info */}
        <div className="absolute top-4 right-4 z-[400] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-black/60 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10">
            <p className="text-[10px] text-secondary font-bold uppercase">
              Accuracy Tip
            </p>
            <p className="text-[9px] text-gray-300">
              {position && position[0] !== null
                ? "Drag the pin for 100% precision"
                : "Search or click map to pin location"}
            </p>
          </div>
        </div>
      </div>

      {/* Selected Location Summary */}
      {address && (
        <div className="p-5 bg-gradient-to-r from-secondary/20 to-secondary/5 border border-secondary/30 rounded-2xl flex items-start gap-4 animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-secondary text-primary-dark p-2.5 rounded-xl shadow-lg ring-4 ring-secondary/20">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="flex-grow">
            <div className="flex justify-between items-start">
              <p className="text-xs font-black text-secondary uppercase tracking-[0.2em] mb-1">
                {position && position[0] !== null
                  ? "Precision Confirmed"
                  : "Manual Address"}
              </p>
              {position && position[0] !== null && (
                <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-gray-500 font-mono border border-white/10">
                  {position[0].toFixed(6)}, {position[1].toFixed(6)}
                </span>
              )}
            </div>
            <p className="text-sm text-white font-medium leading-relaxed">
              {address}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
