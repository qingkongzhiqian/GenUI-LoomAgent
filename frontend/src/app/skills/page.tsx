import { SkillsPage } from "@/components/pages/skills-page";

export default function Page() {
  return (
    <div className="min-h-dvh bg-white md:bg-[#f5f5f5] md:flex md:justify-center md:py-8">
      <div className="w-full md:max-w-5xl md:bg-white md:rounded-2xl md:shadow-[0_2px_24px_rgba(0,0,0,0.06)] md:min-h-0">
        <SkillsPage userLevel={12} skillPoints={50} />
      </div>
    </div>
  );
}
