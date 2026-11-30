"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/session";
import { NewLoadModal } from "@/features/loads/components/new-load-modal";

/**
 * "Post a load" from anywhere in the shipper portal. Reuses the console's
 * NewLoadModal, which for a shipper posts for themselves (postedVia "app").
 */
export function PostLoadButton() {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <>
      <Button className="rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden />
        <span className="hidden sm:inline">Post a load</span>
        <span className="sm:hidden">Post</span>
      </Button>
      <NewLoadModal open={open} onClose={() => setOpen(false)} user={user} />
    </>
  );
}
