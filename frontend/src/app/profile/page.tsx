"use client";

import { ProfilePage } from "@/components/pages/profile-page";
import { useAuth } from "@/contexts/auth-context";

export default function Page() {
  const { user } = useAuth();

  return (
    <div className="min-h-dvh bg-white md:bg-[#f5f5f5] md:flex md:items-start md:justify-center md:py-8">
      <div className="w-full md:max-w-[640px] md:bg-white md:rounded-2xl md:shadow-[0_2px_24px_rgba(0,0,0,0.06)] md:min-h-0">
        <ProfilePage
          userPersonas={user?.personas}
        />
      </div>
    </div>
  );
}
