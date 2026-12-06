export interface ResolvedStream {
  url: string;
  isIframe: boolean;
  type?: 'direct' | 'iframe';
  fallbackUrl?: string;
  embedBlocked?: boolean;
}

export function decodeHtmlEntities(value: string): string {
  if (!value) return '';
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&#0*38;/g, '&')
    .replace(/&#x0*26;/gi, '&')
    .trim();
}

export function isDesustreamHost(url: string): boolean {
  if (!url || /link\.desustream\.com/i.test(url)) return false;
  return /^https?:\/\/(?:[^/]+\.)?desustream\.(?:net|info|me|com)\b/i.test(url);
}

/**
 * Resolves a raw stream or embed URL into a direct playable stream or embed URL.
 * Handles link.desustream.com redirects, Pixeldrain direct MP4, Filedon/Mega/Desudrive embeds,
 * and desustream wrapper unpacking, flagging blocked desustream embeds when server-side
 * unpacking is rejected by upstream protection.
 */
export async function resolveStreamSource(
  rawUrl: string,
  depth: number = 0
): Promise<ResolvedStream> {
  const cleanRawUrl = decodeHtmlEntities(rawUrl);
  if (!cleanRawUrl) {
    return { url: '', isIframe: true, type: 'iframe' };
  }

  if (depth > 3) {
    return {
      url: cleanRawUrl,
      isIframe: true,
      type: 'iframe',
      embedBlocked: isDesustreamHost(cleanRawUrl),
    };
  }

  // 0. Unwrap link.desustream.com redirect links (used by Otakudesu 1080p download mirrors)
  if (cleanRawUrl.includes('link.desustream.com')) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(cleanRawUrl, {
        redirect: 'manual',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          Referer: 'https://otakudesu.blog/',
        },
        cache: 'no-store',
        signal: controller.signal,
      });

      const location = res.headers.get('location');
      if (location) {
        const resolvedLocation = new URL(location, cleanRawUrl).toString();
        return await resolveStreamSource(resolvedLocation, depth + 1);
      }
    } catch (err) {
      console.warn('Failed to unwrap link.desustream.com URL:', err);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // 1. Pixeldrain direct MP4 stream (/u/{id} -> /api/file/{id})
  const pixeldrainMatch = cleanRawUrl.match(
    /https?:\/\/(?:www\.)?pixeldrain\.com\/u\/([a-zA-Z0-9_-]+)/i
  );
  if (pixeldrainMatch && pixeldrainMatch[1]) {
    const fileId = pixeldrainMatch[1];
    return {
      url: `https://pixeldrain.com/api/file/${fileId}`,
      isIframe: false,
      type: 'direct',
      fallbackUrl: `https://pixeldrain.com/u/${fileId}?embed`,
    };
  }

  // 2. Filedon embed (/view/{id} or /f/{id} -> /embed/{id})
  if (cleanRawUrl.includes('filedon.co/view/') || cleanRawUrl.includes('filedon.co/f/')) {
    return {
      url: cleanRawUrl.replace(/\/view\/|\/f\//, '/embed/'),
      isIframe: true,
      type: 'iframe',
    };
  }

  // 3. Mega embed (/file/{id}#key -> /embed/{id}#key)
  if (cleanRawUrl.includes('mega.nz/file/')) {
    return {
      url: cleanRawUrl.replace('/file/', '/embed/'),
      isIframe: true,
      type: 'iframe',
    };
  }

  // 4. Direct Blogger embed
  if (cleanRawUrl.includes('blogger.com/video.g')) {
    return { url: cleanRawUrl, isIframe: true, type: 'iframe' };
  }

  // 5. Direct video files
  if (
    cleanRawUrl.includes('googlevideo.com/videoplayback') ||
    cleanRawUrl.endsWith('.mp4') ||
    cleanRawUrl.endsWith('.m3u8')
  ) {
    return { url: cleanRawUrl, isIframe: false, type: 'direct' };
  }

  // 6. Unpack desudrive.com wrapper (e.g. yourupload embed)
  if (cleanRawUrl.includes('desudrive.com')) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(cleanRawUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          Referer: 'https://otakudesu.blog/',
        },
        cache: 'no-store',
        signal: controller.signal,
      });

      if (res.ok) {
        const html = await res.text();
        const iframeMatch = html.match(/<iframe[^>]+src=["']([^"']+)["']/i);
        if (iframeMatch && iframeMatch[1]) {
          return {
            url: decodeHtmlEntities(iframeMatch[1]),
            isIframe: true,
            type: 'iframe',
            fallbackUrl: cleanRawUrl,
          };
        }
      }
    } catch (err) {
      console.warn('Failed to resolve desudrive URL:', err);
    } finally {
      clearTimeout(timeoutId);
    }

    return {
      url: cleanRawUrl,
      isIframe: true,
      type: 'iframe',
    };
  }

  // 7. Unpack desustream.net (moedesu, ondesuhd, ondesu, odstream, odcdn)
  if (isDesustreamHost(cleanRawUrl) || cleanRawUrl.includes('desustream')) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(cleanRawUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          Referer: 'https://otakudesu.blog/',
        },
        cache: 'no-store',
        signal: controller.signal,
      });

      if (res.ok) {
        const html = await res.text();

        // Check for Blogger / embed iframe FIRST (works reliably across client IPs)
        const iframeMatch = html.match(/<iframe[^>]+src=["']([^"']+)["']/i);
        if (iframeMatch && iframeMatch[1]) {
          return {
            url: decodeHtmlEntities(iframeMatch[1]),
            isIframe: true,
            type: 'iframe',
            fallbackUrl: cleanRawUrl,
          };
        }

        // Check for direct Google Video / MP4 source
        const sourceMatch = html.match(/<source[^>]+src=["']([^"']+)["']/i);
        if (sourceMatch && sourceMatch[1]) {
          return {
            url: decodeHtmlEntities(sourceMatch[1]),
            isIframe: false,
            type: 'direct',
            fallbackUrl: cleanRawUrl,
          };
        }

        // Check for video tag src
        const videoMatch = html.match(/<video[^>]+src=["']([^"']+)["']/i);
        if (videoMatch && videoMatch[1]) {
          return {
            url: decodeHtmlEntities(videoMatch[1]),
            isIframe: false,
            type: 'direct',
            fallbackUrl: cleanRawUrl,
          };
        }

        // Check for Playerjs / JS file declaration
        const fileMatch = html.match(
          /(?:file|source|src):\s*["'](https?:\/\/[^"']+\.mp4[^"']*)["']/i
        );
        if (fileMatch && fileMatch[1]) {
          return {
            url: decodeHtmlEntities(fileMatch[1]),
            isIframe: false,
            type: 'direct',
            fallbackUrl: cleanRawUrl,
          };
        }

        // Check for direct MP4/M3U8 URLs anywhere in player markup/scripts (e.g. odcdn)
        const directMediaMatch = html.match(
          /https?:\/\/[^"'\s<>]+\.(?:mp4|m3u8)(?:\?[^"'\s<>]*)?/i
        );
        if (directMediaMatch && directMediaMatch[0]) {
          return {
            url: decodeHtmlEntities(directMediaMatch[0]),
            isIframe: false,
            type: 'direct',
            fallbackUrl: cleanRawUrl,
          };
        }
      }
    } catch (err) {
      console.warn('Failed to resolve desustream URL:', err);
    } finally {
      clearTimeout(timeoutId);
    }

    return {
      url: cleanRawUrl,
      isIframe: true,
      type: 'iframe',
      embedBlocked: isDesustreamHost(cleanRawUrl),
    };
  }

  // Default: Return as iframe
  return { url: cleanRawUrl, isIframe: true, type: 'iframe' };
}
