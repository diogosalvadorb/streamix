import { getClipDownload } from "@/data/clips";
import { clipFilename } from "@/lib/clips";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return Response.json(
      { error: "Abra o download pelo Streamix." },
      { status: 403 },
    );
  try {
    const { clip, url } = await getClipDownload((await params).id);
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok || !response.body) throw new Error("Falha na mídia");
    return new Response(response.body, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${clipFilename(clip)}.mp4"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return Response.json(
      {
        error:
          "Download indisponível. Configure um token Twitch válido com editor:manage:clips ou channel:manage:clips e acesso de dono/editor ao canal.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }
}
