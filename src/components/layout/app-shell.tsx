"use client";

import { useState } from "react";
import { Menu, Truck } from "lucide-react";
import { Permission } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { logoutAction } from "@/actions/auth";

export function AppShell({
  userName,
  permissions,
  children,
}: {
  userName: string;
  permissions: Permission[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-64 border-l border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="flex items-center gap-2 border-b border-sidebar-border px-4 py-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Truck className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">درآمد خودروها</p>
            <p className="text-xs text-muted-foreground">{userName}</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav permissions={permissions} />
        </div>
        <div className="border-t border-sidebar-border p-3">
          <form action={logoutAction}>
            <Button type="submit" variant="outline" className="w-full">
              خروج
            </Button>
          </form>
        </div>
      </aside>

      <div className="md:pr-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <Button variant="outline" size="icon" aria-label="منو" />
                }
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0">
                <SheetHeader className="border-b px-4 py-4 text-right">
                  <SheetTitle>منو</SheetTitle>
                </SheetHeader>
                <SidebarNav
                  permissions={permissions}
                  onNavigate={() => setOpen(false)}
                />
                <div className="border-t p-3">
                  <form action={logoutAction}>
                    <Button type="submit" variant="outline" className="w-full">
                      خروج
                    </Button>
                  </form>
                </div>
              </SheetContent>
            </Sheet>
            <span className="font-semibold">درآمد خودروها</span>
          </div>
          <p className="hidden text-sm text-muted-foreground md:block">
            مدیریت کارکرد، بار و هزینه‌ها
          </p>
          <p className="text-sm md:hidden">{userName}</p>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
