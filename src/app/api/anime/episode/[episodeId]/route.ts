import { NextRequest, NextResponse } from 'next/server';
import {
  fetchOploverzEpisodeMatch,
  fetchWajikEpisodeDetail,
  fetchWajikServerStream,
} from '@/lib/anime/wajik';
import {
  mergeOploverzIntoEpisode,
  normalizeEpisodeDetail,
  normalizeServerStream,
} from '@/lib/anime/adapter';
import { resolveStreamSource } from '@/lib/anime/streamResolver';
import { ServerOption } from '@/lib/anime/types';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const QUALITY_PROBE_ORDER = [
  'Oploverz',
  '720p HD',
  '480p SD',
  '360p Low Data',
  '1080p Full HD',
];

const HOST_PREFERENCE = [
  'pdrain',
  'oploverz',
  'blogs',
  'filedon',
  'vidhide',
  'mega',
  'yourupload',
  'mp4load',
];

const BLOCKED_MIRROR_REGEX =
  /moedesu|ondesu|odstream|odcdn|otakustream|otakuplay|desudrive/i;

function getMirrorPriority(title: string): number {
  const lower = (title || '').toLowerCase();
  const idx = HOST_PREFERENCE.findIndex((h) => lower.includes(h));
  return idx === -1 ? HOST_PREFERENCE.length : idx;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { episodeId: string } }
) {
  try {
    const episodeId = params.episodeId;
    if (!episodeId) {
      return NextResponse.json(
        { success: false, error: 'Episode ID is required' },
        { status: 400 }
      );
    }

    const raw = await fetchWajikEpisodeDetail(episodeId);
    let normalized = normalizeEpisodeDetail(raw, episodeId);

    const [defaultRes, oploverzRes] = await Promise.allSettled([
      normalized.defaultStreamingUrl
        ? resolveStreamSource(normalized.defaultStreamingUrl)
        : Promise.resolve(null),
      fetchOploverzEpisodeMatch(normalized.title, episodeId),
    ]);

    if (oploverzRes.status === 'fulfilled' && oploverzRes.value) {
      normalized = mergeOploverzIntoEpisode(normalized, oploverzRes.value);
    }

    if (normalized.defaultStreamingUrl) {
      const resolvedDefault =
        defaultRes.status === 'fulfilled' && defaultRes.value
          ? defaultRes.value
          : {
              url: normalized.defaultStreamingUrl,
              isIframe: true,
              embedBlocked: false,
              fallbackUrl: undefined,
            };

      let finalUrl = resolvedDefault.url || normalized.defaultStreamingUrl;
      let finalIsIframe = resolvedDefault.isIframe;
      let finalFallbackUrl = resolvedDefault.fallbackUrl;
      let finalEmbedBlocked = Boolean(resolvedDefault.embedBlocked);

      // Smart Auto-Fallback: if desustream default refuses embedding,
      // pick the highest-priority embed-friendly mirror (including Pdrain & Oploverz).
      if (finalEmbedBlocked) {
        const candidates: ServerOption[] = [];
        for (const qName of QUALITY_PROBE_ORDER) {
          const group = normalized.qualities.find((q) => q.quality === qName);
          if (!group) continue;
          const filtered = group.servers
            .filter((s) => !BLOCKED_MIRROR_REGEX.test(s.title))
            .sort((a, b) => getMirrorPriority(a.title) - getMirrorPriority(b.title));
          candidates.push(...filtered);
        }

        for (const cand of candidates.slice(0, 4)) {
          try {
            const candRawUrl =
              cand.serverId.startsWith('http://') || cand.serverId.startsWith('https://')
                ? cand.serverId
                : normalizeServerStream(
                    await fetchWajikServerStream(cand.serverId),
                    cand.serverId
                  ).url;

            const candResolved = await resolveStreamSource(candRawUrl);
            if (candResolved.url && !candResolved.embedBlocked) {
              finalUrl = candResolved.url;
              finalIsIframe = candResolved.isIframe;
              finalFallbackUrl = candResolved.fallbackUrl;
              finalEmbedBlocked = false;
              break;
            }
          } catch {
            // Try next candidate
          }
        }
      }

      normalized.defaultStreamingUrl = finalUrl;
      normalized.defaultIsIframe = finalIsIframe;
      normalized.defaultFallbackUrl = finalFallbackUrl;
      normalized.defaultEmbedBlocked = finalEmbedBlocked;

      const defaultGroup = normalized.qualities.find((q) => q.quality === 'Default');
      if (defaultGroup?.servers?.[0]) {
        defaultGroup.servers[0].serverId = finalUrl;
      }
    }

    return NextResponse.json({ success: true, data: normalized });
  } catch (error) {
    console.error(`API Error /api/anime/episode/${params.episodeId}:`, error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil detail episode' },
      { status: 500 }
    );
  }
}
