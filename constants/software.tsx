import { Icons } from "@/components/icons";
import { SOFTWARE_META } from "@/constants/software-data";
import type { SoftwareMeta } from "@/constants/software-data";

export interface SoftwareItem extends SoftwareMeta {
  icon: React.ReactNode;
}

const SOFTWARE_ICONS: Record<string, React.ReactNode> = {
  Antigravity: <Icons.antigravity />,
  "base-ui": <Icons.baseui />,
  "better-auth": <Icons.betterauth />,
  bettertstack: <Icons.bettertstack />,
  bun: <Icons.bun />,
  capacitor: <Icons.capacitor />,
  claude: <Icons.claude />,
  clerk: <Icons.clerk />,
  codex: <Icons.codex />,
  convex: <Icons.convex />,
  cursor: <Icons.cursor />,
  docker: <Icons.docker />,
  drizzle: <Icons.drizzle />,
  electron: <Icons.electron />,
  expo: <Icons.expo />,
  figma: <Icons.figma />,
  firebase: <Icons.firebase />,
  fumadocs: <Icons.fumadocs />,
  git: <Icons.git />,
  javascript: <Icons.js />,
  mongodb: <Icons.mongodb />,
  motion: <Icons.motion />,
  nextjs: <Icons.nextjs />,
  nodejs: <Icons.nodejs />,
  opencode: <Icons.opencode />,
  paper: <Icons.paper />,
  pencil: <Icons.pencil />,
  pi: <Icons.pi />,
  postgresql: <Icons.postgresql />,
  prisma: <Icons.prisma />,
  python: <Icons.python />,
  radixui: <Icons.radixui />,
  react: <Icons.react />,
  "react-native": <Icons.reactnative />,
  reactdoctor: <Icons.reactdoctor />,
  reactscan: <Icons.reactscan />,
  redis: <Icons.redis />,
  redux: <Icons.redux />,
  "shadcn-ui": <Icons.shadcn />,
  supabase: <Icons.supabase />,
  tailwindcss: <Icons.tailwindcss />,
  tanstack: <Icons.tanstack />,
  tauri: <Icons.tauri />,
  typescript: <Icons.ts />,
  zod: <Icons.zod />,
  zustand: <Icons.zustand />,
};

export const SOFTWARE_ITEMS: SoftwareItem[] = SOFTWARE_META.map((item) => ({
  ...item,
  icon: SOFTWARE_ICONS[item.key],
}));
