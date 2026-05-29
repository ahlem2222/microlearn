import { icons } from "lucide-react";
import type { LucideProps } from "lucide-react";

export interface IconRendererProps extends LucideProps {
  name: string;
}

export function IconRenderer({ name, ...props }: IconRendererProps) {
  // Convert kebab-case (e.g., "play-circle") to PascalCase (e.g., "PlayCircle")
  const pascalName = name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

  // Try to find the icon in lucide-react by name
  let LucideIcon = (icons as any)[pascalName] || (icons as any)[name];
  
  // Fallback
  if (!LucideIcon) {
    LucideIcon = (icons as any)["CircleHelp"] || (icons as any)["HelpCircle"] || (icons as any)["AlertCircle"];
  }

  // Final safety check to prevent React errors
  if (!LucideIcon) {
    return null;
  }

  return <LucideIcon {...props} />;
}
