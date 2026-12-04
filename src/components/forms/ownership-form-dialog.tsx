"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { setOwnershipAction, type ActionResult } from "@/actions/vehicles";
import { MONTH_NAMES } from "@/lib/jalali";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const initial: ActionResult = { ok: false };

export function OwnershipFormDialog({
  vehicleId,
  vehicleName,
  users,
  currentYear,
  currentMonth,
  initialShares,
}: {
  vehicleId: string;
  vehicleName: string;
  users: { id: string; name: string }[];
  currentYear: number;
  currentMonth: number;
  initialShares: { userId: string; sharePercent: number }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    setOwnershipAction,
    initial,
  );

  const shareMap = Object.fromEntries(
    initialShares.map((s) => [s.userId, s.sharePercent]),
  );

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message ?? "ذخیره شد");
      setOpen(false);
    } else if (state.message) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        تنظیم سهام
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>سهام مالکین — {vehicleName}</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="vehicleId" value={vehicleId} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>سال شروع اعتبار</Label>
              <Input
                name="effectiveFromYear"
                type="number"
                defaultValue={currentYear}
                required
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label>ماه شروع اعتبار</Label>
              <select
                name="effectiveFromMonth"
                defaultValue={currentMonth}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {MONTH_NAMES.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-3">
            <Label>درصد سهام کاربران (جمع باید ۱۰۰ باشد)</Label>
            {users.map((u) => (
              <div key={u.id} className="flex items-center gap-2">
                <input type="hidden" name="shareUserId" value={u.id} />
                <span className="w-32 shrink-0 text-sm">{u.name}</span>
                <Input
                  name="sharePercent"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  defaultValue={shareMap[u.id] ?? 0}
                  dir="ltr"
                />
              </div>
            ))}
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "در حال ذخیره..." : "ثبت سهام"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
