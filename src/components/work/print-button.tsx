"use client";

import { Button } from "@/components/ui/button";

export function PrintButton({ href }: { href: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        window.open(href, "_blank", "noopener,noreferrer");
      }}
    >
      دانلود PDF
    </Button>
  );
}
