// @/data/navigationItems.js

export const navigationItems = [
  {
    id: "home",
    href: "/",
    label: "ホーム",
    children: [
      {
        href: "/#web",
        label: "Web開発",
      },
      {
        href: "/#print",
        label: "印刷",
      },
      {
        href: "/#movie",
        label: "映像制作",
      },
      {
        href: "/#about",
        label: "私たちについて",
      },
      {
        href: "/#access",
        label: "アクセス",
      },
    ],
  },
  {
    id: "about",
    label: "私たちについて",
    href: "/about",
  },
  {
    id: "blog",
    label: "ブログ",
    href: "/blog",
  },
  {
    id: "privacy",
    label: "プライバシー・ポリシー",
    href: "/privacy",
  },
];

export const utilityItems = [
  {
    id: "privacy",
    type: "modal",
    label: "プライバシー・ポリシー",
    href: "/privacy",
  },
];

export const linkMySites = [
  {
    id: "recruit",
    label: "採用情報",
    href: "/",
  },
  {
    id: "self-publishing",
    label: "自費出版のAsks",
    href: "/",
  },
];