"use client";

import { useActionState, useEffect, useState } from "react";
import { Permission } from "@prisma/client";
import { toast } from "sonner";
import {
  createUserAction,
  updateUserAction,
  type ActionResult,
} from "@/actions/users";
import { PERMISSION_LABELS, ALL_PERMISSIONS } from "@/lib/permissions-labels";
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

type UserData = {
  id: string;
  name: string;
  username: string;
  driverPercent: number;
  isActive: boolean;
  permissions: Permission[];
};

const initial: ActionResult = { ok: false };

export function UserFormDialog({
  mode,
  user,
}: {
  mode: "create" | "edit";
  user?: UserData;
}) {
  const [open, setOpen] = useState(false);
  const action = mode === "create" ? createUserAction : updateUserAction;
  const [state, formAction, pending] = useActionState(action, initial);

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
      <DialogTrigger
        render={
          <Button
            variant={mode === "create" ? "default" : "outline"}
            size={mode === "create" ? "default" : "sm"}
          />
        }
      >
        {mode === "create" ? "افزودن کاربر" : "ویرایش"}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "افزودن کاربر" : "ویرایش کاربر"}
          </DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {mode === "edit" && <input type="hidden" name="id" value={user?.id} />}
          <div className="space-y-2">
            <Label htmlFor="name">نام</Label>
            <Input id="name" name="name" defaultValue={user?.name} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">نام کاربری</Label>
            <Input
              id="username"
              name="username"
              defaultValue={user?.username}
              required
              dir="ltr"
              className="text-left"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">
              رمز عبور {mode === "edit" && "(خالی = بدون تغییر)"}
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required={mode === "create"}
              dir="ltr"
              className="text-left"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="driverPercent">درصد سهم راننده</Label>
            <Input
              id="driverPercent"
              name="driverPercent"
              type="number"
              step="0.01"
              min="0"
              max="100"
              defaultValue={user?.driverPercent ?? 16}
              required
              dir="ltr"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked={user?.isActive ?? true}
              className="size-4 rounded border"
            />
            فعال
          </label>
          <div className="space-y-2">
            <Label>دسترسی‌ها</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {ALL_PERMISSIONS.map((p) => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="permissions"
                    value={p}
                    defaultChecked={user?.permissions.includes(p)}
                    className="size-4 rounded border"
                  />
                  {PERMISSION_LABELS[p]}
                </label>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
