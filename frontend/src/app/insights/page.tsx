import { InsightsPage } from "@/components/pages/insights-page";

export default function Page() {
  return (
    <div className="min-h-dvh bg-white md:bg-[#f5f5f5] md:flex md:justify-center md:py-8">
      <div className="w-full md:max-w-3xl md:bg-white md:rounded-2xl md:shadow-[0_2px_24px_rgba(0,0,0,0.06)] md:min-h-0">
        <InsightsPage />
      </div>
    </div>
  );
}
