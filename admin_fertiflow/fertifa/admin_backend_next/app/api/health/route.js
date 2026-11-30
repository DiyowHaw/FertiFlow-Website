import { isFirebaseConfigured } from "@/lib/firebase-admin";

export async function GET() {
  return Response.json({
    ok: true,
    service: "fertiflow-admin-api",
    runtime: "nextjs",
    firebaseConfigured: isFirebaseConfigured(),
    time: new Date().toISOString(),
  });
}
