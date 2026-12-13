"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "@/components/icons";
import { btn } from "@/components/layout/PageShell";
import { handleLogout } from "@/server/actions/auth.actions";

export default function LogoutButton() {
  const router = useRouter();

  const handleClickLogout = async () => {
    const res = await handleLogout();
    if (res.success) {
      router.push("/login");
      router.refresh();
    } else {
      console.error(res.message);
    }
  };

  return (
    <button type="button" className={btn.ghost} onClick={handleClickLogout}>
      <LogOut className="size-4 text-muted-foreground" />
      Log out
    </button>
  );
}
