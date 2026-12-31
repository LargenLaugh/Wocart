import { fileURLToPath } from "node:url";
import { Mail } from "lucide-react";
import { defineDashboardExtension } from "@wocart/extension/dashboard";
import { passport, zh } from "./passport";

const path = "/ext/omnisend";
const permission = "omnisend:manage";

export default defineDashboardExtension({
  passport,
  pages: [{ path, component: fileURLToPath(new URL("./Omnisend.tsx", import.meta.url)), frame: "dashboard", permission }],
  links: [{ href: path, label: zh("Omnisend"), icon: Mail, permission }],
});
