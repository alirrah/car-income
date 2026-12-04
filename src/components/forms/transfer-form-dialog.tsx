"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { createTransferAction, type ActionResult } from "@/actions/expenses";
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

export function TransferFormDialog({
  users,
}: {
  users: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    createTransferAction,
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
        افزودن انتقال
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>انتقال مبلغ</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label>از</Label>
            <select
              name="fromUserId"
              required
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">انتخاب کنید</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>به</Label>
            <select
              name="toUserId"
              required
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">انتخاب کنید</option>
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
