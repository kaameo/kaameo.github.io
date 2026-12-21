import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { getAllBooks } from "@/lib/books";
import { booksListJsonLd, buildPageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Book",
  ogTitle: `Book | ${site.title}`,
  description: `백엔드 엔지니어 ${site.author}(${site.title})가 읽은 기술 서적과 소프트웨어 공학 책 감상평 목록.`,
  path: "/books/",
});

export default function BooksPage() {
  const books = getAllBooks();

  return (
    <>
      <JsonLd data={booksListJsonLd(books)} />
      <h1 className="page-title">Book</h1>

      <ul className="book-grid">
        {books.map((book) => (
          <li key={book.slug}>
            <Link href={`/books/${book.slug}/`} className="book-card">
              <div className="book-cover">
                <img src={book.cover} alt={`${book.title} 표지`} loading="lazy" />
              </div>
              <span className="book-title">{book.title}</span>
              <span className="book-author">{book.author}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
