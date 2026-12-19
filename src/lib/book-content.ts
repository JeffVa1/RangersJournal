import book1Manifest from "../../content/books/book1/manifest.json";
import book1Synopsis from "../../content/books/book1/synopsis.txt?raw";
import book2Manifest from "../../content/books/book2/manifest.json";
import book2Synopsis from "../../content/books/book2/synopsis.txt?raw";
import book3Manifest from "../../content/books/book3/manifest.json";
import book3Synopsis from "../../content/books/book3/synopsis.txt?raw";
import booksSource from "../../content/books/books.json";

export interface BookEntry {
  id: string;
  title: string;
  volumeLabel?: string;
  background?: string;
  cover?: string;
  frontCover?: string;
  backCover?: string;
  spine?: string;
  manifest: string;
  synopsis: string;
  color?: string;
}

const manifests = {
  book1: book1Manifest,
  book2: book2Manifest,
  book3: book3Manifest
};

const synopses = {
  book1: book1Synopsis,
  book2: book2Synopsis,
  book3: book3Synopsis
};

export const books = booksSource as BookEntry[];

export const bookIds = books.map((book) => book.id);

export const getBookManifest = (bookId: string) =>
  manifests[bookId as keyof typeof manifests];

export const getBookSynopsis = (bookId: string) =>
  synopses[bookId as keyof typeof synopses];
