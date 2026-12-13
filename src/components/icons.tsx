/**
 * The app's only icon source: Lucide icons.
 *
 * Exports keep the names the code already used, so call sites read the same.
 * Add a named export here instead of importing an icon library directly.
 * The previous Phosphor set is in icons.phosphor.tsx.
 */
import type { ComponentType } from "react";
import {
  AlignLeft as LuAlignLeft,
  ArrowDownWideNarrow as LuArrowDownWideNarrow,
  ArrowLeft as LuArrowLeft,
  ArrowRight as LuArrowRight,
  ArrowUp as LuArrowUp,
  ArrowUpDown as LuArrowUpDown,
  ArrowUpRight as LuArrowUpRight,
  ArrowUpWideNarrow as LuArrowUpWideNarrow,
  Asterisk as LuAsterisk,
  Bell as LuBell,
  Building2 as LuBuilding2,
  Calendar as LuCalendar,
  ChartBar,
  ChartColumn,
  ChartLine,
  ChartPie,
  Check as LuCheck,
  CheckCheck as LuCheckCheck,
  ChevronDown as LuChevronDown,
  ChevronLeft as LuChevronLeft,
  ChevronRight as LuChevronRight,
  ChevronUp as LuChevronUp,
  ChevronsUpDown as LuChevronsUpDown,
  CircleAlert as LuCircleAlert,
  CircleCheck,
  CircleDot as LuCircleDot,
  CircleX as LuCircleX,
  Clock as LuClock,
  CloudCheck as LuCloudCheck,
  Copy as LuCopy,
  CornerDownLeft as LuCornerDownLeft,
  Download as LuDownload,
  Ellipsis as LuEllipsis,
  ExternalLink as LuExternalLink,
  Eye as LuEye,
  EyeOff as LuEyeOff,
  FilePlus as LuFilePlus,
  FileQuestionMark,
  FileText as LuFileText,
  Funnel as LuFunnel,
  Gauge as LuGauge,
  GitBranch,
  Globe,
  GripVertical as LuGripVertical,
  Hash as LuHash,
  Heading1,
  Image,
  Inbox as LuInbox,
  Info as LuInfo,
  LayoutGrid as LuLayoutGrid,
  Link as LuLink,
  ListChecks as LuListChecks,
  LoaderCircle,
  Lock as LuLock,
  LogOut as LuLogOut,
  Mail as LuMail,
  Menu as LuMenu,
  Moon as LuMoon,
  OctagonX,
  PanelLeft as LuPanelLeft,
  Pen as LuPen,
  Pencil as LuPencil,
  Phone as LuPhone,
  Pilcrow as LuPilcrow,
  Plug,
  Plus as LuPlus,
  Save as LuSave,
  Search as LuSearch,
  Send as LuSend,
  SeparatorHorizontal,
  Settings as LuSettings,
  Shapes as LuShapes,
  Share2,
  ShieldCheck as LuShieldCheck,
  Smile,
  SquareCheckBig as LuSquareCheckBig,
  SquareChevronDown as LuSquareChevronDown,
  SquarePen,
  Star as LuStar,
  Sun as LuSun,
  ThumbsUp as LuThumbsUp,
  Trash2 as LuTrash2,
  TriangleAlert,
  Type as LuType,
  Upload as LuUpload,
  User as LuUser,
  UserMinus as LuUserMinus,
  UserPlus as LuUserPlus,
  UsersRound as LuUsersRound,
  X as LuX,
  type LucideProps,
} from "lucide-react";

type Weight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

export type IconProps = LucideProps & {
  /** Kept from the Phosphor set: "bold" draws thicker, "fill" fills the shape. */
  weight?: Weight;
};

export type Icon = ComponentType<IconProps>;

/** Kept so existing `icon: LucideIcon` types keep compiling. */
export type LucideIcon = Icon;

const STROKE: Record<Weight, number> = {
  thin: 1.25,
  light: 1.5,
  regular: 1.75,
  bold: 2.25,
  fill: 1.75,
  duotone: 1.75,
};

function icon(Base: ComponentType<LucideProps>, defaultWeight: Weight = "regular"): Icon {
  function LucideIconWrapper({ weight, strokeWidth, fill, ...props }: IconProps) {
    const w = weight ?? defaultWeight;
    return (
      <Base
        strokeWidth={strokeWidth ?? STROKE[w]}
        fill={w === "fill" ? "currentColor" : (fill ?? "none")}
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      />
    );
  }
  LucideIconWrapper.displayName = `Icon(${Base.displayName ?? "Lucide"})`;
  return LucideIconWrapper;
}

// Arrows and carets
export const ArrowLeft = icon(LuArrowLeft);
export const ArrowRight = icon(LuArrowRight);
export const ArrowUp = icon(LuArrowUp);
export const ArrowUpRight = icon(LuArrowUpRight);
export const CornerDownLeft = icon(LuCornerDownLeft);
export const ExternalLink = icon(LuExternalLink);
export const ChevronDown = icon(LuChevronDown, "bold");
export const ChevronDownIcon = ChevronDown;
export const ChevronLeft = icon(LuChevronLeft, "bold");
export const ChevronLeftIcon = ChevronLeft;
export const ChevronRight = icon(LuChevronRight, "bold");
export const ChevronRightIcon = ChevronRight;
export const ChevronUpIcon = icon(LuChevronUp, "bold");
export const ChevronsUpDown = icon(LuChevronsUpDown, "bold");
export const ArrowDownWideNarrow = icon(LuArrowDownWideNarrow);
export const ArrowUpWideNarrow = icon(LuArrowUpWideNarrow);

// Status
export const Check = icon(LuCheck, "bold");
export const CheckIcon = Check;
export const CheckCheck = icon(LuCheckCheck, "bold");
export const CircleCheckIcon = icon(CircleCheck);
export const CircleAlert = icon(LuCircleAlert);
export const CircleX = icon(LuCircleX);
export const OctagonXIcon = icon(OctagonX);
export const TriangleAlertIcon = icon(TriangleAlert);
export const Info = icon(LuInfo);
export const InfoIcon = Info;
export const Loader2 = icon(LoaderCircle, "bold");
export const Loader2Icon = Loader2;
export const CloudCheck = icon(LuCloudCheck);
export const X = icon(LuX, "bold");
export const XIcon = X;

// Navigation and layout
export const LayoutGrid = icon(LuLayoutGrid);
export const Menu = icon(LuMenu);
export const PanelLeft = icon(LuPanelLeft);
export const Settings = icon(LuSettings);
export const Bell = icon(LuBell);
export const Building2 = icon(LuBuilding2);
export const UsersRound = icon(LuUsersRound);
export const UserIcon = icon(LuUser);
export const UserPlus = icon(LuUserPlus);
export const UserMinus = icon(LuUserMinus);
export const LogOut = icon(LuLogOut);
export const Sun = icon(LuSun);
export const Moon = icon(LuMoon);
export const Lock = icon(LuLock);
export const ShieldCheck = icon(LuShieldCheck);
export const BarChart3 = icon(ChartColumn);
export const BarsIcon = icon(ChartBar);
export const DonutIcon = icon(ChartPie);
export const StatsIcon = icon(ChartLine);
export const PlugIcon = icon(Plug);
export const GlobeIcon = icon(Globe);

// Actions
export const Plus = icon(LuPlus, "bold");
export const Trash = icon(LuTrash2);
export const Trash2 = Trash;
export const Copy = icon(LuCopy);
export const Download = icon(LuDownload);
export const Upload = icon(LuUpload);
export const Save = icon(LuSave);
export const Send = icon(LuSend);
export const Share = icon(Share2);
export const Search = icon(LuSearch);
export const SearchIcon = Search;
export const Eye = icon(LuEye);
export const EyeOff = icon(LuEyeOff);
export const Pen = icon(LuPen);
export const Pencil = icon(LuPencil);
export const PenBoxIcon = icon(SquarePen);
export const Link = icon(LuLink);
export const Ellipsis = icon(LuEllipsis, "bold");
export const MoreHorizontal = Ellipsis;
export const MoreHorizontalIcon = Ellipsis;
export const GripVertical = icon(LuGripVertical);
/** Question handle: the usual "drag me" grip. */
export const DragHandle = icon(LuGripVertical);
export const Shapes = icon(LuShapes);

// Forms and field types
export const FileText = icon(LuFileText);
export const FileQuestion = icon(FileQuestionMark);
export const Type = icon(LuType);
export const AlignLeft = icon(LuAlignLeft);
export const Hash = icon(LuHash);
export const Mail = icon(LuMail);
export const Phone = icon(LuPhone);
export const Calendar = icon(LuCalendar);
export const Clock = icon(LuClock);
export const SquareChevronDown = icon(LuSquareChevronDown);
export const CircleDot = icon(LuCircleDot);
export const ListChecks = icon(LuListChecks);
export const SquareCheckBig = icon(LuSquareCheckBig);
export const ThumbsUp = icon(LuThumbsUp);
export const Star = icon(LuStar);
export const Gauge = icon(LuGauge);
export const Asterisk = icon(LuAsterisk, "bold");
export const ImageIcon = icon(Image);
export const SmileIcon = icon(Smile);
export const Inbox = icon(LuInbox);
export const Branch = icon(GitBranch);
export const ArrowUpDown = icon(LuArrowUpDown);
export const Funnel = icon(LuFunnel);
export const FilePlus = icon(LuFilePlus);
export const Heading = icon(Heading1);
export const Pilcrow = icon(LuPilcrow);
export const PageBreak = icon(SeparatorHorizontal);

// Solid icons for the top navigation bar (Phosphor "fill" weight; Lucide
// has no solid style).
import type { IconProps as PhIconProps } from "@phosphor-icons/react";
import {
  ArrowSquareOut as PhArrowSquareOut,
  ArrowUUpLeft as PhArrowUUpLeft,
  ArrowUUpRight as PhArrowUUpRight,
  Bell as PhBell,
  PaintBrushBroad as PhPaintBrushBroad,
  Export as PhExport,
  Trash as PhTrash,
  Fire as PhFire,
  ChartPie as PhChartPie,
  Lightning as PhLightning,
  MonitorPlay as PhMonitorPlay,
  ArrowLeft as PhArrowLeft,
  LockSimple as PhLockSimple,
  ShieldCheck as PhShieldCheck,
  DownloadSimple as PhDownloadSimple,
  Pulse as PhPulse,
  CaretDown as PhCaretDown,
  FilePlus as PhFilePlus,
  FileArrowUp as PhFileArrowUp,
  Folder as PhFolder,
  GearSix as PhGearSix,
  Moon as PhMoon,
  PlusCircle as PhPlusCircle,
  DoorOpen as PhDoorOpen,
  Sun as PhSun,
  SidebarSimple as PhSidebarSimple,
  ChartBar as PhChartBar,
  ChartLineUp as PhChartLineUp,
  CheckCircle as PhCheckCircle,
  DotsThree as PhDotsThree,
  Eye as PhEye,
  FileText as PhFileText,
  LinkSimple as PhLinkSimple,
  PencilSimple as PhPencilSimple,
  Tray as PhTray,
  User as PhUser,
  Users as PhUsers,
} from "@phosphor-icons/react/dist/ssr";

function phosphor(
  Base: ComponentType<PhIconProps>,
  weight: PhIconProps["weight"],
): Icon {
  function PhosphorIcon({ size = 24, className, style, ...rest }: IconProps) {
    return (
      <Base
        weight={weight}
        size={size}
        className={className}
        style={style}
        aria-hidden={rest["aria-label"] ? undefined : true}
        aria-label={rest["aria-label"]}
      />
    );
  }
  PhosphorIcon.displayName = `Phosphor(${Base.displayName ?? "Icon"})`;
  return PhosphorIcon;
}
const solid = (Base: ComponentType<PhIconProps>) => phosphor(Base, "fill");

// Navigation tabs: the same icons, solid.
const tabIcon = (Base: ComponentType<PhIconProps>) => phosphor(Base, "fill");
export const TabForms = tabIcon(PhFileText);
export const TabBack = phosphor(PhArrowLeft, "bold");
export const TabBuilder = tabIcon(PhPencilSimple);
export const TabSubmissions = tabIcon(PhTray);
export const TabInsights = tabIcon(PhChartPie);
export const TabStats = tabIcon(PhChartLineUp);
export const TabIntegrations = tabIcon(PhLightning);
export const TabStyle = tabIcon(PhPaintBrushBroad);
export const TabPreview = tabIcon(PhMonitorPlay);
export const TabMembers = tabIcon(PhUsers);
export const TabNotifications = tabIcon(PhBell);

export const PopularIcon = solid(PhFire);
export const NavForms = solid(PhFileText);
export const NavBuilder = solid(PhPencilSimple);
export const NavSubmissions = solid(PhTray);
export const NavInsights = solid(PhChartBar);
export const NavStats = solid(PhChartLineUp);
export const NavIntegrations = solid(PhLightning);
export const NavPreview = solid(PhMonitorPlay);
export const NavMembers = solid(PhUsers);
export const NavUser = solid(PhUser);
export const NavWorkspaces = solid(PhFolder);
export const NavSettings = solid(PhGearSix);
export const NavMoon = solid(PhMoon);
export const NavSun = solid(PhSun);
export const NavLogOut = solid(PhDoorOpen);
export const NavNew = solid(PhPlusCircle);
export const NavSidebar = solid(PhSidebarSimple);
export const MenuBlankForm = solid(PhFilePlus);
export const MenuImport = solid(PhFileArrowUp);
export const CaretDownBold = phosphor(PhCaretDown, "bold");
export const NavNotifications = solid(PhBell);
export const LandLink = solid(PhLinkSimple);
export const LandLock = solid(PhLockSimple);
export const LandShield = solid(PhShieldCheck);
export const LandExport = solid(PhDownloadSimple);
export const LandPulse = solid(PhPulse);
export const NavSaved = solid(PhCheckCircle);

// Form card hover actions: Phosphor at regular weight, as in elite-1337.
export const UndoIcon = phosphor(PhArrowUUpLeft, "bold");
export const RedoIcon = phosphor(PhArrowUUpRight, "bold");
export const RowEdit = phosphor(PhPencilSimple, "regular");
export const RowSubmissions = phosphor(PhTray, "regular");
export const RowInsights = phosphor(PhChartBar, "regular");
export const RowPreview = phosphor(PhEye, "regular");
export const RowOpen = phosphor(PhArrowSquareOut, "regular");
export const RowLink = phosphor(PhLinkSimple, "regular");
export const RowMore = phosphor(PhDotsThree, "bold");
export const RowExport = phosphor(PhExport, "regular");
export const RowImport = phosphor(PhFileArrowUp, "regular");
export const RowTrash = phosphor(PhTrash, "regular");
