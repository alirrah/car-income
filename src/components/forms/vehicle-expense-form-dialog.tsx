"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createVehicleExpenseAction,
  type ActionResult,
} from "@/actions/expenses";
import { JalaliDateInput } from "@/components/forms/jalali-date-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const initial: ActionResult = { ok: false };

export function VehicleExpenseFormDialog({
  vehicles,
  users,
}: {
  vehicles: { id: string; label: string }[];
  users: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    createVehicleExpenseAction,
    initial,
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
      <DialogTrigger render={<Button size="sm" />}>
        افزودن هزینه خودرو
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>هزینه خودرو</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label>خودرو</Label>
            <select
              name="vehicleId"
              required
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">انتخاب کنید</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>پرداخت‌کننده (اختیاری)</Label>
            <select
              name="paidById"
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              defaultValue=""
            >
              <option value="">بدون پرداخت‌کننده مشخص</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>مبلغ (ریال)</Label>
            <Input name="amount" type="number" min="1" required dir="ltr" />
          </div>
          <div className="space-y-2">
            <Label>تاریخ</Label>
            <JalaliDateInput name="date" required />
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea name="description" rows={2} />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
