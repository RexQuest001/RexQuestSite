interface VideoEmbedProps {
  url?: string | null;
  title?: string;
}

function getEmbedInfo(rawUrl: string): { kind: 'iframe' | 'video'; src: string } | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${v}` };
      if (parsed.pathname.startsWith('/embed/')) {
        return { kind: 'iframe', src: `https://www.youtube-nocookie.com${parsed.pathname}` };
      }
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) {
        return { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` };
      }
    }
    if (/\.(mp4|webm)$/i.test(parsed.pathname)) {
      return { kind: 'video', src: rawUrl };
    }
  } catch {
    return null;
  }
  return null;
}

export function VideoEmbed({ url, title = 'Embedded video' }: VideoEmbedProps) {
  if (!url) return null;
  const info = getEmbedInfo(url);
  if (!info) return null;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#11131B]">
      {info.kind === 'iframe' ? (
        <iframe
          src={info.src}
          title={title}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <video src={info.src} controls className="w-full h-full object-cover" preload="metadata" />
      )}
    </div>
  );
}
