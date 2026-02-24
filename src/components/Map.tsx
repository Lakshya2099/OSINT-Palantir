'use client';

import React, { useEffect, useRef, useState } from 'react';
import Map, { MapRef, Source, Layer } from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

interface MapProps {
  coordinates?: { lat: number; lng: number };
  countryName?: string;
}

const TARGET_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "afghanistan": { lat: 33.9391, lng: 67.7100 },
  "japan": { lat: 36.2048, lng: 138.2529 },
  "france": { lat: 46.2276, lng: 2.2137 },
  "usa": { lat: 37.0902, lng: -95.7129 },
  "uk": { lat: 55.3781, lng: -3.4360 },
  "germany": { lat: 51.1657, lng: 10.4515 },
  "israel": { lat: 31.0461, lng: 34.8516 },
  "brazil": { lat: -14.2350, lng: -51.9253 },
  "india": { lat: 20.5937, lng: 78.9629 },
  "russia": { lat: 61.5240, lng: 105.3188 },
  "china": { lat: 35.8617, lng: 104.1954 },
  "ukraine": { lat: 48.3794, lng: 31.1656 }
};

export default function OSINTMap({ coordinates, countryName }: MapProps) {
  const mapRef = useRef<MapRef>(null);
  const isIdleRef = useRef(true);
  const lastFlyTarget = useRef<string>("");
  const requestRef = useRef<number>(0);

  // 1. Idle Auto-Spin Animation
  const animateSpin = () => {
    if (mapRef.current && isIdleRef.current) {
      const map = mapRef.current.getMap();
      if (map && map.loaded()) {
        const zoom = map.getZoom();
        if (zoom < 4) {
          const center = map.getCenter();
          map.setCenter([center.lng + 0.1, center.lat]);
        }
      }
    }
    requestRef.current = requestAnimationFrame(animateSpin);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animateSpin);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  // 2. The Flight / Dive Logic
  useEffect(() => {
    if (!mapRef.current) return;

    let target = coordinates;
    let targetId = "";

    if (coordinates) {
      targetId = `${coordinates.lat.toFixed(3)},${coordinates.lng.toFixed(3)}`;
    } else if (countryName) {
      const slug = countryName.toLowerCase();
      const match = Object.keys(TARGET_COORDINATES).find(k => slug.includes(k) || k.includes(slug));
      if (match) {
        target = TARGET_COORDINATES[match];
        targetId = match;
      }
    }

    if (target && targetId !== lastFlyTarget.current) {
      lastFlyTarget.current = targetId;
      isIdleRef.current = false;

      const triggerFly = () => {
        const map = mapRef.current?.getMap();
        if (map) {
          map.flyTo({
            center: [target!.lng, target!.lat],
            zoom: 16.5,
            pitch: 65,
            bearing: -30,
            duration: 6000,
            essential: true
          });
        }
      };

      const map = mapRef.current.getMap();
      if (map && map.loaded()) {
        triggerFly();
      } else if (map) {
        map.once('load', triggerFly);
      }
    } else if (!target) {
      isIdleRef.current = true;
      lastFlyTarget.current = "";
    }
  }, [coordinates, countryName]);

  return (
    <div className="w-full h-full relative bg-[#000000] overflow-hidden">
      {/* 2. Tactical Map Container */}
      <div className="absolute inset-0 z-10">
        <Map
          ref={mapRef}
          initialViewState={{
            longitude: 0,
            latitude: 20,
            zoom: 1.5,
            pitch: 0,
            bearing: 0
          }}
          onLoad={(e) => {
            const map = e.target;
            (map as any).setProjection({ type: 'globe' });
          }}
          mapStyle="https://tiles.openfreemap.org/styles/liberty"
          style={{ width: '100%', height: '100%' }}
        >
          {/* Satellite Layer for Realistic Land */}
          <Source id="satellite" type="raster" tiles={['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg']} tileSize={256}>
            <Layer
              id="satellite-layer"
              type="raster"
              paint={{ 'raster-opacity': 0.8 }}
            />
          </Source>

          {/* Vector Overlays for Black Water and Neon Boundaries */}
          <Source id="openmaptiles" type="vector" url="https://tiles.openfreemap.org/tiles/v1/openfreemap.json">
            {/* Water -> Pitch Black */}
            <Layer
              id="water-black"
              type="fill"
              source="openmaptiles"
              source-layer="water"
              paint={{
                'fill-color': '#000000',
                'fill-opacity': 1.0
              }}
            />

            {/* Country Boundaries - Neon Green */}
            <Layer
              id="country-boundaries"
              type="line"
              source="openmaptiles"
              source-layer="boundary"
              filter={['==', ['get', 'admin_level'], 2]}
              paint={{
                'line-color': '#00ff41',
                'line-width': 1.5,
                'line-opacity': 0.5
              }}
            />

            {/* 3D Buildings - Neon Green Matrix Look */}
            <Layer
              id="3d-buildings"
              type="fill-extrusion"
              source="openmaptiles"
              source-layer="building"
              minzoom={13}
              paint={{
                'fill-extrusion-color': '#00ff41',
                'fill-extrusion-height': ['get', 'render_height'],
                'fill-extrusion-base': ['get', 'render_min_height'],
                'fill-extrusion-opacity': 0.8
              }}
            />
          </Source>
        </Map>
      </div>

      {/* 3. Global Texture Overlay (Scanlines, HUD) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {/* Subtle Scanlines */}
        <div className="absolute inset-0 pointer-events-none animate-[scanline_20s_linear_infinite]"
          style={{ backgroundImage: 'linear-gradient(rgba(0,255,65,0.02) 50%, transparent 50%)', backgroundSize: '100% 4px' }}></div>

        {/* HUD Data Sidebar */}
        <div className="absolute top-10 left-10 z-30 font-mono text-[10px] text-[#00ff41] p-5 border-l-2 border-[#00ff41]/50 bg-black/80 backdrop-blur-md border-t border-[#00ff41]/10 shadow-[0_0_20px_rgba(0,0,0,1)]">
          <div className="mb-1 tracking-[0.5em] uppercase font-bold text-[14px] text-glow line-clamp-1">EYE_OPTICS // SATELLITE_V8.5</div>
          <div className="opacity-50 text-[8px] tracking-[0.2em] font-bold uppercase">MODE: CLEAR_SATELLITE // WATER_MASK: BLACK_OUT</div>
          <div className="mt-4 text-[#00ff41]/80 font-bold">LAT: {coordinates?.lat?.toFixed(5) || "WAITING"}</div>
          <div className="text-[#00ff41]/80 font-bold">LNG: {coordinates?.lng?.toFixed(5) || "WAITING"}</div>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-[#00ff41] rounded-full animate-pulse shadow-[0_0_10px_#00ff41]"></div>
            <span className="tracking-[0.1em] text-[9px]">UPLINK_STABLE</span>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes scanline {
          0% { background-position: 0 0; }
          100% { background-position: 0 100%; }
        }
        .text-glow {
          text-shadow: 0 0 10px rgba(0, 255, 65, 0.8);
        }
        .maplibregl-ctrl-logo, .maplibregl-ctrl-attrib {
          display: none !important;
        }
      `}</style>
    </div>
  );
}
