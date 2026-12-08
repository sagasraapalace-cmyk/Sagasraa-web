import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center"
    >
      <p className="eyebrow-label">404</p>
      <h1 className="mt-3 font-display text-5xl font-medium text-charcoal">
        Page not found
      </h1>
      <p className="mt-4 max-w-md font-sans text-base text-graphite">
        The page you were looking for could not be found. Return to the Sagasraa
        homepage to explore our banquet hall and guest rooms.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-control bg-bronze px-6 text-sm font-semibold text-porcelain transition-colors hover:bg-bronze-deep"
      >
        Return to Home
      </Link>
    </main>
  );
}
