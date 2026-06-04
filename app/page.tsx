import Link from "next/link";
import statistics from "../data/statistics.json";

const interviews = [
  {
    name: "学生A",
    role: "大学生",
    question: "あなたにとって理想の街とは何ですか？",
    answer:
      "交通が便利で、夜でも安全に歩ける街です。また、外国人にも分かりやすい案内があると安心できます。",
    tags: ["安全", "交通", "多文化共生"]
  },
  {
    name: "地域住民B",
    role: "地域住民",
    question: "今の地域で改善してほしいことは何ですか？",
    answer:
      "災害時にどこへ避難すればよいか分かりにくいことです。避難所の場所をもっと簡単に調べられる仕組みが必要だと思います。",
    tags: ["防災", "避難所", "情報"]
  },
  {
    name: "専門家C",
    role: "まちづくり関係者",
    question: "持続可能な街に必要なものは何ですか？",
    answer:
      "交通、福祉、防災、環境のバランスが大切です。住民が情報を共有し、地域活動に参加できる仕組みが重要です。",
    tags: ["持続可能性", "地域参加", "防災"]
  }
];

const sdgsCards = [
  ["安全性", "災害や事故に強く、安心して生活できる街を目指します。"],
  ["包容性", "高齢者、子ども、外国人、障がい者など、誰もが暮らしやすい街を目指します。"],
  ["持続可能性", "環境に配慮し、将来も住み続けられる街を目指します。"],
  ["防災", "地震、台風、洪水などに備え、地域全体で命を守る仕組みを考えます。"]
];

const guideCards = [
  ["地震", ["机の下に隠れる", "揺れが収まってから避難する", "ガラスや倒れやすい家具から離れる"]],
  ["台風", ["事前に天気予報を確認する", "外出を控える", "窓やベランダの物を固定する"]],
  ["洪水", ["川や低い土地に近づかない", "早めに高い場所へ避難する", "避難情報を確認する"]],
  ["火災", ["煙を吸わないように低い姿勢で移動する", "エレベーターを使わない", "すぐに119番へ通報する"]]
];

function BarChart({
  title,
  rows,
  unit
}: {
  title: string;
  rows: { label: string; value: number }[];
  unit: string;
}) {
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <article className="chart-card">
      <h3>{title}</h3>
      <div className="chart-bars">
        {rows.map((row) => (
          <div className="bar-row" key={row.label}>
            <span>{row.label}</span>
            <span className="bar-track">
              <span className="bar-fill" style={{ width: `${Math.max((row.value / max) * 100, 6)}%` }} />
            </span>
            <strong>
              {row.value}
              {unit}
            </strong>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <main>
      <section className="page-home">
        <div className="hero-visual" aria-hidden="true">
          <div className="sun" />
          <div className="mountain mountain-a" />
          <div className="mountain mountain-b" />
          <div className="city-line">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="route-line" />
          <div className="shelter-pin">避</div>
        </div>
        <div className="hero-content">
          <p className="eyebrow">SDGs 11</p>
          <h1>住み続けられるまちづくりを</h1>
          <p className="subtitle">理想の街への第一歩</p>
          <p>
            私たちの暮らす地域を、もっと安全で、もっと住みやすく、もっと持続可能な場所にするために。
            このサイトでは、インタビュー、統計データ、防災情報を通じて、理想の街づくりについて考えます。
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#interviews">
              インタビューを見る
            </a>
            <Link className="button accent" href="/shelters">
              近くの避難所を探す
            </Link>
          </div>
        </div>
      </section>

      <section id="sdgs" className="page-section">
        <div className="section-heading">
          <p className="eyebrow">目標11</p>
          <h2>SDGs 11とは</h2>
          <p>すべての人が安全で住みやすく、持続可能な都市や地域で暮らせることを目指す目標です。</p>
        </div>
        <div className="feature-grid">
          {sdgsCards.map(([title, text]) => (
            <article className="feature-card" key={title}>
              <span className="icon-badge">{title.slice(0, 1)}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="interviews" className="page-section">
        <div className="section-heading">
          <p className="eyebrow">声を集める</p>
          <h2>インタビュー</h2>
          <p>地域住民、学生、専門家の意見から、理想の街づくりに必要な視点を考えます。</p>
        </div>
        <div className="interview-grid">
          {interviews.map((interview) => (
            <article className="interview-card" key={interview.name}>
              <h3>{interview.name}</h3>
              <p className="role">{interview.role}</p>
              <p className="question">{interview.question}</p>
              <p>{interview.answer}</p>
              <div className="tags">
                {interview.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="statistics" className="page-section">
        <div className="section-heading">
          <p className="eyebrow">アンケート結果</p>
          <h2>統計データ</h2>
          <p>地域の不安や防災意識を、グラフで分かりやすく表示します。</p>
        </div>
        <div className="statistics-grid">
          <BarChart title="年齢層" rows={statistics.ageGroups} unit="人" />
          <BarChart title="地域で不安に感じること" rows={statistics.concerns} unit="人" />
          <BarChart title="防災意識" rows={statistics.preparedness} unit="人" />
          <article className="chart-card">
            <h3>住みやすさの満足度</h3>
            <div className="donut" aria-hidden="true" />
            <div className="legend">
              {statistics.satisfaction.map((row) => (
                <span key={row.label}>
                  <b>{row.label}</b>
                  <strong>{row.value}%</strong>
                </span>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section id="ideal-city" className="page-section">
        <div className="section-heading">
          <p className="eyebrow">理想の街</p>
          <h2>暮らしを支える要素</h2>
          <p>学校、病院、公園、公共交通、再生可能エネルギー、避難所がつながる街を目指します。</p>
        </div>
        <div className="feature-grid">
          {["学校", "病院", "公園", "バス停・駅", "太陽光発電", "避難所"].map((item) => (
            <article className="feature-card" key={item}>
              <h3>{item}</h3>
              <p>安心して住み続けるために必要な地域の機能です。</p>
            </article>
          ))}
        </div>
      </section>

      <section id="guide" className="page-section">
        <div className="section-heading">
          <p className="eyebrow">基本行動</p>
          <h2>防災ガイド</h2>
          <p>災害ごとの行動を、すぐ確認できるようにまとめました。</p>
        </div>
        <div className="guide-grid">
          {guideCards.map(([title, items]) => (
            <article className="guide-card" key={title as string}>
              <h3>{title}</h3>
              <ul>
                {(items as string[]).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
