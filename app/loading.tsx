export default function Loading() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center bg-surface py-20">
      <svg className="size-10 animate-spin text-orange" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-20" />
        <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="sr-only">جاري التحميل...</span>
    </div>
  );
}
