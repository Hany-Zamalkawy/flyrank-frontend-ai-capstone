import { NextResponse } from "next/server";
import { getHealthReport } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await getHealthReport();
  const statusCode = report.status === "ok" ? 200 : 503;
  return NextResponse.json(report, { status: statusCode });
}
