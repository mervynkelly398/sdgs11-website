import type { Shelter } from "../types/shelter";

type ShelterWithDistance = Shelter & {
  distance: number;
};

type ShelterCardProps = {
  isSelected: boolean;
  originLabel: string;
  shelter: ShelterWithDistance;
  onOpenRoute: (shelter: ShelterWithDistance) => void;
  onSelect: (id: string) => void;
};

function formatDistance(distance: number) {
  if (distance < 1) return `${Math.round(distance * 1000)}m`;
  return `${distance.toFixed(1)}km`;
}

export default function ShelterCard({
  isSelected,
  originLabel,
  shelter,
  onOpenRoute,
  onSelect
}: ShelterCardProps) {
  return (
    <article
      className={`shelter-card${isSelected ? " is-selected" : ""}`}
      tabIndex={0}
      onClick={() => onSelect(shelter.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(shelter.id);
        }
      }}
    >
      <div>
        <div className="shelter-badges">
          <span>{shelter.city}</span>
          <span>{shelter.type}</span>
        </div>
        <h3>{shelter.name}</h3>
        <p>{shelter.address}</p>
      </div>
      <div className="shelter-meta">
        <span className="meta-box">
          <small>{originLabel}</small>
          <strong>{formatDistance(shelter.distance)}</strong>
        </span>
        <span className="meta-box">
          <small>データ源</small>
          <strong>GSI</strong>
        </span>
      </div>
      <p className="disaster-label">対応災害</p>
      <div className="disaster-tags">
        {shelter.disasterTypes.map((type) => (
          <span key={type}>{type}</span>
        ))}
      </div>
      <button
        className="button route"
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onOpenRoute(shelter);
        }}
      >
        経路を確認する
      </button>
    </article>
  );
}
