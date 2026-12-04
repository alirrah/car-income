"use client";

import { toast } from "sonner";
import {
  deleteTransferAction,
  deleteVehicleExpenseAction,
} from "@/actions/expenses";
import { Button } from "@/components/ui/button";

export function DeleteExpenseButton({
  type,
  id,
}: {
  type: "vehicle" | "transfer";
  id: string;
}) {
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      onClick={async () => {
        if (!confirm("حذف شود؟")) return;
        const res =
          type === "vehicle"
            ? await deleteVehicleExpenseAction(id)
            : await deleteTransferAction(id);
        if (res.ok) toast.success(res.message);
        else toast.error(res.message ?? "خطا");
      }}
    >
      حذف
    </Button>
  );
}
