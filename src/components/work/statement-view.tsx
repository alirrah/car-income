import { formatRial } from "@/lib/money";
import type { PersonStatement } from "@/lib/calc/statement";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {
  statement: PersonStatement & { vehicleNames: Record<string, string> };
  userName: string;
  monthLabel: string;
  printMode?: boolean;
};

export function StatementView({
  statement,
  userName,
  monthLabel,
  printMode,
}: Props) {
  return (
    <div className={`space-y-6 ${printMode ? "print-area text-black" : ""}`}>
      <div>
        <h2 className="text-xl font-bold">کارکرد ماهانه — {userName}</h2>
        <p className="text-muted-foreground">{monthLabel}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Summary title="سهم رانندگی" value={statement.driverTotal} />
        <Summary title="سهم مالکیت" value={statement.ownershipTotal} />
        <Summary
          title="خالص انتقال"
          value={statement.transfersIn - statement.transfersOut}
        />
        <Summary title="جمع کل" value={statement.netTotal} highlight />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بارها به‌عنوان راننده</CardTitle>
        </CardHeader>
        <CardContent>
          {statement.driverLoads.length === 0 ? (
            <p className="text-sm text-muted-foreground">باری ثبت نشده است.</p>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>خودرو</TableHead>
                      <TableHead>درآمد ناخالص</TableHead>
                      <TableHead>سهم راننده</TableHead>
                      <TableHead>خالص بار</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statement.driverLoads.map((l) => (
                      <TableRow key={l.loadId}>
                        <TableCell>
                          {statement.vehicleNames[l.vehicleId] ?? l.vehicleId}
                        </TableCell>
                        <TableCell>{formatRial(l.gross)}</TableCell>
                        <TableCell>{formatRial(l.driverShare)}</TableCell>
                        <TableCell>{formatRial(l.loadNet)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="space-y-3 md:hidden">
                {statement.driverLoads.map((l) => (
                  <div key={l.loadId} className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">
                      {statement.vehicleNames[l.vehicleId] ?? l.vehicleId}
                    </p>
                    <p>ناخالص: {formatRial(l.gross)}</p>
                    <p>سهم: {formatRial(l.driverShare)}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">سهم مالکیت خودروها</CardTitle>
        </CardHeader>
        <CardContent>
          {statement.ownership.length === 0 ? (
            <p className="text-sm text-muted-foreground">سهامی در این ماه ندارید.</p>
          ) : (
            <div className="space-y-3">
              {statement.ownership.map((o) => (
                <div key={o.vehicleId} className="rounded-lg border p-3 text-sm">
                  <p className="font-medium">
                    {statement.vehicleNames[o.vehicleId] ?? o.vehicleId}
                  </p>
                  <p>استخر: {formatRial(o.pool)}</p>
                  <p>سهام: {o.sharePercent}٪ = {formatRial(o.ownershipShare)}</p>
                  <p>بازپرداخت هزینه پرداخت‌شده: {formatRial(o.expensesPaid)}</p>
                  <p className="font-medium">جمع: {formatRial(o.total)}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">انتقال‌ها</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>دریافتی: {formatRial(statement.transfersIn)}</p>
          <p>پرداختی: {formatRial(statement.transfersOut)}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Summary({
  title,
  value,
  highlight,
}: {
  title: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <Card className={highlight ? "border-emerald-200 bg-emerald-50/60" : undefined}>
      <CardHeader className="pb-2">
        <p className="text-sm text-muted-foreground">{title}</p>
        <CardTitle className="text-lg">{formatRial(value)}</CardTitle>
      </CardHeader>
    </Card>
  );
}
