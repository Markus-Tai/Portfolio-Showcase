import { Link } from 'wouter';

export default function NotFound() {
  return (
    <main className="portfolio-shell herbarium grid min-h-[100dvh] place-items-center p-6">
      <div className="project-notes w-full max-w-lg p-8 sm:p-12">
        <h1 className="text-5xl font-bold">Page not found</h1>
        <p className="mt-4 text-xl text-[var(--folio-copy)]">This address does not match a page in the portfolio.</p>
        <div className="herbarium-actions">
          <Link href="/projects" className="herbarium-button">Browse projects</Link>
          <Link href="/" className="herbarium-button herbarium-button-outline">Home</Link>
        </div>
      </div>
    </main>
  );
}
