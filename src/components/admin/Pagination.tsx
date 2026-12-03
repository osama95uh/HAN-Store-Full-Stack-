import Link from "next/link";

export function Pagination({
  page,
  pages,
  basePath,
  query = {},
}: {
  page: number;
  pages: number;
  basePath: string;
  query?: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(target));
    return `${basePath}?${params.toString()}`;
  };

  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === pages || Math.abs(number - page) <= 1
  );

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <Link
        href={href(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={`rounded-lg border border-[#DDD0BF] px-3 py-1.5 text-xs font-medium ${
          page <= 1 ? "pointer-events-none opacity-40" : "text-[#5B4B42] hover:border-[#A65E3E]"
        }`}
      >
        Previous
      </Link>

      <div className="flex flex-wrap items-center justify-center gap-1">
        {numbers.map((number, index) => {
          const previous = numbers[index - 1];
          const gap = previous && number - previous > 1;
          return (
            <span key={number} className="flex items-center gap-1">
              {gap && <span className="px-1 text-xs text-[#A8998C]">…</span>}
              <Link
                href={href(number)}
                className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium ${
                  number === page
                    ? "bg-[#2C221E] text-white"
                    : "border border-[#DDD0BF] text-[#5B4B42] hover:border-[#A65E3E]"
                }`}
              >
                {number}
              </Link>
            </span>
          );
        })}
      </div>

      <Link
        href={href(Math.min(pages, page + 1))}
        aria-disabled={page >= pages}
        className={`rounded-lg border border-[#DDD0BF] px-3 py-1.5 text-xs font-medium ${
          page >= pages ? "pointer-events-none opacity-40" : "text-[#5B4B42] hover:border-[#A65E3E]"
        }`}
      >
        Next
      </Link>
    </div>
  );
}
