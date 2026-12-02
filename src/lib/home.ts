import { pickByUrls } from "./articles";
import { byDateDesc } from "./date";
import { filterByCategory, type Output } from "./outputs";
import { countSpeakerTalks, pickFeaturedTalks, type Talk } from "./talks";

interface HomeSources<T> {
  talks: T[];
  outputs: Output[];
  featuredArticleUrls: string[];
  now: Date;
}

interface HomeContents<T> {
  talkCount: number;
  articleCount: number;
  featuredTalks: T[];
  media: Output[];
  featuredArticles: Output[];
}

export const toHomeContents = <
  T extends { data: Pick<Talk, "role" | "date" | "featured"> },
>({
  talks,
  outputs,
  featuredArticleUrls,
  now,
}: HomeSources<T>): HomeContents<T> => {
  const articles = filterByCategory(outputs, "articles");
  return {
    talkCount: countSpeakerTalks(talks, now),
    articleCount: articles.length,
    featuredTalks: pickFeaturedTalks(talks),
    media: filterByCategory(outputs, "media"),
    featuredArticles: pickByUrls(featuredArticleUrls, articles).toSorted(
      byDateDesc,
    ),
  };
};
