/**
 * Inline stroke icons, matching the prototype's geometry and stroke weights
 * (~1.8–2.2). Kept local rather than pulling an icon package so the shapes stay
 * exactly as designed.
 */
type IconProps = { size?: number; className?: string; style?: React.CSSProperties };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
});

export const GridIcon = ({ size = 16, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <rect x="3" y="3" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="2" />
    <rect x="14" y="3" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="2" />
    <rect x="3" y="14" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="2" />
    <rect x="14" y="14" width="7" height="7" rx="1.6" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const StarIcon = ({ size = 16, style, fill = "none" }: IconProps & { fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} style={style}>
    <path
      d="M12 4.5l2.3 4.7 5.2.8-3.75 3.65.9 5.15L12 16.9l-4.65 2.45.9-5.15L4.5 10l5.2-.8L12 4.5z"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChevronDown = ({ size = 11, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 12 12" style={style}>
    <path
      d="M2 4l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChevronRight = ({ size = 11, style }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 12 12" style={style}>
    <path
      d="M4 2l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.8"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CollapseIcon = ({ size = 17, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M15 5l-7 7 7 7"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M20 5v14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const ImageIcon = ({ size = 17, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="2" />
    <path
      d="M4 16.5 9 12l3 3 3-3.5 5 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="8" cy="8.5" r="1.5" fill="currentColor" />
  </svg>
);

export const EmptyImageIcon = ({ size = 48, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <rect x="3" y="3" width="18" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
    <path
      d="M4 16.5 9 11l3.5 3.5L16 10l4 5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="8.2" cy="7.2" r="1.6" fill="currentColor" />
  </svg>
);

export const FolderIcon = ({ size = 17, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M3 7a2 2 0 012-2h4l2 2.5h8a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const UploadIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M12 15V4m0 0L8 8m4-4 4 4"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 15v3a2 2 0 002 2h10a2 2 0 002-2v-3"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const DownloadIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M12 4v11m0 0l-4-4m4 4l4-4"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 18v1a1 1 0 001 1h12a1 1 0 001-1v-1"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const PersonIcon = ({ size = 12, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth="2.2" />
    <path
      d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const CopyIcon = ({ size = 14, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <rect x="8" y="8" width="12" height="12" rx="2.4" stroke="currentColor" strokeWidth="2" />
    <path
      d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const PencilIcon = ({ size = 12, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const TrashIcon = ({ size = 16, style, stroke = "currentColor" }: IconProps & { stroke?: string }) => (
  <svg {...base(size)} style={style}>
    <path
      d="M5 7h14M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M7 7l1 12a1 1 0 001 1h6a1 1 0 001-1l1-12"
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SearchIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2" />
    <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const MenuIcon = ({ size = 18, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const CheckSquareIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M9 11l2.5 2.5L16 8"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const CheckIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M5 12l4.5 4.5L19 7"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseIcon = ({ size = 16, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const PlusIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 20, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M15 5l-7 7 7 7"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ArrowRightIcon = ({ size = 20, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path
      d="M9 5l7 7-7 7"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LinesIcon = ({ size = 16, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <path d="M5 6h14M5 11h14M5 16h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const ComfyIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <rect x="3" y="3" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
    <rect x="12.5" y="3" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
    <rect x="3" y="12.5" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
    <rect x="12.5" y="12.5" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const CompactIcon = ({ size = 15, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    {[3, 9.5, 16].map((y) =>
      [3, 9.5, 16].map((x) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="5"
          height="5"
          rx="1"
          stroke="currentColor"
          strokeWidth="2"
        />
      )),
    )}
  </svg>
);

export const ToastCheckIcon = ({ size = 16, style }: IconProps) => (
  <svg {...base(size)} style={style}>
    <circle cx="12" cy="12" r="9" stroke="#37dcc8" strokeWidth="2" />
    <path
      d="M8 12l2.5 2.5L16 9"
      stroke="#37dcc8"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
