import { NextResponse, type NextRequest } from "next/server";
import { AdminAuthError, requireSchoolAdminFromRequest } from "@/lib/auth/admin-auth";
import {
  createSignedUploadUrl,
  finalizeSignedUpload,
  uploadSchoolMedia,
} from "@/lib/media/storage-adapter";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ schoolId: string }> }
) {
  try {
    const { schoolId } = await context.params;
    const { schoolId: validSchoolId } = await requireSchoolAdminFromRequest(request, schoolId);

    const contentTypeHeader = request.headers.get("content-type") || "";
    if (contentTypeHeader.includes("application/json")) {
      const body = (await request.json()) as {
        action?: string;
        folder?: string;
        fileName?: string;
        contentType?: string;
        sizeBytes?: number;
        storagePath?: string;
      };

      if (body.action === "prepare") {
        const folder =
          body.folder === "documents" || body.folder === "logos" || body.folder === "videos"
            ? body.folder
            : "images";
        const signed = await createSignedUploadUrl({
          schoolId: validSchoolId,
          folder,
          fileName: String(body.fileName || "upload"),
          contentType: String(body.contentType || ""),
          sizeBytes: Number(body.sizeBytes || 0),
        });
        return NextResponse.json({ ok: true, ...signed });
      }

      if (body.action === "finalize" && typeof body.storagePath === "string") {
        const result = await finalizeSignedUpload({
          schoolId: validSchoolId,
          storagePath: body.storagePath,
        });
        return NextResponse.json({ ok: true, ...result });
      }

      return NextResponse.json({ error: "Invalid upload action" }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder =
      folderRaw === "documents" || folderRaw === "logos" || folderRaw === "videos"
        ? folderRaw
        : "images";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file upload" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const result = await uploadSchoolMedia({
      schoolId: validSchoolId,
      folder,
      fileName: file.name,
      contentType: file.type,
      buffer: Buffer.from(arrayBuffer),
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}
