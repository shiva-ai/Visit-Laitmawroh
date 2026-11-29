import Image from "next/image";

export function MediaImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  if (!src) return null;
  return (
    <Image
      className={className}
      src={src}
      alt={alt}
      fill
      loading={eager ? "eager" : "lazy"}
      sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"
    />
  );
}
