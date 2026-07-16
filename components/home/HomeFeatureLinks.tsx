import Link from "next/link";
import { ArrowRightIcon, ChartIcon, MapPinIcon } from "../Icons";
import { homeFeatureLinks } from "../../data/homeContent";

const icons = {
  data: <ChartIcon />,
  shelter: <MapPinIcon />
};

export default function HomeFeatureLinks() {
  return (
    <section id="overview" className="home-gateway" aria-labelledby="home-gateway-title">
      <div className="home-gateway-heading">
        <p className="eyebrow">このサイトでできること</p>
        <h2 id="home-gateway-title">読むだけで終わらせない、二つの入口。</h2>
        <p>調査で課題を知り、自分の生活圏で避難場所を確かめる。学びと行動を一つの流れにしました。</p>
      </div>
      <div className="home-gateway-grid">
        {homeFeatureLinks.map((item) => (
          <Link className={`home-gateway-card tone-${item.tone}`} href={item.href} key={item.title}>
            <span className="gateway-icon" aria-hidden="true">
              {icons[item.icon]}
            </span>
            <span className="gateway-body">
              <strong>{item.title}</strong>
              <span>{item.description}</span>
              <span className="gateway-link">
                {item.linkText}
                <ArrowRightIcon />
              </span>
            </span>
            <span className="gateway-illustration" aria-hidden="true">
              {item.icon === "data" ? (
                <span className="gateway-chart"><i /><i /><i /><i /><i /><i /></span>
              ) : (
                <span className="gateway-mini-map"><i>京都</i><i>神戸</i><i>大阪</i></span>
              )}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
