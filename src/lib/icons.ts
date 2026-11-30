/*
 * アイコンは、Material Symbols（Outlined、ウェイト400、塗りなし）の形状をそのまま使う。
 * デジタル庁デザインシステムのデザインデータ（Figma）も、アイコンの一部にMaterial Symbolsを使っている。
 * https://github.com/google/material-design-icons/tree/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7/symbols/web
 * Apache License 2.0, Copyright Google LLC
 * https://github.com/google/material-design-icons/blob/10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7/LICENSE
 */
export const ICON_PATHS = {
  arrow_downward:
    "M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z",
  desktop_windows:
    "M320-120v-80h80v-80H160q-33 0-56.5-23.5T80-360v-400q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v400q0 33-23.5 56.5T800-280H560v80h80v80H320ZM160-360h640v-400H160v400Zm0 0v-400 400Z",
  person_add:
    "M720-400v-120H600v-80h120v-120h80v120h120v80H800v120h-80Zm-360-80q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM40-160v-112q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v112H40Zm80-80h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0-80Zm0 400Z",
  play_arrow:
    "M320-200v-560l440 280-440 280Zm80-280Zm0 134 210-134-210-134v268Z",
} as const;
