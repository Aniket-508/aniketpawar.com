"use client";

import { IconLogout } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";

interface SignOutButtonProps {
  className?: string;
}

const SignOutButton = ({ className }: SignOutButtonProps) => {
  const router = useRouter();

  return (
    <Button
      className={className}
      onClick={async () => {
        await signOut();
        router.refresh();
      }}
      type="button"
      variant="outline"
    >
      <IconLogout />
      Sign out
    </Button>
  );
};

export { SignOutButton };
