import { bookIds, getBookManifest } from "../../../../lib/book-content";

export function getStaticPaths() {
  return bookIds.map((bookId) => ({
    params: { bookId }
  }));
}

export function GET({ params }: { params: { bookId: string } }) {
  const manifest = getBookManifest(params.bookId);

  if (!manifest) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
