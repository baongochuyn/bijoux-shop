/**
 * Fine line-icon set for the back-office — thin single-weight strokes,
 * monochrome (currentColor), in the restrained style of luxury maisons.
 * Usage: <Icon name="dashboard" size={18} />
 */
const PATHS = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="4.5" rx="1" />
      <rect x="13.5" y="11" width="7" height="9.5" rx="1" />
      <rect x="3.5" y="13" width="7" height="7.5" rx="1" />
    </>
  ),
  gem: (
    <>
      <path d="M6 3.5h12l3 5.2L12 20.5 3 8.7z" />
      <path d="M3 8.7h18" />
      <path d="M8.4 3.5 6.6 8.7 12 20.5" />
      <path d="M15.6 3.5 17.4 8.7 12 20.5" />
    </>
  ),
  bag: (
    <>
      <path d="M5.5 7.5h13l-1 13H6.5l-1-13z" />
      <path d="M9 7.5V6a3 3 0 0 1 6 0v1.5" />
    </>
  ),
  clients: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.4 20a5.6 5.6 0 0 1 11.2 0" />
      <path d="M15.8 5.3a3.2 3.2 0 0 1 0 5.5" />
      <path d="M17.6 20a5.6 5.6 0 0 0-3-4.9" />
    </>
  ),
  tag: (
    <>
      <path d="M3 3.5h7.2L21 14.3l-6.7 6.7L3.5 10.2V3.5z" />
      <circle cx="7.3" cy="7.3" r="1.3" />
    </>
  ),
  star: <path d="M12 3.6l2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.8l5.8-.9z" />,
  truck: (
    <>
      <path d="M2.5 6h10.5v10.5H2.5z" />
      <path d="M13 9.2h3.8l3.2 3.2v4.1H13z" />
      <circle cx="6.3" cy="18" r="1.7" />
      <circle cx="16.8" cy="18" r="1.7" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M2.5 9.5h19" />
      <path d="M6 15h4" />
    </>
  ),
  chart: (
    <>
      <path d="M3.5 20.5h17" />
      <path d="M6.5 20.5V11" />
      <path d="M12 20.5V5.5" />
      <path d="M17.5 20.5v-6.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 2.8v5.2c0 4.8-3.3 7.7-7 9.5-3.7-1.8-7-4.7-7-9.5V5.8z" />
      <path d="M9 11.8l2.1 2.1 3.9-4" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7.5h9" />
      <path d="M17 7.5h3" />
      <circle cx="15" cy="7.5" r="2" />
      <path d="M4 16.5h3" />
      <path d="M11 16.5h9" />
      <circle cx="9" cy="16.5" r="2" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.6" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.7" />
      <path d="M4 17.5l4.8-4 3.4 2.6 3-2 4.8 3.4" />
    </>
  ),
  check: <path d="M5 12.5l4.2 4.3L19 6.5" />,
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  logout: (
    <>
      <path d="M14 4.5h4.5v15H14" />
      <path d="M11 12H3.5" />
      <path d="M6.5 8.5 3 12l3.5 3.5" />
    </>
  ),
  back: <path d="M14.5 6l-6 6 6 6" />,
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  edit: (
    <>
      <path d="M4 20h4.2L19 9.2 14.8 5 4 15.8V20z" />
      <path d="M13.5 6.3l4.2 4.2" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9.5 7V5h5v2" />
      <path d="M6 7l1 13h10l1-13" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  alert: (
    <>
      <path d="M12 4.5l8.5 15H3.5z" />
      <path d="M12 10v4.2" />
      <path d="M12 17h.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.2l3.2 2" />
    </>
  ),
};

export function Icon({ name, size = 18, strokeWidth = 1.5, className, style }) {
  const paths = PATHS[name];
  if (!paths) return null;
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths}
    </svg>
  );
}
