import { pickByUrls } from "./articles";
import { byDateDesc } from "./date";
import { filterByCategory, type Output } from "./outputs";
import { countPastTalks, pickFeaturedTalks, type Talk } from "./talks";

interface HomeSources<T> {
  talks: T[];
  outputs: Output[];
  featuredArticleUrls: string[];
  featuredMediaUrls: string[];
  now: Date;
}

interface HomeContents<T> {
  talkCount: number;
  articleCount: number;
  featuredTalks: T[];
  featuredMedia: Output[];
  featuredArticles: Output[];
}

export const toHomeContents = <
  T extends { data: Pick<Talk, "date" | "featured"> },
>({
  talks,
  outputs,
  featuredArticleUrls,
  featuredMediaUrls,
  now,
}: HomeSources<T>): HomeContents<T> => {
  const articles = filterByCategory(outputs, "articles");
  const media = filterByCategory(outputs, "media");
  return {
    talkCount: countPastTalks(talks, now),
    // プロフィールの記事数には、媒体への寄稿・掲載も含める
    articleCount: articles.length + media.length,
    featuredTalks: pickFeaturedTalks(talks),
    featuredMedia: pickByUrls(featuredMediaUrls, media).toSorted(byDateDesc),
    featuredArticles: pickByUrls(featuredArticleUrls, articles).toSorted(
      byDateDesc,
    ),
  };
};
