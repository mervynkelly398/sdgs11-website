"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import ShelterCard from "./ShelterCard";
import type { Shelter } from "../types/shelter";

const ShelterMap = dynamic(() => import("./ShelterMap"), {
  ssr: false
});

type ShelterWithDistance = Shelter & {
  distance: number;
};

const defaultPosition = { lat: 34.85, lng: 135.55 };
const LIST_PAGE_SIZE = 30;
const disasters = [
  "すべて",
  "洪水",
  "崖崩れ、土石流及び地滑り",
  "高潮",
  "地震",
  "津波",
  "大規模な火事",
  "内水氾濫",
  "火山現象",
  "指定避難所"
];

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const earthRadius = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadius * c;
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function formatDistance(distance: number) {
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}

function getGeolocationError(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) return "位置情報の利用が許可されていません。";
  if (error.code === error.POSITION_UNAVAILABLE) return "現在地を取得できませんでした。";
  if (error.code === error.TIMEOUT) return "現在地の取得に時間がかかっています。もう一度お試しください。";
  return "現在地を取得できませんでした。";
}

export default function ShelterFinder({ shelters }: { shelters: Shelter[] }) {
  const [activeCity, setActiveCity] = useState("all");
  const [activeType, setActiveType] = useState("all");
  const [activeDistance, setActiveDistance] = useState("all");
  const [activeDisaster, setActiveDisaster] = useState("すべて");
  const [selectedShelterId, setSelectedShelterId] = useState<string | null>(null);
  const [userPosition, setUserPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [visibleListCount, setVisibleListCount] = useState(LIST_PAGE_SIZE);

  const visibleShelters = useMemo(() => {
    const origin = userPosition ?? defaultPosition;
    const maxDistance = activeDistance === "all" ? Infinity : Number(activeDistance);
    const rows: ShelterWithDistance[] = shelters
      .map((shelter) => ({
        ...shelter,
        distance: calculateDistance(origin.lat, origin.lng, shelter.lat, shelter.lng)
      }))
      .filter((shelter) => activeCity === "all" || shelter.city === activeCity)
      .filter((shelter) => activeType === "all" || shelter.type === activeType)
      .filter((shelter) => shelter.distance <= maxDistance)
      .filter((shelter) => activeDisaster === "すべて" || shelter.disasterTypes.includes(activeDisaster));

    if (userPosition) {
      return rows.sort((a, b) => a.distance - b.distance);
    }

    return rows.sort((a, b) => {
      if (a.city !== b.city) return a.city.localeCompare(b.city, "ja");
      return a.name.localeCompare(b.name, "ja");
    });
  }, [activeCity, activeDisaster, activeDistance, activeType, shelters, userPosition]);

  const selectedShelter =
    visibleShelters.find((shelter) => shelter.id === selectedShelterId) ?? visibleShelters[0] ?? null;
  const originLabel = userPosition ? "現在地から" : "基準地点から";
  const displayedListShelters = visibleShelters.slice(0, visibleListCount);
  const countLabel =
    activeCity === "all"
      ? `表示中の避難所：${visibleShelters.length}件`
      : `${activeCity}の避難所：${visibleShelters.length}件`;
  const statusLabel = userPosition
    ? `現在地から近い順に${visibleShelters.length}件を表示しています。`
    : activeCity === "all"
      ? `都市・名前順に${visibleShelters.length}件を表示しています。`
      : `${activeCity}の避難所を${visibleShelters.length}件表示しています。`;

  function requestCurrentPosition() {
    setGeoError("");

    if (!navigator.geolocation) {
      setGeoError("ブラウザが位置情報機能に対応していません。");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setIsLocating(false);
      },
      (error) => {
        setGeoError(getGeolocationError(error));
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  }

  function openRoute(shelter: ShelterWithDistance) {
    const url = userPosition
      ? new URL("https://www.google.com/maps/dir/")
      : new URL("https://www.google.com/maps/search/");

    url.searchParams.set("api", "1");

    if (userPosition) {
      url.searchParams.set("origin", `${userPosition.lat},${userPosition.lng}`);
      url.searchParams.set("destination", `${shelter.lat},${shelter.lng}`);
      url.searchParams.set("travelmode", "walking");
    } else {
      url.searchParams.set("query", `${shelter.lat},${shelter.lng}`);
    }

    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className="finder-shell" aria-label="避難所検索ツール">
        <aside className="finder-panel">
          <div className="status-box">
            <p className="panel-label">現在の状態</p>
            <h3>{userPosition ? "現在地を取得しました" : "関西全体を表示中"}</h3>
            <p>{statusLabel}</p>
          </div>

          <button className="button primary wide" type="button" onClick={requestCurrentPosition} disabled={isLocating}>
            {isLocating ? "現在地を確認中です" : userPosition ? "現在地を再取得する" : "現在地を取得する"}
          </button>
          <p className="error-message" role="alert" aria-live="polite">
            {geoError}
          </p>

          <div className="control-group">
            <label htmlFor="city-filter">都市を選択</label>
            <select
              id="city-filter"
              value={activeCity}
              onChange={(event) => {
                setActiveCity(event.target.value);
                setVisibleListCount(LIST_PAGE_SIZE);
              }}
            >
              <option value="all">すべて表示</option>
              <option value="京都市">京都市</option>
              <option value="大阪市">大阪市</option>
              <option value="神戸市">神戸市</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="type-filter">施設の種類</label>
            <select
              id="type-filter"
              value={activeType}
              onChange={(event) => {
                setActiveType(event.target.value);
                setVisibleListCount(LIST_PAGE_SIZE);
              }}
            >
              <option value="all">すべて表示</option>
              <option value="指定緊急避難場所">指定緊急避難場所</option>
              <option value="指定避難所">指定避難所</option>
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="distance-filter">表示範囲</label>
            <select
              id="distance-filter"
              value={activeDistance}
              onChange={(event) => {
                setActiveDistance(event.target.value);
                setVisibleListCount(LIST_PAGE_SIZE);
              }}
            >
              <option value="1">1km以内</option>
              <option value="3">3km以内</option>
              <option value="5">5km以内</option>
              <option value="all">すべて表示</option>
            </select>
          </div>

          <div className="control-group control-group-wide">
            <span>対応災害</span>
            <div className="chip-row">
              {disasters.map((disaster) => (
                <button
                  className={`chip${activeDisaster === disaster ? " is-selected" : ""}`}
                  key={disaster}
                  type="button"
                  onClick={() => {
                    setActiveDisaster(disaster);
                    setVisibleListCount(LIST_PAGE_SIZE);
                  }}
                >
                  {disaster}
                </button>
              ))}
            </div>
          </div>

          <div className="nearest-box">
            <p className="panel-label">最寄りの候補</p>
            <h3>{selectedShelter?.name ?? "候補なし"}</h3>
            <p>
              {selectedShelter
                ? `${originLabel} ${formatDistance(selectedShelter.distance)}`
                : "条件を変更してください。"}
            </p>
          </div>
        </aside>

        <ShelterMap
          originLabel={originLabel}
          selectedShelterId={selectedShelter?.id ?? null}
          shelters={visibleShelters}
          userPosition={userPosition}
          onSelect={setSelectedShelterId}
        />
      </section>

      <section className="shelter-results" aria-labelledby="shelter-list-title">
        <div className="results-heading">
          <div>
            <p className="eyebrow">一覧から選ぶ</p>
            <h3 id="shelter-list-title">近くの避難所</h3>
            <p className="result-total">{countLabel}</p>
          </div>
          <p>
            {selectedShelter
              ? `${selectedShelter.name}を選択中。${originLabel} ${formatDistance(selectedShelter.distance)}です。`
              : "表示できる避難所がありません。"}
          </p>
        </div>
        <div className="shelter-list">
          {visibleShelters.length === 0 ? (
            <p className="empty-state">条件に合う避難所がありません。表示範囲や対応災害を変更してください。</p>
          ) : (
            displayedListShelters.map((shelter) => (
              <ShelterCard
                isSelected={selectedShelter?.id === shelter.id}
                key={shelter.id}
                originLabel={originLabel}
                shelter={shelter}
                onOpenRoute={openRoute}
                onSelect={setSelectedShelterId}
              />
            ))
          )}
        </div>
        {visibleShelters.length > displayedListShelters.length ? (
          <button
            className="button primary load-more-button"
            type="button"
            onClick={() => setVisibleListCount((count) => count + LIST_PAGE_SIZE)}
          >
            さらに30件表示する
          </button>
        ) : null}
      </section>
    </>
  );
}
