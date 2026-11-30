import { Container } from "@/components/ui/Container";

/** Route-level loading skeleton — shown while a server component streams in. */
export default function Loading() {
  return (
    <Container className="py-[var(--space-6)]">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton mt-5 h-[clamp(2.5rem,1.5rem+5vw,5rem)] w-[min(90%,44rem)]" />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="skeleton h-40 md:col-span-2" />
        <div className="skeleton h-40" />
      </div>
      <div className="mt-8 flex flex-col gap-4">
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-24 w-full" />
      </div>
    </Container>
  );
}
