import React, { useEffect, useRef, useState, Suspense } from "react";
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
import {
  defaults as defaultControls,
  ScaleLine,
  FullScreen,
  Zoom,
} from "ol/control";
import { Modify, defaults as defaultInteractions } from "ol/interaction";
import "ol/ol.css";
import { MapPin, Maximize2 } from "lucide-react";

// The core OpenLayers mapping implementation
function MapImplementation({
  config = {
    default_center: [20.5937, 78.9629],
    default_zoom: 5,
    min_zoom: 3,
    max_zoom: 18,
    scroll_wheel_zoom: true,
  },
  user_interaction = {
    click_to_add_marker: true,
    drag_marker: true,
    show_coordinates: true,
  },
  controls = {
    zoom_control: true,
    fullscreen_control: true,
    scale_control: true,
  },
  marker = {
    popup_template: "Latitude: {lat}, Longitude: {lng}",
  },
  performance = {
    hardware_acceleration: true,
  },
}) {
  const mapElement = useRef(null);
  const popupElement = useRef(null);
  const mapRef = useRef(null);
  const markerSourceRef = useRef(new VectorSource());
  const [markerPos, setMarkerPos] = useState(null);

  useEffect(() => {
    if (!mapElement.current) return;

    const initialCenter = fromLonLat([
      config.default_center[1],
      config.default_center[0],
    ]);

    // Configure Controls
    const mapControls = defaultControls({ zoom: false, attribution: true });
    if (controls.zoom_control) mapControls.push(new Zoom());
    if (controls.scale_control) mapControls.push(new ScaleLine());
    if (controls.fullscreen_control) mapControls.push(new FullScreen());

    // Create marker layer
    const markerLayer = new VectorLayer({
      source: markerSourceRef.current,
      style: new Style({
        image: new Icon({
          anchor: [0.5, 1],
          src: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
        }),
      }),
    });

    const initialMap = new Map({
      target: mapElement.current,
      controls: mapControls,
      interactions: defaultInteractions({
        mouseWheelZoom: config.scroll_wheel_zoom,
      }),
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        markerLayer,
      ],
      view: new View({
        center: initialCenter,
        zoom: config.default_zoom,
        minZoom: config.min_zoom,
        maxZoom: config.max_zoom,
        constrainResolution: true,
      }),
    });

    // Make markers draggable
    if (user_interaction.drag_marker) {
      const modify = new Modify({ source: markerSourceRef.current });
      modify.on("modifyend", (e) => {
        const features = e.features.getArray();
        if (features.length > 0) {
          const coords = features[0].getGeometry().getCoordinates();
          const lonLat = toLonLat(coords);
          setMarkerPos({ lat: lonLat[1], lng: lonLat[0] });
        }
      });
      initialMap.addInteraction(modify);
    }

    // Popup overlay setup
    let popupOverlay = null;
    if (popupElement.current) {
      popupOverlay = new Overlay({
        element: popupElement.current,
        positioning: "bottom-center",
        stopEvent: false,
        offset: [0, -45],
      });
      initialMap.addOverlay(popupOverlay);
    }

    // Click to add marker
    if (user_interaction.click_to_add_marker) {
      initialMap.on("click", (evt) => {
        const coords = evt.coordinate;
        const lonLat = toLonLat(coords);

        markerSourceRef.current.clear();
        const newMarker = new Feature({
          geometry: new Point(coords),
        });
        markerSourceRef.current.addFeature(newMarker);
        setMarkerPos({ lat: lonLat[1], lng: lonLat[0] });

        if (popupOverlay) {
          popupOverlay.setPosition(coords);
        }
      });
    }

    mapRef.current = initialMap;

    return () => {
      initialMap.setTarget(null);
    };
  }, []);

  const formatPopupInfo = (lat, lng) => {
    return marker.popup_template
      .replace("{lat}", lat.toFixed(5))
      .replace("{lng}", lng.toFixed(5));
  };

  const containerStyle = {
    height: "100%",
    width: "100%",
    transform: performance.hardware_acceleration
      ? "translate3d(0,0,0)"
      : "none",
  };

  return (
    <div className="relative h-full w-full min-h-[400px] rounded-2xl overflow-hidden shadow-2xl border border-white/10 group bg-slate-900 z-0 map-wrapper">
      <style>{`
        .ol-zoom { top: 10px; left: 10px; }
        .ol-full-screen { top: 10px; right: 10px; }
        .ol-control button { background-color: rgba(15, 23, 42, 0.8) !important; border-radius: 8px !important; color: white !important; font-weight: bold; border: 1px solid rgba(255,255,255,0.1) !important; }
        .ol-control button:hover { background-color: rgba(37, 99, 235, 1) !important; color: white !important; }
        .map-wrapper .ol-attribution { background-color: rgba(15,23,42,0.6) !important; color: rgba(255,255,255,0.7) !important; border-radius: 4px; padding: 2px 4px; border-radius: 0; }
        .map-wrapper .ol-attribution a { color: rgba(59,130,246,1) !important; }
      `}</style>

      <div
        ref={mapElement}
        style={containerStyle}
        className="absolute inset-0 z-0"
      ></div>

      {/* OL Popup Overlay Element */}
      <div
        ref={popupElement}
        className={`custom-popup bg-white rounded-xl shadow-xl p-3 transform transition-opacity ${markerPos ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        style={{ width: "max-content", minWidth: "150px" }}
      >
        <div className="flex flex-col items-center">
          <MapPin className="w-5 h-5 text-blue-500 mb-1" />
          <p className="font-bold text-gray-900 text-sm">
            {markerPos && formatPopupInfo(markerPos.lat, markerPos.lng)}
          </p>
          {user_interaction.drag_marker && (
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">
              Draggable Marker
            </p>
          )}
        </div>
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 transform origin-center shadow-[4px_4px_10px_rgba(0,0,0,0.1)] -z-10"></div>
      </div>

      {/* Floating Coordinates Overlay */}
      {user_interaction.show_coordinates && markerPos && (
        <div className="absolute bottom-6 right-6 z-[400] bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 text-white font-mono shadow-2xl flex items-center gap-3 transition-all">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          <div>
            <p className="text-[9px] text-slate-400 uppercase tracking-widest leading-none mb-1">
              Active Coordinates
            </p>
            <p className="text-sm font-bold tracking-wider leading-none">
              {markerPos.lat.toFixed(6)}, {markerPos.lng.toFixed(6)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InteractiveMap(props) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  if (!isMounted || (props.performance && !props.performance.lazy_load_map)) {
    return (
      <div className="h-full w-full min-h-[400px] flex flex-col items-center justify-center bg-slate-900 rounded-2xl border border-white/5 space-y-4">
        <MapPin className="w-8 h-8 text-blue-500 animate-bounce" />
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest animate-pulse">
          Booting OL Geospatial Engine...
        </p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="h-full w-full min-h-[400px] flex items-center justify-center bg-slate-900 rounded-2xl">
          <p className="text-white">Loading Map...</p>
        </div>
      }
    >
      <MapImplementation {...props} />
    </Suspense>
  );
}
