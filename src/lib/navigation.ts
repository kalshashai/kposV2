import {
  ClipboardList,
  HandCoins,
  LayoutDashboard,
  Package2,
  Receipt,
  Settings2,
  Shield,
  SquareTerminal
} from "lucide-react";

export const navigation = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard
  },
  {
    href: "/invoices",
    label: "Invoices",
    icon: Receipt
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Package2
  },
  {
    href: "/pos",
    label: "Touch POS",
    icon: SquareTerminal
  },
  {
    href: "/cash-register",
    label: "Cash Register",
    icon: HandCoins
  },
  {
    href: "/scheduler",
    label: "Scheduler",
    icon: ClipboardList
  },
  {
    href: "/reports",
    label: "Reports & Printer",
    icon: Settings2
  },
  {
    href: "/users",
    label: "Users & Roles",
    icon: Shield
  }
] as const;
