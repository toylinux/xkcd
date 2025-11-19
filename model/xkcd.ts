export interface XkcdComic {
  num: number;
  title: string;
  safe_title: string;
  alt: string;
  img: string;
  day: string;
  month: string;
  year: string;
  link?: string;
  transcript?: string;
}

export interface ComicWithLikes extends XkcdComic {
  likes: number;
}