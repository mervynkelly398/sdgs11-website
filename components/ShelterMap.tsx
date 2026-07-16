"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import type { Shelter } from "../types/shelter";

type ShelterWithDistance = Shelter & {
  distance: number | null;
};

type ShelterMapProps = {
  originLabel: string;
  selectedShelterId: string | null;
  shelters: ShelterWithDistance[];
  userPosition: { lat: number; lng: number } | null;
  onSelect: (id: string) => void;
};

const defaultCenter: [number, number] = [34.85, 135.55];
const defaultZoom = 9;

function formatDistance(distance: number | null) {
  if (distance === null) return "";
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}

function getShelterIcon(type: Shelter["type"], isSelected: boolean) {
  const isEmergencyPlace = type === "指定緊急避難場所";

  return L.divIcon({
    className: `shelter-map-marker ${isEmergencyPlace ? "is-emergency-place" : "is-shelter"}${isSelected ? " is-selected" : ""}`,
    html: `<span><b>${isEmergencyPlace ? "緊" : "所"}</b></span>`,
    iconSize: isSelected ? [48, 48] : [32, 32],
    iconAnchor: isSelected ? [24, 48] : [16, 32],
    popupAnchor: [0, -31]
  });
}

export default function ShelterMap({
  originLabel,
  selectedShelterId,
  shelters,
  userPosition,
  onSelect
}: ShelterMapProps) {
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return;

    const map = L.map(mapElementRef.current, {
      center: defaultCenter,
      zoom: defaultZoom,
      scrollWheelZoom: true
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    markerLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const timer = window.setTimeout(() => map.invalidateSize({ pan: false }), 300);
    const resizeObserver = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resizeObserver.observe(mapElementRef.current);

    return () => {
      window.clearTimeout(timer);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markerLayer = markerLayerRef.current;
    if (!map || !markerLayer) return;

    markerLayer.clearLayers();

    shelters.forEach((shelter) => {
      const marker = L.marker([shelter.lat, shelter.lng], {
        icon: getShelterIcon(shelter.type, selectedShelterId === shelter.id)
      });

      marker.bindPopup(`
        <div class="map-popup">
          <p><strong>${shelter.city}</strong>｜${shelter.type}</p>
          <h3>${shelter.name}</h3>
          <p>${shelter.address}</p>
          ${shelter.distance === null ? "" : `<p>${originLabel} ${formatDistance(shelter.distance)}</p>`}
          <p>対応災害：${shelter.disasterTypes.join("・")}</p>
        </div>
      `);
      marker.on("click", () => onSelect(shelter.id));
      marker.addTo(markerLayer);

    });

    if (shelters.length > 0 && !userPosition) {
      const bounds = L.latLngBounds(shelters.map((shelter) => [shelter.lat, shelter.lng]));
      map.fitBounds(bounds.pad(0.18), { animate: false });
    }

    map.invalidateSize({ pan: false });
  }, [originLabel, onSelect, selectedShelterId, shelters, userPosition]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userPosition) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.circleMarker([userPosition.lat, userPosition.lng], {
        radius: 10,
        color: "#ffffff",
        weight: 3,
        fillColor: "#246f92",
        fillOpacity: 1
      }).addTo(map);
      userMarkerRef.current.bindPopup("現在地");
    } else {
      userMarkerRef.current.setLatLng([userPosition.lat, userPosition.lng]);
    }

    map.setView([userPosition.lat, userPosition.lng], 14);
    map.invalidateSize({ pan: false });
  }, [userPosition]);

  return (
    <div className="map-column">
      <div ref={mapElementRef} className="shelter-map" aria-label="避難所の地図" />
      <div className="map-tools" aria-label="地図の凡例">
        <span><i className="legend-marker is-emergency" />指定緊急避難場所</span>
        <span><i className="legend-marker is-shelter" />指定避難所</span>
      </div>
    </div>
  );
}
