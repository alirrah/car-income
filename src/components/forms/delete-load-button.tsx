"use client";

import { toast } from "sonner";
import { deleteLoadAction } from "@/actions/loads";
import { Button } from "@/components/ui/button";

export function DeleteLoadButton({ id }: { id: string }) {
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      onClick={async () => {
        if (!confirm("این بار حذف شود؟")) return;
        const res = await deleteLoadAction(id);
        if (res.ok) toast.success(res.message);
        else toast.error(res.message ?? "خطا");
      }}
    >
      حذف
    </Button>
  );
}
