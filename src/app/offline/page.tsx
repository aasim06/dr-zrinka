import { OfflineView } from "@/components/pwa/OfflineView";

export const metadata = {
  title: "Offline Reading Mode",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineView />;
}
