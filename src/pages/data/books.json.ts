import { books } from "../../lib/book-content";

export function GET() {
  return new Response(JSON.stringify(books), {
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
