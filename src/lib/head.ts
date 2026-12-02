import { SITE_TITLE } from "./site";

export const getFullTitle = (title: string | undefined): string =>
  title === undefined ? SITE_TITLE : `${title} - ${SITE_TITLE}`;

export const getCanonicalUrl = (pathname: string, site: URL | undefined): URL =>
  new URL(pathname.replace(/\.html$/v, "").replace(/\/index$/v, "/"), site);
