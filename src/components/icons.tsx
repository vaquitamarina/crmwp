import * as Ph from "@phosphor-icons/react/ssr";
import type { Icon, IconProps } from "@phosphor-icons/react";
import type { SVGProps } from "react";
import { LOGO_PATHS } from "@/lib/logo-paths";

export type { Icon };

// The app's icon set: Phosphor at its bold weight, exported under the
// semantic names the components already use. Swap a glyph here and it
// changes everywhere. The `/ssr` build has no React context, so these
// also render inside server components.
//
// Decorative by default: hidden from screen readers unless labelled.
function bold(Glyph: Icon): Icon {
  function BoldIcon(props: IconProps) {
    return (
      <Glyph
        weight="bold"
        aria-hidden={props["aria-label"] ? undefined : true}
        {...props}
      />
    );
  }
  return BoldIcon as Icon;
}

export const AlertCircle = /* @__PURE__ */ bold(Ph.WarningCircleIcon);
export const AlertTriangle = /* @__PURE__ */ bold(Ph.WarningIcon);
export const Archive = /* @__PURE__ */ bold(Ph.ArchiveIcon);
export const ArrowDown = /* @__PURE__ */ bold(Ph.ArrowDownIcon);
export const ArrowLeft = /* @__PURE__ */ bold(Ph.ArrowLeftIcon);
export const ArrowRight = /* @__PURE__ */ bold(Ph.ArrowRightIcon);
export const ArrowUp = /* @__PURE__ */ bold(Ph.ArrowUpIcon);
export const BarChart3 = /* @__PURE__ */ bold(Ph.ChartBarIcon);
export const Bell = /* @__PURE__ */ bold(Ph.BellIcon);
export const BellRing = /* @__PURE__ */ bold(Ph.BellRingingIcon);
export const BookOpen = /* @__PURE__ */ bold(Ph.BookOpenIcon);
export const Bot = /* @__PURE__ */ bold(Ph.RobotIcon);
export const Briefcase = /* @__PURE__ */ bold(Ph.BriefcaseIcon);
export const Building2 = /* @__PURE__ */ bold(Ph.BuildingsIcon);
export const Calendar = /* @__PURE__ */ bold(Ph.CalendarBlankIcon);
export const Check = /* @__PURE__ */ bold(Ph.CheckIcon);
export const CheckCheck = /* @__PURE__ */ bold(Ph.ChecksIcon);
export const CheckCircle = /* @__PURE__ */ bold(Ph.CheckCircleIcon);
export const CheckCircle2 = /* @__PURE__ */ bold(Ph.CheckCircleIcon);
export const CheckIcon = /* @__PURE__ */ bold(Ph.CheckIcon);
export const ChevronDown = /* @__PURE__ */ bold(Ph.CaretDownIcon);
export const ChevronDownIcon = /* @__PURE__ */ bold(Ph.CaretDownIcon);
export const ChevronLeft = /* @__PURE__ */ bold(Ph.CaretLeftIcon);
export const ChevronRight = /* @__PURE__ */ bold(Ph.CaretRightIcon);
export const ChevronRightIcon = /* @__PURE__ */ bold(Ph.CaretRightIcon);
export const ChevronUp = /* @__PURE__ */ bold(Ph.CaretUpIcon);
export const ChevronUpIcon = /* @__PURE__ */ bold(Ph.CaretUpIcon);
export const CircleAlert = /* @__PURE__ */ bold(Ph.WarningCircleIcon);
export const CircleCheck = /* @__PURE__ */ bold(Ph.CheckCircleIcon);
export const CircleDot = /* @__PURE__ */ bold(Ph.RadioButtonIcon);
export const CircleSlash = /* @__PURE__ */ bold(Ph.ProhibitIcon);
export const Clock = /* @__PURE__ */ bold(Ph.ClockIcon);
export const Coins = /* @__PURE__ */ bold(Ph.CoinsIcon);
export const Copy = /* @__PURE__ */ bold(Ph.CopyIcon);
export const CornerDownLeft = /* @__PURE__ */ bold(Ph.ArrowElbowDownLeftIcon);
export const CornerDownRight = /* @__PURE__ */ bold(Ph.ArrowElbowDownRightIcon);
export const CornerUpLeft = /* @__PURE__ */ bold(Ph.ArrowBendUpLeftIcon);
export const Crown = /* @__PURE__ */ bold(Ph.CrownIcon);
export const DollarSign = /* @__PURE__ */ bold(Ph.CurrencyDollarIcon);
export const Download = /* @__PURE__ */ bold(Ph.DownloadSimpleIcon);
export const ExternalLink = /* @__PURE__ */ bold(Ph.ArrowSquareOutIcon);
export const Eye = /* @__PURE__ */ bold(Ph.EyeIcon);
export const EyeOff = /* @__PURE__ */ bold(Ph.EyeSlashIcon);
export const FileText = /* @__PURE__ */ bold(Ph.FileTextIcon);
export const Filter = /* @__PURE__ */ bold(Ph.FunnelIcon);
export const Flag = /* @__PURE__ */ bold(Ph.FlagIcon);
export const GitBranch = /* @__PURE__ */ bold(Ph.KanbanIcon);
export const GitFork = /* @__PURE__ */ bold(Ph.GitForkIcon);
export const Globe = /* @__PURE__ */ bold(Ph.GlobeIcon);
export const GripVertical = /* @__PURE__ */ bold(Ph.DotsSixVerticalIcon);
export const Hand = /* @__PURE__ */ bold(Ph.HandIcon);
export const HelpCircle = /* @__PURE__ */ bold(Ph.QuestionIcon);
export const History = /* @__PURE__ */ bold(Ph.ClockCounterClockwiseIcon);
export const Hourglass = /* @__PURE__ */ bold(Ph.HourglassIcon);
export const Image = /* @__PURE__ */ bold(Ph.ImageIcon);
export const ImageIcon = /* @__PURE__ */ bold(Ph.ImageIcon);
export const ImageOff = /* @__PURE__ */ bold(Ph.ImageBrokenIcon);
export const Inbox = /* @__PURE__ */ bold(Ph.TrayIcon);
export const Info = /* @__PURE__ */ bold(Ph.InfoIcon);
export const KeyRound = /* @__PURE__ */ bold(Ph.KeyIcon);
export const LayoutDashboard = /* @__PURE__ */ bold(Ph.SquaresFourIcon);
export const LayoutGrid = /* @__PURE__ */ bold(Ph.SquaresFourIcon);
export const LayoutTemplate = /* @__PURE__ */ bold(Ph.LayoutIcon);
export const List = /* @__PURE__ */ bold(Ph.ListIcon);
export const ListChecks = /* @__PURE__ */ bold(Ph.ListChecksIcon);
export const ListPlus = /* @__PURE__ */ bold(Ph.ListPlusIcon);
export const Loader2 = /* @__PURE__ */ bold(Ph.CircleNotchIcon);
export const LogOut = /* @__PURE__ */ bold(Ph.SignOutIcon);
export const Mail = /* @__PURE__ */ bold(Ph.EnvelopeSimpleIcon);
export const MailX = /* @__PURE__ */ bold(Ph.EnvelopeIcon);
export const MapPin = /* @__PURE__ */ bold(Ph.MapPinIcon);
export const Maximize2 = /* @__PURE__ */ bold(Ph.ArrowsOutIcon);
export const Megaphone = /* @__PURE__ */ bold(Ph.MegaphoneIcon);
export const Menu = /* @__PURE__ */ bold(Ph.ListIcon);
export const MessageCircle = /* @__PURE__ */ bold(Ph.ChatCircleIcon);
export const MessageSquare = /* @__PURE__ */ bold(Ph.ChatIcon);
export const MessageSquareDashed = /* @__PURE__ */ bold(Ph.ChatCenteredDotsIcon);
export const Mic = /* @__PURE__ */ bold(Ph.MicrophoneIcon);
export const Minus = /* @__PURE__ */ bold(Ph.MinusIcon);
export const Moon = /* @__PURE__ */ bold(Ph.MoonIcon);
export const MoreHorizontal = /* @__PURE__ */ bold(Ph.DotsThreeIcon);
export const MoreVertical = /* @__PURE__ */ bold(Ph.DotsThreeVerticalIcon);
export const MousePointerClick = /* @__PURE__ */ bold(Ph.CursorClickIcon);
export const Palette = /* @__PURE__ */ bold(Ph.PaletteIcon);
export const PanelRightClose = /* @__PURE__ */ bold(Ph.SidebarSimpleIcon);
export const PanelRightOpen = /* @__PURE__ */ bold(Ph.SidebarSimpleIcon);
export const Paperclip = /* @__PURE__ */ bold(Ph.PaperclipIcon);
export const PauseCircle = /* @__PURE__ */ bold(Ph.PauseCircleIcon);
export const Pencil = /* @__PURE__ */ bold(Ph.PencilSimpleIcon);
export const PencilLine = /* @__PURE__ */ bold(Ph.PencilSimpleLineIcon);
export const Phone = /* @__PURE__ */ bold(Ph.PhoneIcon);
export const PhoneCall = /* @__PURE__ */ bold(Ph.PhoneCallIcon);
export const PlayCircle = /* @__PURE__ */ bold(Ph.PlayCircleIcon);
export const PlugZap = /* @__PURE__ */ bold(Ph.PlugsConnectedIcon);
export const Plus = /* @__PURE__ */ bold(Ph.PlusIcon);
export const Radio = /* @__PURE__ */ bold(Ph.BroadcastIcon);
export const RefreshCw = /* @__PURE__ */ bold(Ph.ArrowsClockwiseIcon);
export const Reply = /* @__PURE__ */ bold(Ph.ArrowBendUpLeftIcon);
export const RotateCcw = /* @__PURE__ */ bold(Ph.ArrowCounterClockwiseIcon);
export const Save = /* @__PURE__ */ bold(Ph.FloppyDiskIcon);
export const Search = /* @__PURE__ */ bold(Ph.MagnifyingGlassIcon);
export const Send = /* @__PURE__ */ bold(Ph.PaperPlaneTiltIcon);
export const Settings = /* @__PURE__ */ bold(Ph.GearSixIcon);
export const Settings2 = /* @__PURE__ */ bold(Ph.SlidersHorizontalIcon);
export const Shield = /* @__PURE__ */ bold(Ph.ShieldIcon);
export const ShieldCheck = /* @__PURE__ */ bold(Ph.ShieldCheckIcon);
export const SlidersHorizontal = /* @__PURE__ */ bold(Ph.SlidersHorizontalIcon);
export const SmilePlus = /* @__PURE__ */ bold(Ph.SmileyStickerIcon);
export const Sparkles = /* @__PURE__ */ bold(Ph.SparkleIcon);
export const Square = /* @__PURE__ */ bold(Ph.SquareIcon);
export const SquarePen = /* @__PURE__ */ bold(Ph.NotePencilIcon);
export const StickyNote = /* @__PURE__ */ bold(Ph.NoteIcon);
export const Sun = /* @__PURE__ */ bold(Ph.SunIcon);
export const SunMoon = /* @__PURE__ */ bold(Ph.CircleHalfIcon);
export const Tag = /* @__PURE__ */ bold(Ph.TagIcon);
export const TagIcon = /* @__PURE__ */ bold(Ph.TagIcon);
export const Tags = /* @__PURE__ */ bold(Ph.TagIcon);
export const Target = /* @__PURE__ */ bold(Ph.TargetIcon);
export const Timer = /* @__PURE__ */ bold(Ph.TimerIcon);
export const Trash2 = /* @__PURE__ */ bold(Ph.TrashIcon);
export const TrendingUp = /* @__PURE__ */ bold(Ph.TrendUpIcon);
export const TriangleAlert = /* @__PURE__ */ bold(Ph.WarningIcon);
export const Trophy = /* @__PURE__ */ bold(Ph.TrophyIcon);
export const Undo2 = /* @__PURE__ */ bold(Ph.ArrowUUpLeftIcon);
export const Upload = /* @__PURE__ */ bold(Ph.UploadSimpleIcon);
export const User = /* @__PURE__ */ bold(Ph.UserIcon);
export const UserCheck = /* @__PURE__ */ bold(Ph.UserCheckIcon);
export const UserCircle2 = /* @__PURE__ */ bold(Ph.UserCircleIcon);
export const UserCog = /* @__PURE__ */ bold(Ph.UserGearIcon);
export const UserIcon = /* @__PURE__ */ bold(Ph.UserIcon);
export const UserPlus = /* @__PURE__ */ bold(Ph.UserPlusIcon);
export const Users = /* @__PURE__ */ bold(Ph.UsersIcon);
export const UsersRound = /* @__PURE__ */ bold(Ph.UsersThreeIcon);
export const Video = /* @__PURE__ */ bold(Ph.VideoCameraIcon);
export const Webhook = /* @__PURE__ */ bold(Ph.WebhooksLogoIcon);
export const WifiOff = /* @__PURE__ */ bold(Ph.WifiSlashIcon);
export const Workflow = /* @__PURE__ */ bold(Ph.FlowArrowIcon);
export const X = /* @__PURE__ */ bold(Ph.XIcon);
export const XCircle = /* @__PURE__ */ bold(Ph.XCircleIcon);
export const XIcon = /* @__PURE__ */ bold(Ph.XIcon);
export const Zap = /* @__PURE__ */ bold(Ph.LightningIcon);
export const ZoomIn = /* @__PURE__ */ bold(Ph.MagnifyingGlassPlusIcon);
export const ZoomOut = /* @__PURE__ */ bold(Ph.MagnifyingGlassMinusIcon);

// Pixel glyphs from the landing page. Use sparingly: the brand, a
// confirmation and a hand-over. Size them in whole multiples of the
// grid (logo 28×18, the others 9×9) so the pixels stay even.

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width={28} height={18} viewBox="0 0 28 18" fill="currentColor" shapeRendering="crispEdges" aria-hidden {...props}>
      <path d={LOGO_PATHS.body} />
      <path opacity=".45" d={LOGO_PATHS.shade} />
    </svg>
  );
}

export function PixelCheck(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 9 9" fill="currentColor" shapeRendering="crispEdges" aria-hidden {...props}>
      <path d="M1 4h2v1h1v-1h1v-1h1v-1h1v-1h1v2h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1z" />
    </svg>
  );
}

export function PixelArrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width={18} height={18} viewBox="0 0 9 9" fill="currentColor" shapeRendering="crispEdges" aria-hidden {...props}>
      <path d="M1 4h4v-2h1v1h1v1h1v1h-1v1h-1v1h-1v-2h-4z" />
    </svg>
  );
}
