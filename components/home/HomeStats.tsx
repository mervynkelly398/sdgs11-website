type HomeStatsProps = {
  respondentTotal: number;
  shelterCount: number;
  cityCount: number;
  shelterUnknownPercent: number;
};

export default function HomeStats({ respondentTotal, shelterCount, cityCount, shelterUnknownPercent }: HomeStatsProps) {
  const stats = [
    { value: respondentTotal, unit: "人", label: "アンケート回答" },
    { value: shelterCount, unit: "件", label: "避難所データ" },
    { value: cityCount, unit: "都市", label: "対象エリア" },
    { value: shelterUnknownPercent, unit: "%", label: "避難所を知らない回答者" }
  ];

  return (
    <section className="home-stats-strip" aria-label="サイト内データの概要">
      <div className="home-stats-inner">
        {stats.map((stat) => (
          <div className="home-stat-item" key={stat.label}>
            <strong>
              {stat.value}
              <span>{stat.unit}</span>
            </strong>
            <p>{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
