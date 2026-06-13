type Props = {
  label?: string;
  aspect?: string;
  className?: string;
  kind?: "image" | "video" | "logo" | "map";
  src?: string;
};

export function Placeholder({ label = "Image", aspect = "4 / 3", className = "", kind = "image", src }: Props) {
  if (src) {
    if (kind === "video") {
      return (
        <video
          src={src}
          className={`w-full object-cover rounded-md ${className}`}
          style={{ aspectRatio: aspect }}
          autoPlay
          loop
          muted
          playsInline
        />
      );
    }
    return (
      <img
        src={src}
        alt={label}
        className={`w-full object-cover rounded-md ${className}`}
        style={{ aspectRatio: aspect }}
        onError={(e) => {
          // If image fails to load, fall back to placeholder style
          (e.target as HTMLElement).style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      className={`placeholder-media relative w-full overflow-hidden rounded-md text-xs ${className}`}
      style={{ aspectRatio: aspect }}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-[10px] opacity-70">[ {kind} placeholder ]</span>
        <span>{label}</span>
      </div>
    </div>
  );
}
