import { bookIds, getBookSynopsis } from "../../../../lib/book-content";

export function getStaticPaths() {
  return bookIds.map((bookId) => ({
    params: { bookId }
  }));
}

export function GET({ params }: { params: { bookId: string } }) {
  const synopsis = getBookSynopsis(params.bookId);

  if (!synopsis) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(synopsis, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8"
    }
  });
}
