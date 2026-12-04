"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createVehicleAction,
  updateVehicleAction,
  type ActionResult,
} from "@/actions/vehicles";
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

type VehicleData = {
  id: string;
  name: string;
  plateNumber: string;
  isActive: boolean;
};

const initial: ActionResult = { ok: false };

export function VehicleFormDialog({
  mode,
  vehicle,
}: {
  mode: "create" | "edit";
  vehicle?: VehicleData;
}) {
  const [open, setOpen] = useState(false);
  const action = mode === "create" ? createVehicleAction : updateVehicleAction;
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
            size="sm"
          />
        }
      >
        {mode === "create" ? "افزودن خودرو" : "ویرایش"}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "افزودن خودرو" : "ویرایش خودرو"}
          </DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {mode === "edit" && (
            <input type="hidden" name="id" value={vehicle?.id} />
          )}
          <div className="space-y-2">
            <Label htmlFor="name">نام</Label>
            <Input id="name" name="name" defaultValue={vehicle?.name} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="plateNumber">شماره پلاک</Label>
            <Input
              id="plateNumber"
              name="plateNumber"
              defaultValue={vehicle?.plateNumber}
              required
              dir="ltr"
              className="text-left"
            />
          </div>
          {mode === "edit" && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                value="true"
                defaultChecked={vehicle?.isActive ?? true}
                className="size-4 rounded border"
              />
              فعال
            </label>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
