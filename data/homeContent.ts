export const homeFeatureLinks = [
  {
    label: "INTERVIEW",
    title: "住民の声",
    description: "学生や地域住民へのインタビューから、街で感じている課題や期待を紹介します。",
    href: "#interviews",
    linkText: "インタビューを見る",
    tone: "voice",
    icon: "voice"
  },
  {
    label: "STATISTICS",
    title: "地域のデータ",
    description: "防災意識や住みやすさに関するアンケート結果を、グラフで分かりやすく確認できます。",
    href: "#statistics",
    linkText: "統計データを見る",
    tone: "data",
    icon: "data"
  },
  {
    label: "DISASTER PREVENTION",
    title: "防災と避難所",
    description: "災害時の行動や備えを確認し、現在地や住所から近くの避難所を探すことができます。",
    href: "/shelters",
    linkText: "避難所を探す",
    tone: "shelter",
    icon: "shelter"
  }
] as const;
