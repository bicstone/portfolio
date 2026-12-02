// CSS の @media と同じ画面幅の区切り。
// CSS 変数は @media の条件に使えないため、各 <style> にも同じ値を直接書いている。
export const MEDIA_MD = "(width >= 40rem)";
export const MEDIA_LG = "(width >= 57.5rem)";

// MEDIA_LG 以上で3列に並べたときの1列の幅(px)。
// tokens.css の (60rem - var(--gutter) * 2) / 3 を切り上げた値。
export const CARD_WIDTH = 302;

// 高解像度の画面向けに、表示幅の2倍の画像も用意する。
export const HIGH_DENSITY = 2;
