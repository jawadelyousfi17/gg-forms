/**
 * Previous icon set (Phosphor), kept to switch back: copy this file over
 * icons.tsx. Not imported anywhere.
 *
 * Exports keep the names the code already used, so call sites read the same.
 * Add a named export here instead of importing an icon library directly.
 */
import type { ComponentType } from "react";
import {
  User as PhUser,
  ArrowElbowDownLeft,
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  ArrowSquareOut,
  ArrowUp as PhArrowUp,
  ArrowUpRight as PhArrowUpRight,
  Asterisk as PhAsterisk,
  Bell as PhBell,
  Buildings,
  CalendarBlank,
  CaretCircleDown,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  CaretUpDown,
  ChartBar,
  ChartBarHorizontal,
  ChartLineUp,
  PlugsConnected,
  GlobeHemisphereWest,
  ChartDonut,
  Check as PhCheck,
  CheckCircle,
  CheckSquare,
  Checks,
  CircleNotch,
  CirclesFour,
  Clock as PhClock,
  CloudCheck as PhCloudCheck,
  Copy as PhCopy,
  DotsSixVertical,
  DotsThree,
  DownloadSimple,
  Envelope,
  Eye as PhEye,
  EyeSlash,
  FileMagnifyingGlass,
  FileText as PhFileText,
  FloppyDisk,
  Gauge as PhGauge,
  Gear,
  Hash as PhHash,
  ImageSquare,
  Smiley,
  Tray,
  GitBranch,
  ArrowsDownUp,
  FunnelSimple,
  FilePlus as PhFilePlus,
  TextHOne,
  Paragraph,
  SplitVertical,
  Info as PhInfo,
  LinkSimple,
  List,
  ListChecks as PhListChecks,
  Lock as PhLock,
  MagnifyingGlass,
  Moon as PhMoon,
  NotePencil,
  PaperPlaneTilt,
  Pen as PhPen,
  PencilSimple,
  Phone as PhPhone,
  Plus as PhPlus,
  RadioButton,
  Shapes as PhShapes,
  ShareNetwork,
  ShieldCheck as PhShieldCheck,
  SidebarSimple,
  SignOut,
  SortAscending,
  SortDescending,
  Star as PhStar,
  Sun as PhSun,
  TextAlignLeft,
  TextT,
  ThumbsUp as PhThumbsUp,
  Trash as PhTrash,
  UploadSimple,
  UserMinus as PhUserMinus,
  UserPlus as PhUserPlus,
  Users,
  Warning,
  WarningCircle,
  X as PhX,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";
import type { IconProps as PhIconProps } from "@phosphor-icons/react";

export type IconProps = PhIconProps & {
  /** Accepted for compatibility with old call sites; Phosphor uses weights. */
  strokeWidth?: number | string;
};

export type Icon = ComponentType<IconProps>;
/** Kept so existing `icon: LucideIcon` types keep compiling. */
export type LucideIcon = Icon;

function icon(
  Base: ComponentType<PhIconProps>,
  defaultWeight: PhIconProps["weight"] = "regular",
): Icon {
  function PhosphorIcon({ size = 24, weight, ...rest }: IconProps) {
    // Phosphor sets thickness with weights; drop Lucide's strokeWidth.
    const { strokeWidth, ...props } = rest;
    void strokeWidth;
    return (
      <Base
        size={size}
        weight={weight ?? defaultWeight}
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      />
    );
  }
  PhosphorIcon.displayName = `Icon(${Base.displayName ?? "Phosphor"})`;
  return PhosphorIcon;
}

// Arrows and carets
export const ArrowLeft = icon(PhArrowLeft);
export const ArrowRight = icon(PhArrowRight);
export const ArrowUp = icon(PhArrowUp);
export const ArrowUpRight = icon(PhArrowUpRight);
export const CornerDownLeft = icon(ArrowElbowDownLeft);
export const ExternalLink = icon(ArrowSquareOut);
export const ChevronDown = icon(CaretDown, "bold");
export const ChevronDownIcon = ChevronDown;
export const ChevronLeft = icon(CaretLeft, "bold");
export const ChevronLeftIcon = ChevronLeft;
export const ChevronRight = icon(CaretRight, "bold");
export const ChevronRightIcon = ChevronRight;
export const ChevronUpIcon = icon(CaretUp, "bold");
export const ChevronsUpDown = icon(CaretUpDown, "bold");
export const ArrowDownWideNarrow = icon(SortDescending);
export const ArrowUpWideNarrow = icon(SortAscending);

// Status
export const Check = icon(PhCheck, "bold");
export const CheckIcon = Check;
export const CheckCheck = icon(Checks, "bold");
export const CircleCheckIcon = icon(CheckCircle);
export const CircleAlert = icon(WarningCircle);
export const CircleX = icon(XCircle);
export const OctagonXIcon = icon(XCircle);
export const TriangleAlertIcon = icon(Warning);
export const Info = icon(PhInfo);
export const InfoIcon = Info;
export const Loader2 = icon(CircleNotch, "bold");
export const Loader2Icon = Loader2;
export const CloudCheck = icon(PhCloudCheck);
export const X = icon(PhX, "bold");
export const XIcon = X;

// Navigation and layout
export const LayoutGrid = icon(CirclesFour);
export const Menu = icon(List);
export const PanelLeft = icon(SidebarSimple);
export const Settings = icon(Gear);
export const Bell = icon(PhBell);
export const Building2 = icon(Buildings);
export const UsersRound = icon(Users);
export const UserIcon = icon(PhUser);
export const UserPlus = icon(PhUserPlus);
export const UserMinus = icon(PhUserMinus);
export const LogOut = icon(SignOut);
export const Sun = icon(PhSun);
export const Moon = icon(PhMoon);
export const Lock = icon(PhLock);
export const ShieldCheck = icon(PhShieldCheck);
export const BarChart3 = icon(ChartBar);
export const BarsIcon = icon(ChartBarHorizontal);
export const DonutIcon = icon(ChartDonut);
export const StatsIcon = icon(ChartLineUp);
export const PlugIcon = icon(PlugsConnected);
export const GlobeIcon = icon(GlobeHemisphereWest);

// Actions
export const Plus = icon(PhPlus, "bold");
export const Trash = icon(PhTrash);
export const Trash2 = Trash;
export const Copy = icon(PhCopy);
export const Download = icon(DownloadSimple);
export const Upload = icon(UploadSimple);
export const Save = icon(FloppyDisk);
export const Send = icon(PaperPlaneTilt);
export const Share = icon(ShareNetwork);
export const Search = icon(MagnifyingGlass);
export const SearchIcon = Search;
export const Eye = icon(PhEye);
export const EyeOff = icon(EyeSlash);
export const Pen = icon(PhPen);
export const Pencil = icon(PencilSimple);
export const PenBoxIcon = icon(NotePencil);
export const Link = icon(LinkSimple);
export const Ellipsis = icon(DotsThree, "bold");
export const MoreHorizontal = Ellipsis;
export const MoreHorizontalIcon = Ellipsis;
export const GripVertical = icon(DotsSixVertical, "bold");
/** Question handle: three bars, the usual "reorder" sign. */
export const DragHandle = icon(DotsSixVertical, "bold");
export const Shapes = icon(PhShapes);

// Forms and field types
export const FileText = icon(PhFileText);
export const FileQuestion = icon(FileMagnifyingGlass);
export const Type = icon(TextT);
export const AlignLeft = icon(TextAlignLeft);
export const Hash = icon(PhHash);
export const Mail = icon(Envelope);
export const Phone = icon(PhPhone);
export const Calendar = icon(CalendarBlank);
export const Clock = icon(PhClock);
export const SquareChevronDown = icon(CaretCircleDown);
export const CircleDot = icon(RadioButton);
export const ListChecks = icon(PhListChecks);
export const SquareCheckBig = icon(CheckSquare);
export const ThumbsUp = icon(PhThumbsUp);
export const Star = icon(PhStar);
export const Gauge = icon(PhGauge);
export const Asterisk = icon(PhAsterisk, "bold");
export const ImageIcon = icon(ImageSquare);
export const SmileIcon = icon(Smiley);
export const Inbox = icon(Tray);
export const Branch = icon(GitBranch);
export const ArrowUpDown = icon(ArrowsDownUp);
export const Funnel = icon(FunnelSimple);
export const FilePlus = icon(PhFilePlus);
export const Heading = icon(TextHOne);
export const Pilcrow = icon(Paragraph);
export const PageBreak = icon(SplitVertical);
