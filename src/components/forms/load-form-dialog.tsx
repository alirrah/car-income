"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createLoadAction,
  updateLoadAction,
  type ActionResult,
} from "@/actions/loads";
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

type LoadData = {
  id: string;
  vehicleId: string;
  driverId: string;
  date: string;
  weight: number;
  rate: number;
  tip: number;
  waybillCost: number;
  description: string;
};

const initial: ActionResult = { ok: false };

export function LoadFormDialog({
  mode,
  vehicles,
  drivers,
  load,
}: {
  mode: "create" | "edit";
  vehicles: { id: string; label: string }[];
  drivers: { id: string; name: string }[];
  load?: LoadData;
}) {
  const [open, setOpen] = useState(false);
  const action = mode === "create" ? createLoadAction : updateLoadAction;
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
        {mode === "create" ? "افزودن بار" : "ویرایش"}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "افزودن بار" : "ویرایش بار"}
          </DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {mode === "edit" && <input type="hidden" name="id" value={load?.id} />}
          <div className="space-y-2">
            <Label>خودرو</Label>
            <select
              name="vehicleId"
              required
              defaultValue={load?.vehicleId}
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
            <Label>راننده</Label>
            <select
              name="driverId"
              required
              defaultValue={load?.driverId}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">انتخاب کنید</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label>تاریخ</Label>
            <JalaliDateInput name="date" defaultValue={load?.date} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>وزن</Label>
              <Input
                name="weight"
                type="number"
                step="0.001"
                min="0"
                defaultValue={load?.weight}
                required
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label>نرخ (ریال)</Label>
              <Input
                name="rate"
                type="number"
                min="0"
                defaultValue={load?.rate}
                required
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label>انعام (ریال)</Label>
              <Input
                name="tip"
                type="number"
                min="0"
                defaultValue={load?.tip ?? 0}
                dir="ltr"
              />
            </div>
            <div className="space-y-2">
              <Label>بارنامه (ریال)</Label>
              <Input
                name="waybillCost"
                type="number"
                min="0"
                defaultValue={load?.waybillCost ?? 0}
                dir="ltr"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>توضیحات</Label>
            <Textarea
              name="description"
              defaultValue={load?.description}
              rows={2}
            />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "در حال ذخیره..." : "ذخیره"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
