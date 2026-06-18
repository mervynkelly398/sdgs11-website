import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import ContactForm from "../components/ContactForm";
import {
  ArrowRightIcon,
  ChartIcon,
  CheckIcon,
  FlameIcon,
  LeafIcon,
  LifeBuoyIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  UsersIcon,
  WavesIcon,
  WindIcon
} from "../components/Icons";
import statistics from "../data/statistics.json";

type Row = {
  label: string;
  value: number;
};

type StyleVars = CSSProperties & Record<`--${string}`, string>;

const interviews = [
  {
    name: "学生A",
    role: "大学生",
    question: "あなたにとって理想の街とは何ですか？",
    answer:
      "交通が便利で、夜でも安全に歩ける街です。また、外国人にも分かりやすい案内があると安心できます。",
    tags: ["安全", "交通", "多文化共生"],
    tone: "orange"
  },
  {
    name: "地域住民B",
    role: "地域住民",
    question: "今の地域で改善してほしいことは何ですか？",
    answer:
      "災害時にどこへ避難すればよいか分かりにくいことです。避難所の場所をもっと簡単に調べられる仕組みが必要だと思います。",
    tags: ["防災", "避難所", "情報"],
    tone: "green"
  },
  {
    name: "専門家C",
    role: "まちづくり関係者",
    question: "持続可能な街に必要なものは何ですか？",
    answer:
      "交通、福祉、防災、環境のバランスが大切です。住民が情報を共有し、地域活動に参加できる仕組みが重要です。",
    tags: ["持続可能性", "地域参加", "防災"],
    tone: "blue"
  }
];

const sdgsCards = [
  {
    title: "安全性",
    text: "災害や事故に強く、安心して生活できる街を目指します。",
    icon: <ShieldCheckIcon />,
    tone: "orange"
  },
  {
    title: "包容性",
    text: "高齢者、子ども、外国人、障がい者など、誰もが暮らしやすい街を目指します。",
    icon: <UsersIcon />,
    tone: "blue"
  },
  {
    title: "持続可能性",
    text: "環境に配慮し、将来も住み続けられる街を目指します。",
    icon: <LeafIcon />,
    tone: "green"
  },
  {
    title: "防災",
    text: "地震、台風、洪水などに備え、地域全体で命を守る仕組みを考えます。",
    icon: <LifeBuoyIcon />,
    tone: "coral"
  }
];

const idealCityCards = [
  {
    title: "学校",
    text: "地域の学びと交流の場です。子どもだけでなく、住民同士がつながる拠点にもなります。",
    icon: <UsersIcon />
  },
  {
    title: "病院",
    text: "安心して暮らすための医療サービスです。災害時の救護体制にも関わります。",
    icon: <ShieldCheckIcon />
  },
  {
    title: "公園",
    text: "自然環境と住民の休憩場所です。暑さ対策や交流の場としても大切です。",
    icon: <LeafIcon />
  },
  {
    title: "バス停・駅",
    text: "環境にやさしい公共交通です。誰もが移動しやすい街を支えます。",
    icon: <ArrowRightIcon />
  },
  {
    title: "太陽光発電",
    text: "再生可能エネルギーを利用し、環境負荷を減らす仕組みです。",
    icon: <ChartIcon />
  },
  {
    title: "避難所",
    text: "災害時に命を守るための場所です。普段から位置と行き方を知っておくことが重要です。",
    icon: <MapPinIcon />
  }
];

const guideCards = [
  {
    title: "地震",
    items: ["机の下に隠れる", "揺れが収まってから避難する", "ガラスや倒れやすい家具から離れる"],
    icon: <WavesIcon />,
    tone: "orange"
  },
  {
    title: "台風",
    items: ["事前に天気予報を確認する", "外出を控える", "窓やベランダの物を固定する"],
    icon: <WindIcon />,
    tone: "blue"
  },
  {
    title: "洪水",
    items: ["川や低い土地に近づかない", "早めに高い場所へ避難する", "避難情報を確認する"],
    icon: <WavesIcon />,
    tone: "green"
  },
  {
    title: "火災",
    items: ["煙を吸わないように低い姿勢で移動する", "エレベーターを使わない", "すぐに119番へ通報する"],
    icon: <FlameIcon />,
    tone: "coral"
  }
];

function getTotal(rows: Row[]) {
  return rows.reduce((sum, row) => sum + row.value, 0);
}

function getRow(rows: Row[], label: string) {
  return rows.find((row) => row.label === label)?.value ?? 0;
}

function getPercent(value: number, total: number) {
  return total === 0 ? 0 : Math.round((value / total) * 100);
}

const respondentTotal = getTotal(statistics.ageGroups);
const topAgeGroup = statistics.ageGroups.reduce((top, row) => (row.value > top.value ? row : top), statistics.ageGroups[0]);
const shelterKnown = getRow(statistics.preparedness, "避難所を知っている");
const shelterUnknown = getRow(statistics.preparedness, "避難所を知らない");
const goodsPrepared = getRow(statistics.preparedness, "防災グッズを準備している");
const goodsNotPrepared = getRow(statistics.preparedness, "準備していない");
const positiveSatisfaction = getRow(statistics.satisfaction, "とても満足") + getRow(statistics.satisfaction, "やや満足");
const negativeSatisfaction = getRow(statistics.satisfaction, "やや不満") + getRow(statistics.satisfaction, "不満");

const statSummaryCards = [
  {
    label: "回答者数",
    value: `${respondentTotal}人`,
    description: "年齢層データの合計",
    icon: <UsersIcon />
  },
  {
    label: "最多年齢層",
    value: topAgeGroup.label,
    description: `${topAgeGroup.value}人が回答`,
    icon: <ChartIcon />
  },
  {
    label: "避難所を知らない",
    value: `${shelterUnknown}人`,
    description: `${getPercent(shelterUnknown, shelterKnown + shelterUnknown)}%`,
    icon: <MapPinIcon />
  },
  {
    label: "防災グッズ未準備",
    value: `${goodsNotPrepared}人`,
    description: `${getPercent(goodsNotPrepared, goodsPrepared + goodsNotPrepared)}%`,
    icon: <TriangleAlertIcon />
  }
];

function SectionHeading({
  eyebrow,
  title,
  description,
  icon
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">
        {icon ? <span className="eyebrow-icon">{icon}</span> : null}
        {eyebrow}
      </p>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function FeatureCard({ title, text, icon, tone }: { title: string; text: string; icon: ReactNode; tone: string }) {
  return (
    <article className={`feature-card tone-${tone}`}>
      <span className="icon-badge">{icon}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function InterviewCard({ interview, index }: { interview: (typeof interviews)[number]; index: number }) {
  return (
    <article className={`interview-card tone-${interview.tone}`}>
      <div className="quote-mark" aria-hidden="true">
        “
      </div>
      <div className="interview-person">
        <span className="avatar" aria-hidden="true">
          {index + 1}
        </span>
        <div>
          <h3>{interview.name}</h3>
          <p className="role">{interview.role}</p>
        </div>
      </div>
      <p className="question">{interview.question}</p>
      <p className="answer">{interview.answer}</p>
      <div className="tags">
        {interview.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </article>
  );
}

function StatSummaryCard({ card }: { card: (typeof statSummaryCards)[number] }) {
  return (
    <article className="stat-summary-card">
      <span className="stat-icon">{card.icon}</span>
      <p>{card.label}</p>
      <strong>{card.value}</strong>
      <span>{card.description}</span>
    </article>
  );
}

function HorizontalBarChart({
  title,
  description,
  rows,
  unit,
  variant
}: {
  title: string;
  description: string;
  rows: Row[];
  unit: string;
  variant: "age" | "concerns";
}) {
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <article className="chart-card">
      <div className="chart-card-heading">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className={`chart-bars ${variant}`} aria-label={`${title}の棒グラフ`}>
        {rows.map((row, index) => (
          <div className="bar-row" key={row.label} title={`${row.label} ${row.value}${unit}`}>
            <span className="bar-label">{row.label}</span>
            <span className="bar-track">
              <span
                className="bar-fill"
                style={{ "--bar-size": `${Math.max((row.value / max) * 100, 7)}%` } as StyleVars}
                data-rank={index + 1}
              />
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

function PreparednessChart() {
  const shelterTotal = shelterKnown + shelterUnknown;
  const goodsTotal = goodsPrepared + goodsNotPrepared;
  const groups = [
    {
      title: "避難所の認知",
      positiveLabel: "避難所を知っている",
      positiveValue: shelterKnown,
      riskLabel: "避難所を知らない",
      riskValue: shelterUnknown,
      conclusion: "避難所を知らない人が半数以上",
      total: shelterTotal
    },
    {
      title: "防災グッズ",
      positiveLabel: "防災グッズを準備している",
      positiveValue: goodsPrepared,
      riskLabel: "準備していない",
      riskValue: goodsNotPrepared,
      conclusion: "防災グッズ未準備の割合が高い",
      total: goodsTotal
    }
  ];

  return (
    <article className="chart-card">
      <div className="chart-card-heading">
        <h3>防災意識</h3>
        <p>避難所の認知と防災グッズの準備状況を比較します。</p>
      </div>
      <div className="preparedness-grid">
        {groups.map((group) => {
          const positivePercent = getPercent(group.positiveValue, group.total);
          const riskPercent = getPercent(group.riskValue, group.total);

          return (
            <div className="preparedness-item" key={group.title}>
              <h4>{group.title}</h4>
              <div className="split-meter" aria-label={`${group.positiveLabel} ${positivePercent}%、${group.riskLabel} ${riskPercent}%`}>
                <span className="meter-positive" style={{ "--meter-size": `${positivePercent}%` } as StyleVars} />
                <span className="meter-risk" style={{ "--meter-size": `${riskPercent}%` } as StyleVars} />
              </div>
              <dl>
                <div>
                  <dt>{group.positiveLabel}</dt>
                  <dd>
                    {group.positiveValue}人・{positivePercent}%
                  </dd>
                </div>
                <div>
                  <dt>{group.riskLabel}</dt>
                  <dd>
                    {group.riskValue}人・{riskPercent}%
                  </dd>
                </div>
              </dl>
              <p className="chart-note">{group.conclusion}</p>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function SatisfactionChart() {
  return (
    <article className="chart-card">
      <div className="chart-card-heading">
        <h3>住みやすさの満足度</h3>
        <p>満足・普通・不満の割合を100%積み上げで表示します。</p>
      </div>
      <div className="stacked-chart" aria-label="住みやすさの満足度の100%積み上げグラフ">
        {statistics.satisfaction.map((row) => (
          <span
            className={`stack-segment satisfaction-${row.label}`}
            key={row.label}
            style={{ "--stack-size": `${row.value}%` } as StyleVars}
            title={`${row.label} ${row.value}%`}
          >
            {row.value >= 10 ? `${row.value}%` : null}
          </span>
        ))}
      </div>
      <div className="satisfaction-summary">
        <strong>満足合計：{positiveSatisfaction}%</strong>
        <strong>不満合計：{negativeSatisfaction}%</strong>
      </div>
      <div className="legend">
        {statistics.satisfaction.map((row) => (
          <span key={row.label}>
            <i className={`legend-dot satisfaction-${row.label}`} aria-hidden="true" />
            <b>{row.label}</b>
            <strong>{row.value}%</strong>
          </span>
        ))}
      </div>
    </article>
  );
}

function IdealCityCard({ item }: { item: (typeof idealCityCards)[number] }) {
  return (
    <article className="ideal-card">
      <span className="icon-badge">{item.icon}</span>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </article>
  );
}

function DisasterGuideCard({ card }: { card: (typeof guideCards)[number] }) {
  return (
    <article className={`guide-card tone-${card.tone}`}>
      <span className="icon-badge">{card.icon}</span>
      <h3>{card.title}</h3>
      <ul>
        {card.items.map((item) => (
          <li key={item}>
            <CheckIcon />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function HomePage() {
  return (
    <main>
      <section id="home" className="page-home">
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
              <ArrowRightIcon className="button-icon" />
            </a>
            <Link className="button accent" href="/shelters">
              <MapPinIcon className="button-icon" />
              近くの避難所を探す
            </Link>
          </div>
        </div>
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
      </section>

      <section id="sdgs" className="page-section section-alt">
        <SectionHeading
          eyebrow="目標11"
          title="SDGs 11とは"
          description="すべての人が安全で住みやすく、持続可能な都市や地域で暮らせることを目指す目標です。"
        />
        <div className="feature-grid">
          {sdgsCards.map((card) => (
            <FeatureCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <section id="interviews" className="page-section">
        <SectionHeading
          eyebrow="声を集める"
          title="インタビュー"
          description="地域住民、学生、専門家の意見から、理想の街づくりに必要な視点を考えます。"
        />
        <div className="interview-grid">
          {interviews.map((interview, index) => (
            <InterviewCard interview={interview} index={index} key={interview.name} />
          ))}
        </div>
      </section>

      <section id="statistics" className="page-section statistics-section">
        <SectionHeading
          eyebrow="アンケート結果"
          title="統計データ"
          description="地域の不安や防災意識を、グラフで分かりやすく表示します。"
          icon={<ChartIcon />}
        />
        <div className="stat-summary-grid" aria-label="統計データの概要">
          {statSummaryCards.map((card) => (
            <StatSummaryCard card={card} key={card.label} />
          ))}
        </div>
        <div className="statistics-grid">
          <HorizontalBarChart title="年齢層" description="回答者の年代構成です。" rows={statistics.ageGroups} unit="人" variant="age" />
          <HorizontalBarChart
            title="地域で不安に感じること"
            description="地域課題として多く挙がった項目です。"
            rows={[...statistics.concerns].sort((a, b) => b.value - a.value)}
            unit="人"
            variant="concerns"
          />
          <PreparednessChart />
          <SatisfactionChart />
        </div>
      </section>

      <section id="ideal-city" className="page-section">
        <SectionHeading
          eyebrow="理想の街"
          title="暮らしを支える要素"
          description="学校、病院、公園、公共交通、再生可能エネルギー、避難所がつながる街を目指します。"
        />
        <div className="ideal-grid">
          {idealCityCards.map((item) => (
            <IdealCityCard item={item} key={item.title} />
          ))}
        </div>
      </section>

      <section id="guide" className="page-section section-alt">
        <SectionHeading
          eyebrow="基本行動"
          title="防災ガイド"
          description="災害ごとの行動を、すぐ確認できるようにまとめました。"
        />
        <p className="guide-notice">災害が発生する前に、避難場所と連絡方法を確認しておきましょう。</p>
        <div className="guide-grid">
          {guideCards.map((card) => (
            <DisasterGuideCard card={card} key={card.title} />
          ))}
        </div>
      </section>

      <section id="contact" className="page-section">
        <SectionHeading
          eyebrow="ご意見"
          title="お問い合わせ"
          description="サイトや街づくりに関する意見を送信できます。"
        />
        <ContactForm />
      </section>
    </main>
  );
}
