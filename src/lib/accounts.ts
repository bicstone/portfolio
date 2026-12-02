export interface Account {
  service: string;
  handle: string;
  url: string;
}

export const X_ACCOUNT: Account = {
  service: "X",
  handle: "@bicstone_me",
  url: "https://x.com/bicstone_me",
};

export const GITHUB_ACCOUNT: Account = {
  service: "GitHub",
  handle: "@bicstone",
  url: "https://github.com/bicstone",
};

export const ACCOUNTS: Account[] = [
  X_ACCOUNT,
  {
    service: "Instagram",
    handle: "@bicstone_me",
    url: "https://www.instagram.com/bicstone_me",
  },
  {
    service: "Facebook",
    handle: "@oishi.takanori",
    url: "https://www.facebook.com/oishi.takanori",
  },
  {
    service: "LinkedIn",
    handle: "@bicstone",
    url: "https://www.linkedin.com/in/bicstone",
  },
  {
    service: "mixi2",
    handle: "@bicstone",
    url: "https://mixi.social/@bicstone",
  },
  {
    service: "YOUTRUST",
    handle: "@bicstone",
    url: "https://youtrust.jp/users/bicstone",
  },
  { service: "Zenn", handle: "@bicstone", url: "https://zenn.dev/bicstone" },
  {
    service: "Speaker Deck",
    handle: "@bicstone",
    url: "https://speakerdeck.com/bicstone",
  },
  { service: "note", handle: "@bicstone", url: "https://note.com/bicstone" },
  { service: "Qiita", handle: "@bicstone", url: "https://qiita.com/bicstone" },
  GITHUB_ACCOUNT,
  {
    service: "npm",
    handle: "@bicstone",
    url: "https://www.npmjs.com/~bicstone",
  },
  {
    service: "Bluesky",
    handle: "@bicstone.me",
    url: "https://bsky.app/profile/bicstone.me",
  },
  {
    service: "Threads",
    handle: "@bicstone_me",
    url: "https://www.threads.net/@bicstone_me",
  },
  {
    service: "Wantedly",
    handle: "@bicstone",
    url: "https://www.wantedly.com/id/bicstone",
  },
];
