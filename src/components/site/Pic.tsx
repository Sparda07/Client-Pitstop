/** Photo, or a grey placeholder box when there is no picture. */
export function Pic({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  return src ? <img src={src} alt={alt} loading="lazy" className={className} /> : <div className={`border border-line bg-raised ${className}`} />;
}
