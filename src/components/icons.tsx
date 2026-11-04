import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

// `size` is in px at the base font size; set in rem so icons scale with the interface.
function svg({ size = 24, ...props }: IconProps) {
  const rem = `${size / 16}rem`;
  return { width: rem, height: rem, viewBox: "0 0 24 24", "aria-hidden": true, ...props };
}

export function FlameIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M12 2c.6 3.2-1 5-2.6 6.8C7.8 10.6 6 12.6 6 15.5A6 6 0 0 0 12 22a6 6 0 0 0 6-6.3c0-2.6-1.3-4.3-2.4-5.6-.2 1.6-.9 2.7-2 3.3.4-3.6-.4-8.7-1.6-11.4Z"
      />
    </svg>
  );
}

// The app's Learn and Profile tabs (app-tab-bar.tsx).
export function HomeIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M11.3 3.3a1 1 0 0 1 1.4 0l8.5 8a1 1 0 0 1-1.4 1.4l-.8-.7V19a2 2 0 0 1-2 2h-3.5v-5.5h-3V21H7a2 2 0 0 1-2-2v-7l-.8.7a1 1 0 0 1-1.4-1.4l8.5-8Z"
      />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path fill="currentColor" d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.5-8 5.5V21h16v-1.5c0-3-3.6-5.5-8-5.5Z" />
    </svg>
  );
}

// Apple's logo, for Sign in with Apple (its guidelines ask for it on the button).
export function AppleIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.2 3.09 3.79 3.04 1.52-.07 2.09-.99 3.93-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.15-1.69 1.63-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.63-2.32-4.39-2.38-2-.16-3.68 1.09-4.61 1.09Zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.67.8-3.54 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.71-.69 3.56-1.7Z"
      />
    </svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path fill="currentColor" d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.5L13.5 2Z" />
    </svg>
  );
}

export function SpeakerIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
      <path fill="currentColor" stroke="none" d="M3 9.5v5h4l5 4.5V5L7 9.5H3Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

export function TurtleIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M4 15c0-4 3.6-7 8-7s8 3 8 7H4Zm16.5-2.5c.9-.4 2-.2 2.5.6.4.6.1 1.4-.6 1.6L20 15l.5-2.5ZM6 15.5h3l-1 3H5.5L6 15.5Zm9 0h3l.5 3H16l-1-3Z"
      />
    </svg>
  );
}

export function MicIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M4 4l16 16" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10H7Zm2 0h6V8a3 3 0 0 0-6 0v2Z"
      />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="m12 2.8 2.8 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17l-5.7 3.1 1.2-6.3L2.9 9.4l6.3-.8L12 2.8Z"
      />
    </svg>
  );
}

// Premium's mark: a mortarboard, with its tassel.
export function MortarboardIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M12 3.5 1 9l11 5.5L23 9 12 3.5ZM5.5 12.2v4.3c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-4.3L12 15.5l-6.5-3.3ZM20.2 9.6h1.2v6.6h-1.2v-6.6ZM19.8 16.2h2l.5 2.8h-3l.5-2.8Z"
      />
    </svg>
  );
}

/** A mock exam: a clipboard with a tick (the path's exam section). */
export function ClipboardIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M9 2.5h6A1.5 1.5 0 0 1 16.5 4v.5h1A2.5 2.5 0 0 1 20 7v12.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5V7a2.5 2.5 0 0 1 2.5-2.5h1V4A1.5 1.5 0 0 1 9 2.5Zm0 1.5v2h6V4H9ZM7.5 6.5h-1a.5.5 0 0 0-.5.5v12.5a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V7a.5.5 0 0 0-.5-.5h-1V7A1.5 1.5 0 0 1 15 8.5H9A1.5 1.5 0 0 1 7.5 7v-.5Zm8.2 4.8a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4 0l-2-2a1 1 0 1 1 1.4-1.4l1.3 1.3 3.3-3.3a1 1 0 0 1 1.4 0Z"
      />
    </svg>
  );
}

// A computer, for what's better on a bigger screen (the mock exams, in the app on a phone).
export function LaptopIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M6 4h12a2 2 0 0 1 2 2v9H4V6a2 2 0 0 1 2-2Zm0 2v7h12V6H6ZM2 16.5h20a.5.5 0 0 1 .5.5 2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2 .5.5 0 0 1 .5-.5Z"
      />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M15.6 3.6a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8L9.2 19.6a2 2 0 0 1-.9.5l-4.1 1a.8.8 0 0 1-1-1l1-4.1c.1-.3.3-.6.5-.9L15.6 3.6Zm-1.4 3.6-8 8-.6 2.6 2.6-.6 8-8-2-2Z"
      />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M4 5.5C4 4.1 5.1 3 6.5 3H11v16H6.5c-.9 0-1.7.3-2.5.8V5.5Zm9-2.5h4.5C18.9 3 20 4.1 20 5.5v14.3c-.8-.5-1.6-.8-2.5-.8H13V3ZM6.5 20.5H11V21H6.5a.5.5 0 0 1 0-.5Zm6.5 0h4.5a.5.5 0 0 1 0 .5H13v-.5Z"
      />
    </svg>
  );
}

/** Word review: one loop running back (counter-clockwise), unlike the two-arrow repeat of review lessons. */
export function RewindIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round">
      <path d="M6.34 6.84A8 8 0 1 0 12 4.5" />
      <path fill="currentColor" stroke="none" d="M8.2 4.5 13.4 1.4v6.2Z" />
    </svg>
  );
}

export function RepeatIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 2.5 20.5 6 17 9.5" />
      <path d="M3.5 11.5V10a4 4 0 0 1 4-4h13" />
      <path d="M7 21.5 3.5 18 7 14.5" />
      <path d="M20.5 12.5V14a4 4 0 0 1-4 4h-13" />
    </svg>
  );
}

/** Stops a text being read aloud. */
export function StopIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <rect fill="currentColor" x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

/** A reading lesson on the path: a page of text. */
/** Listening lessons on the path: an ear. */
export function EarIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 9.5a6 6 0 0 1 12 0c0 2.9-1.6 4.1-2.9 5.3-1 .9-1.4 1.7-1.7 3-.4 1.8-1.7 2.9-3.3 2.9-1.4 0-2.6-.9-3-2.2" />
      <path d="M9.8 9.5a2.7 2.7 0 0 1 5.4 0c0 1.3-.9 1.9-1.7 2.5" />
    </svg>
  );
}

export function TextIcon(props: IconProps) {
  return (
    <svg {...svg(props)}>
      <path
        fill="currentColor"
        d="M6.5 2h8.1c.5 0 1 .2 1.4.6l3.4 3.4c.4.4.6.9.6 1.4V20a2 2 0 0 1-2 2H6.5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.5 8a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Zm0 3.5a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Zm0 3.5a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Zm0-10.5a1 1 0 0 0 0 2h4a1 1 0 1 0 0-2H8Z"
        fillRule="evenodd"
      />
    </svg>
  );
}

/** "Report a problem" on an exercise. */
export function FlagIcon(props: IconProps) {
  return (
    <svg {...svg(props)} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 21.5V3.5" />
      <path d="M5 4h12.5l-3 4.75 3 4.75H5" />
    </svg>
  );
}
