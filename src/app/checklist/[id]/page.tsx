import { useEnvGuard } from "@/shared/guards/useEnvGuard";

export default function Checklist() {
  useEnvGuard('Checklist');
  return null;
}