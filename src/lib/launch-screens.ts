// Launch screens for Slovko installed from Safari (Add to Home Screen): iOS shows the
// picture whose media query matches the device exactly, and a blank page on any other
// device. Portrait only. `npm run app:assets` draws them; the root layout links them.

type Screen = { width: number; height: number; ratio: number };

/** Screen sizes in CSS pixels, newest first: every iPhone since the 8, and iPads since 2017. */
export const launchScreens: Screen[] = [
  { width: 440, height: 956, ratio: 3 }, // iPhone 16 and 17 Pro Max
  { width: 402, height: 874, ratio: 3 }, // iPhone 16 and 17 Pro, 17
  { width: 420, height: 912, ratio: 3 }, // iPhone Air
  { width: 430, height: 932, ratio: 3 }, // iPhone 14 Pro Max, 15 Plus and Pro Max, 16 Plus
  { width: 393, height: 852, ratio: 3 }, // iPhone 14 Pro, 15, 15 Pro, 16
  { width: 428, height: 926, ratio: 3 }, // iPhone 12 and 13 Pro Max, 14 Plus
  { width: 390, height: 844, ratio: 3 }, // iPhone 12, 13, 14, 16e
  { width: 375, height: 812, ratio: 3 }, // iPhone X, XS, 11 Pro, 12 and 13 mini
  { width: 414, height: 896, ratio: 3 }, // iPhone XS Max, 11 Pro Max
  { width: 414, height: 896, ratio: 2 }, // iPhone XR, 11
  { width: 414, height: 736, ratio: 3 }, // iPhone 8 Plus
  { width: 375, height: 667, ratio: 2 }, // iPhone 8, SE (2nd and 3rd)
  { width: 1032, height: 1376, ratio: 2 }, // iPad Pro 13" (M4, M5)
  { width: 1024, height: 1366, ratio: 2 }, // iPad Pro 12.9", iPad Air 13"
  { width: 834, height: 1210, ratio: 2 }, // iPad Pro 11" (M4, M5)
  { width: 834, height: 1194, ratio: 2 }, // iPad Pro 11", iPad Air 11"
  { width: 820, height: 1180, ratio: 2 }, // iPad Air (4th, 5th), iPad (10th, 11th)
  { width: 834, height: 1112, ratio: 2 }, // iPad Air (3rd), iPad Pro 10.5"
  { width: 810, height: 1080, ratio: 2 }, // iPad (7th to 9th)
  { width: 744, height: 1133, ratio: 2 }, // iPad mini (6th, 7th)
  { width: 768, height: 1024, ratio: 2 }, // iPad mini (5th), iPad (6th)
];

/** The picture's size in device pixels, which is also its file name. */
export const launchScreenSize = (s: Screen) => `${s.width * s.ratio}x${s.height * s.ratio}`;

export const launchScreenUrl = (s: Screen) => `/splash/${launchScreenSize(s)}.png`;

export const launchScreenMedia = (s: Screen) =>
  `(device-width: ${s.width}px) and (device-height: ${s.height}px) and (-webkit-device-pixel-ratio: ${s.ratio}) and (orientation: portrait)`;
