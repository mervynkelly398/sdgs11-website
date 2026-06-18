import Link from "next/link";
import { ArrowRightIcon, ChartIcon, MapPinIcon, UsersIcon } from "../Icons";
import { homeFeatureLinks } from "../../data/homeContent";

const icons = {
  voice: <UsersIcon />,
  data: <ChartIcon />,
  shelter: <MapPinIcon />
};

export default function HomeFeatureLinks() {
  return (
    <section className="home-gateway" aria-labelledby="home-gateway-title">
      <div className="home-gateway-heading">
        <p className="eyebrow">街を知る</p>
        <h2 id="home-gateway-title">街を知ることから、未来は始まる。</h2>
        <p>住民の声、地域のデータ、防災情報。三つの視点から、暮らしやすい街について考えます。</p>
      </div>
      <div className="home-gateway-grid">
        {homeFeatureLinks.map((item) => (
          <Link className={`home-gateway-card tone-${item.tone}`} href={item.href} key={item.title}>
            <span className="gateway-label">{item.label}</span>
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
          </Link>
        ))}
      </div>
    </section>
  );
}
