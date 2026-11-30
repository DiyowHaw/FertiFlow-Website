import { requireAdmin } from "@/lib/auth";
import { handleRouteError } from "@/lib/http";
import { formatFeedback, getFeedbackDocs } from "@/lib/feedback";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const docs = await getFeedbackDocs();
    return Response.json({ messages: docs.map(formatFeedback) });
  } catch (error) {
    return handleRouteError(error);
  }
}
