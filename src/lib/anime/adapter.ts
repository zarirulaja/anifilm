import {
  AnimeSummary,
  AnimeDetail,
  EpisodeDetail,
  PaginatedAnimeResult,
  QualityGroup,
  Pagination,
  StreamSource,
  ServerOption,
  ScheduleDayKey,
  ScheduleAnimeItem,
  ScheduleDayGroup,
  ScheduleResponse,
} from './types';

export function normalizeAnimeSummary(item: any): AnimeSummary {
  let posterUrl = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80';
  if (typeof item?.poster === 'string' && item.poster && !item.poster.includes('undefined')) {
    posterUrl = item.poster.replace(/^http:\/\//i, 'https://');
  } else if (typeof item?.poster_path === 'string' && item.poster_path && item.poster_path !== 'undefined') {
    posterUrl = item.poster_path.startsWith('http') ? item.poster_path.replace(/^http:\/\//i, 'https://') : `https://image.tmdb.org/t/p/w500${item.poster_path}`;
  }

  // Handle Oploverz seriesName format: "One Piece\t\t\t\tOne Piece Episode..."
  let seriesTitle = '';
  if (typeof item?.seriesName === 'string' && item.seriesName.trim()) {
    seriesTitle = item.seriesName.split('\t')[0].trim();
  }

  // Extract display title
  let displayTitle = seriesTitle || item?.title || item?.name || 'Untitled Anime';
  displayTitle = displayTitle
    .replace(/\s+Episode\s+\d+.*$/i, '')
    .replace(/\s+Subtitle\s+Indonesia.*$/i, '')
    .replace(/\s+Sub\s+Indo.*$/i, '')
    .trim();

  let rawId = item?.animeId || item?.slug || '';

  // If no explicit animeId/slug, derive slug from seriesTitle if available
  if (!rawId && seriesTitle) {
    rawId = seriesTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  // Extract from href or otakudesuUrl if rawId is still empty or looks like an episode slug
  if (!rawId || rawId.includes('-episode-') || rawId.includes('-ep-')) {
    const urlStr = item?.href || item?.otakudesuUrl || '';
    if (typeof urlStr === 'string' && urlStr.trim()) {
      const parts = urlStr.replace(/\/$/, '').split('/');
      const lastPart = parts[parts.length - 1] || '';
      if (lastPart) {
        rawId = lastPart;
      }
    }
  }

  // Clean episode indicators from rawId if it extracted an episode URL
  if (rawId && (rawId.includes('-episode-') || rawId.includes('-ep-') || rawId.includes('-op-'))) {
    rawId = rawId
      .replace(/-subtitle-indonesia.*/gi, '')
      .replace(/-(sub|dub)-indo.*/gi, '')
      .replace(/-(ep|episode|op)[-_]?\d+.*/gi, '')
      .replace(/-episode.*/gi, '')
      .trim();
  }

  if (!rawId && displayTitle) {
    rawId = displayTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  if (!rawId) {
    rawId = 'anime-item';
  }

  return {
    id: String(rawId),
    title: displayTitle || 'Untitled Anime',
    poster: posterUrl,
    episodes: item?.episodes ? String(item.episodes) : item?.episode ? String(item.episode) : item?.latestEpisode ? `Ep ${item.latestEpisode}` : undefined,
    score: item?.score ? String(item.score).replace('Rating :', '').trim() : item?.vote_average ? item.vote_average.toFixed(1) : undefined,
    releaseDay: item?.releaseDay || item?.releaseDate || item?.releaseTime || undefined,
    lastReleaseDate: item?.lastReleaseDate || undefined,
    status: item?.status ? String(item.status).replace('Status :', '').trim() : 'Ongoing',
  };
}

export function normalizePagination(rawPagination: any): Pagination | undefined {
  if (!rawPagination) return undefined;
  return {
    currentPage: Number(rawPagination.currentPage || 1),
    hasPrevPage: Boolean(rawPagination.hasPrevPage),
    hasNextPage: Boolean(rawPagination.hasNextPage),
    prevPage: rawPagination.prevPage ? Number(rawPagination.prevPage) : null,
    nextPage: rawPagination.nextPage ? Number(rawPagination.nextPage) : null,
    totalPages: Number(rawPagination.totalPages || 1),
  };
}

export function normalizeHomeResponse(raw: any): {
  ongoing: AnimeSummary[];
  completed: AnimeSummary[];
} {
  let ongoingRaw: any[] = [];
  let completedRaw: any[] = [];

  if (Array.isArray(raw?.data?.ongoing?.animeList) && raw.data.ongoing.animeList.length > 0) {
    ongoingRaw = raw.data.ongoing.animeList;
  } else if (Array.isArray(raw?.data?.latestRelease?.animeList) && raw.data.latestRelease.animeList.length > 0) {
    ongoingRaw = raw.data.latestRelease.animeList;
  } else if (Array.isArray(raw?.data?.ongoing)) {
    ongoingRaw = raw.data.ongoing;
  }

  if (Array.isArray(raw?.data?.completed?.animeList) && raw.data.completed.animeList.length > 0) {
    completedRaw = raw.data.completed.animeList;
  } else if (Array.isArray(raw?.data?.popularToday?.animeList) && raw.data.popularToday.animeList.length > 0) {
    completedRaw = raw.data.popularToday.animeList;
  } else if (Array.isArray(raw?.data?.completed)) {
    completedRaw = raw.data.completed;
  }

  return {
    ongoing: ongoingRaw.map(normalizeAnimeSummary),
    completed: completedRaw.map(normalizeAnimeSummary),
  };
}


export function normalizePaginatedList(raw: any): PaginatedAnimeResult {
  const list = Array.isArray(raw?.data?.animeList)
    ? raw.data.animeList
    : Array.isArray(raw?.data)
    ? raw.data
    : [];

  return {
    animeList: list.map(normalizeAnimeSummary),
    pagination: normalizePagination(raw?.pagination),
  };
}

export function normalizeAnimeDetail(raw: any, idParam: string): AnimeDetail {
  const d = raw?.data?.details || raw?.data || {};
  const synopsisParagraphs = d?.synopsis?.paragraphList || (Array.isArray(d?.synopsis) ? d.synopsis : [d?.synopsis || d?.overview || 'Deskripsi anime.']);
  const rawGenreList = d?.genreList || raw?.data?.genreList || d?.genres || [];
  const genreList = rawGenreList.map((g: any) => ({
    title: typeof g === 'string' ? g : g?.title || g?.name || '',
    genreId: typeof g === 'string' ? g : g?.genreId || g?.id || '',
  }));

  const rawEpisodeList = d?.episodeList || raw?.data?.episodeList || d?.episodes || [];
  const episodeList = rawEpisodeList.map((ep: any, index: number) => {
    let epId = ep?.episodeId || ep?.slug || ep?.id || '';
    if (!epId && typeof ep?.href === 'string' && ep.href.trim()) {
      const parts = ep.href.replace(/\/$/, '').split('/');
      epId = parts[parts.length - 1] || '';
    }
    if (!epId && typeof ep?.otakudesuUrl === 'string' && ep.otakudesuUrl.trim()) {
      const parts = ep.otakudesuUrl.replace(/\/$/, '').split('/');
      epId = parts[parts.length - 1] || '';
    }
    if (!epId) {
      const epNum = ep?.episode || index + 1;
      epId = `${idParam}-ep-${epNum}`;
    }

    const title = ep?.title
      ? (String(ep.title).toLowerCase().startsWith('episode') ? ep.title : `Episode ${ep.title}`)
      : `Episode ${index + 1}`;

    return {
      title,
      episodeId: String(epId),
    };
  });

  const rawBatch = d?.batch || raw?.data?.batch;

  return {
    id: idParam,
    title: d?.title || d?.name || 'Unknown Anime',
    japanese: d?.japanese || d?.japaneseTitle || undefined,
    score: d?.score || (d?.vote_average ? d.vote_average.toFixed(1) : undefined),
    producers: d?.producers || undefined,
    type: d?.type || 'TV',
    status: d?.status || 'Ongoing',
    episodes: d?.episodes ? String(d.episodes) : undefined,
    duration: d?.duration || undefined,
    aired: d?.aired || undefined,
    studios: d?.studios || undefined,
    poster: d?.poster || (d?.poster_path ? `https://image.tmdb.org/t/p/w500${d.poster_path}` : '/placeholder.png'),
    banner: d?.banner || d?.bannerImage || undefined,
    trailerUrl: d?.trailerUrl || d?.trailer || undefined,
    synopsis: Array.isArray(synopsisParagraphs) ? synopsisParagraphs : [String(synopsisParagraphs)],
    genres: genreList,
    episodeList,
    batch: rawBatch
      ? {
          title: rawBatch.title || '',
          batchId: rawBatch.batchId || '',
        }
      : undefined,
  };
}

const POPULAR_TMDB_MAP: Record<string, string> = {
  'one-piece': '37854',
  'blue-lock': '131041',
  'jujutsu-kaisen': '95479',
  'naruto': '31910',
  'attack-on-titan': '1429',
  'demon-slayer': '85937',
  'solo-leveling': '127532',
  'chainsaw-man': '114410',
  'frieren': '209867',
  'my-hero-academia': '65930',
  'bleach': '30984',
  'dragon-ball': '12971',
};

function getTmdbId(slug: string): string {
  const lower = slug.toLowerCase();
  for (const [key, val] of Object.entries(POPULAR_TMDB_MAP)) {
    if (lower.includes(key)) return val;
  }
  return '37854';
}

function decodeHtmlEntities(value: string): string {
  if (!value) return '';
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&#0*38;/g, '&')
    .replace(/&#x0*26;/gi, '&')
    .trim();
}

function convertToEmbedUrl(url: string): string {
  const clean = decodeHtmlEntities(url);
  if (!clean) return clean;
  if (clean.includes('filedon.co/view/') || clean.includes('filedon.co/f/')) {
    return clean.replace(/\/view\/|\/f\//, '/embed/');
  }
  if (clean.includes('vikingfile.com/f/') || clean.includes('vik1ngfile.site/f/')) {
    return clean.replace(/\/f\//, '/e/');
  }
  return clean;
}

const QUALITY_ORDER = [
  'Default',
  'Oploverz',
  '1080p Full HD',
  '720p HD',
  '480p SD',
  '360p Low Data',
];

function getEmbedPriorityRank(title: string, serverId: string): number {
  const combined = `${title || ''} ${serverId || ''}`.toLowerCase();
  if (combined.includes('pdrain') || combined.includes('pixeldrain')) return 1;
  if (combined.includes('oploverz') || combined.includes('upbolt')) return 2;
  if (combined.includes('blogs') || combined.includes('blogger.com')) return 3;
  if (combined.includes('filedon')) return 4;
  if (combined.includes('vidhide')) return 5;
  if (combined.includes('mega')) return 6;
  if (
    combined.includes('yourupload') ||
    combined.includes('mp4load') ||
    combined.includes('mp4upload')
  ) {
    return 7;
  }
  if (
    /moedesu|ondesu|odstream|odcdn|otakustream|otakuplay|desudrive|desustream/.test(
      combined
    )
  ) {
    return 9;
  }
  return 8;
}

export function sortEmbedFriendlyServers(
  servers: ServerOption[],
  renumber: boolean = true
): ServerOption[] {
  const sorted = [...servers].sort(
    (a, b) =>
      getEmbedPriorityRank(a.title, a.serverId) -
      getEmbedPriorityRank(b.title, b.serverId)
  );

  if (!renumber) return sorted;

  return sorted.map((srv, idx) => {
    const match = srv.title.match(/^Server\s+\d+\s*\((.+)\)$/i);
    if (match && match[1]) {
      return { ...srv, title: `Server ${idx + 1} (${match[1]})` };
    }
    return srv;
  });
}

function getStreamableHostKey(title: string, url: string): string | null {
  const t = (title || '').toLowerCase();
  const u = (url || '').toLowerCase();
  if (t.includes('pdrain') || t.includes('pixeldrain') || u.includes('pixeldrain')) {
    return 'pdrain';
  }
  if (t.includes('filedon') || u.includes('filedon')) return 'filedon';
  if (t.includes('mega') || u.includes('mega.nz')) return 'mega';
  return null;
}

function mapMp4ResolutionLabel(qTitle: string): string | null {
  if (/1080p/i.test(qTitle)) return '1080p Full HD';
  if (/720p/i.test(qTitle)) return '720p HD';
  if (/480p/i.test(qTitle)) return '480p SD';
  return null;
}

function extractStreamableMp4Mirrors(
  downloadField: any,
  qualityMap: Map<string, { quality: string; servers: ServerOption[] }>,
  labelPrefix?: string
) {
  if (!downloadField) return;

  const addCandidate = (qLabel: string, srvTitle: string, srvUrl: string, hostKey: string) => {
    const group = qualityMap.get(qLabel) || { quality: qLabel, servers: [] };
    if (group.servers.some((s) => s.serverId === srvUrl)) return;

    // Avoid duplicating the same host in the same quality row (e.g. filedon/mega),
    // while always allowing Pdrain (direct ad-free MP4) if not yet present in this row.
    const hostExists = group.servers.some(
      (s) => getStreamableHostKey(s.title, s.serverId) === hostKey
    );
    if (hostExists) return;

    const cleanHostLabel =
      hostKey === 'pdrain'
        ? 'Pdrain'
        : hostKey === 'filedon'
        ? 'Filedon'
        : hostKey === 'mega'
        ? 'Mega'
        : srvTitle || 'MP4';

    const title = labelPrefix
      ? `${labelPrefix} (${cleanHostLabel})`
      : `Server ${group.servers.length + 1} (${srvTitle || cleanHostLabel})`;

    group.servers.push({ title, serverId: srvUrl });
    qualityMap.set(qLabel, group);
  };

  if (Array.isArray(downloadField?.qualityList)) {
    // Otakudesu style: d.download = { qualityList: [{ title: "Mp4 720p", urlList: [...] }] }
    downloadField.qualityList.forEach((qGroup: any) => {
      const qTitle = String(qGroup?.title || '');
      if (!/mp4/i.test(qTitle) || /mkv/i.test(qTitle)) return;
      const qLabel = mapMp4ResolutionLabel(qTitle);
      if (!qLabel) return;

      (qGroup?.urlList || []).forEach((srv: any) => {
        const srvUrl = convertToEmbedUrl(srv?.url || '');
        const srvTitle = String(srv?.title || '').trim();
        const hostKey = getStreamableHostKey(srvTitle, srvUrl);
        if (srvUrl && hostKey) {
          addCandidate(qLabel, srvTitle, srvUrl, hostKey);
        }
      });
    });
  } else if (Array.isArray(downloadField)) {
    // Oploverz style: d.download = [{ title: "mp4", qualityList: [{ title: "720p", urlList: [...] }] }]
    downloadField.forEach((downloadGroup: any) => {
      const fmt = String(downloadGroup?.title || '');
      if (!/mp4/i.test(fmt) || /mkv/i.test(fmt)) return;
      (downloadGroup?.qualityList || []).forEach((qGroup: any) => {
        const qLabel = mapMp4ResolutionLabel(String(qGroup?.title || ''));
        if (!qLabel) return;
        (qGroup?.urlList || []).forEach((srv: any) => {
          const srvUrl = convertToEmbedUrl(srv?.url || '');
          const srvTitle = String(srv?.title || '').trim();
          const hostKey = getStreamableHostKey(srvTitle, srvUrl);
          if (srvUrl && hostKey) {
            addCandidate(qLabel, srvTitle, srvUrl, hostKey);
          }
        });
      });
    });
  }
}

function sortQualityGroups(
  qualityMap: Map<string, { quality: string; servers: ServerOption[] }>
): QualityGroup[] {
  return Array.from(qualityMap.values())
    .map((group) => ({
      ...group,
      servers:
        group.quality === 'Default'
          ? group.servers
          : sortEmbedFriendlyServers(group.servers, true),
    }))
    .sort((a, b) => {
      const idxA = QUALITY_ORDER.indexOf(a.quality);
      const idxB = QUALITY_ORDER.indexOf(b.quality);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.quality.localeCompare(b.quality);
    });
}

export function normalizeEpisodeDetail(raw: any, epIdParam: string): EpisodeDetail {
  const d = raw?.data?.details || raw?.data || {};
  const rawDefaultStream = d?.defaultStreamingUrl || d?.streamingUrl || d?.url || '';
  const defaultStream = convertToEmbedUrl(rawDefaultStream);

  const serverContainer = d?.server || {};
  const qualityListRaw = serverContainer?.qualityList || [];

  const qualityMap = new Map<string, { quality: string; servers: ServerOption[] }>();

  const formatQualityLabel = (rawQ: string): string => {
    const q = (rawQ || '').replace(/Mirror/i, '').trim();
    if (q === '1080p') return '1080p Full HD';
    if (q === '720p') return '720p HD';
    if (q === '480p') return '480p SD';
    if (q === '360p') return '360p Low Data';
    return q || 'Standard';
  };

  // 1. Process serverContainer.qualityList (Otakudesu style)
  if (Array.isArray(qualityListRaw) && qualityListRaw.length > 0) {
    qualityListRaw.forEach((qGroup: any) => {
      if (!qGroup?.title || !String(qGroup.title).trim()) return;
      const qLabel = formatQualityLabel(qGroup.title);
      const existing = qualityMap.get(qLabel) || { quality: qLabel, servers: [] };

      (qGroup?.serverList || []).forEach((srv: any, idx: number) => {
        const srvTitle = srv?.title || `Server ${idx + 1}`;
        const rawSrvId = srv?.serverId || srv?.url || '';
        const srvId = convertToEmbedUrl(rawSrvId);
        if (srvId && !existing.servers.some((s) => s.serverId === srvId)) {
          existing.servers.push({
            title: `Server ${existing.servers.length + 1} (${srvTitle})`,
            serverId: srvId,
          });
        }
      });

      if (existing.servers.length > 0) {
        qualityMap.set(qLabel, existing);
      }
    });
  }

  // 2. Process d.download (Oploverz style fallback when no serverContainer)
  if (Array.isArray(d?.download) && d.download.length > 0 && qualityMap.size === 0) {
    d.download.forEach((downloadGroup: any) => {
      const formatTitle = (downloadGroup?.title || '').toUpperCase();
      if (Array.isArray(downloadGroup?.qualityList)) {
        downloadGroup.qualityList.forEach((qGroup: any) => {
          if (!qGroup?.title || !String(qGroup.title).trim()) return;
          if (!Array.isArray(qGroup?.urlList) || qGroup.urlList.length === 0) return;

          const qLabel = formatQualityLabel(qGroup.title);
          const existing = qualityMap.get(qLabel) || { quality: qLabel, servers: [] };

          qGroup.urlList.forEach((srv: any) => {
            const srvTitle = srv?.title || 'Mirror';
            const rawSrvId = srv?.url || '';
            const srvId = convertToEmbedUrl(rawSrvId);
            if (srvId && !existing.servers.some((s) => s.serverId === srvId)) {
              existing.servers.push({
                title: `${srvTitle} (${formatTitle})`,
                serverId: srvId,
              });
            }
          });

          if (existing.servers.length > 0) {
            qualityMap.set(qLabel, existing);
          }
        });
      }
    });
  }

  // 2.5 Extract streamable Mp4 mirrors (1080p, 720p, 480p — Pdrain, Filedon, Mega)
  extractStreamableMp4Mirrors(d?.download, qualityMap);

  // Place defaultStream once in a dedicated Default row (never inject into fake resolutions)
  if (defaultStream) {
    qualityMap.set('Default', {
      quality: 'Default',
      servers: [{ title: 'Server Utama (Default)', serverId: defaultStream }],
    });
  }

  const qualities = sortQualityGroups(qualityMap);

  return {
    id: epIdParam,
    title: d?.title || `Episode ${epIdParam}`,
    animeId: d?.animeId || d?.seriesSlug || '',
    releaseTime: d?.releaseTime || d?.releasedOn || undefined,
    defaultStreamingUrl: defaultStream || qualities[0]?.servers[0]?.serverId || '',
    hasPrevEpisode: Boolean(d?.hasPrevEpisode || d?.prevEpisode),
    prevEpisodeId: d?.prevEpisode?.episodeId || d?.prevEpisode?.slug || null,
    hasNextEpisode: Boolean(d?.hasNextEpisode || d?.nextEpisode),
    nextEpisodeId: d?.nextEpisode?.episodeId || d?.nextEpisode?.slug || null,
    qualities,
  };
}

export function mergeOploverzIntoEpisode(
  ep: EpisodeDetail,
  oploverzDetails: any
): EpisodeDetail {
  if (!oploverzDetails) return ep;

  const qualityMap = new Map<string, { quality: string; servers: ServerOption[] }>();
  ep.qualities.forEach((q) => {
    qualityMap.set(q.quality, { quality: q.quality, servers: [...q.servers] });
  });

  const opStream = convertToEmbedUrl(oploverzDetails?.streamingUrl || '');
  if (opStream && !/desustream\.(?:net|info|me|com)/i.test(opStream)) {
    const existingOp = qualityMap.get('Oploverz') || {
      quality: 'Oploverz',
      servers: [],
    };
    if (!existingOp.servers.some((s) => s.serverId === opStream)) {
      existingOp.servers.push({
        title: 'Server 1 (Oploverz)',
        serverId: opStream,
      });
    }
    qualityMap.set('Oploverz', existingOp);
  }

  extractStreamableMp4Mirrors(oploverzDetails?.download, qualityMap, 'Oploverz');

  return {
    ...ep,
    qualities: sortQualityGroups(qualityMap),
  };
}

export function normalizeServerStream(raw: any, serverId: string): StreamSource {
  const rawUrl = raw?.data?.details?.url || raw?.data?.url || serverId || '';
  const streamUrl = decodeHtmlEntities(String(rawUrl));
  return {
    url: streamUrl,
    isIframe: true,
    serverId,
  };
}

export interface SchedulePosterEnrichment {
  poster?: string;
  episodes?: string;
  status?: string;
}

const SCHEDULE_DAY_CONFIG: { key: ScheduleDayKey; label: string }[] = [
  { key: 'senin', label: 'Senin' },
  { key: 'selasa', label: 'Selasa' },
  { key: 'rabu', label: 'Rabu' },
  { key: 'kamis', label: 'Kamis' },
  { key: 'jumat', label: 'Jumat' },
  { key: 'sabtu', label: 'Sabtu' },
  { key: 'minggu', label: 'Minggu' },
];

const DAY_LABEL_MAP: Record<string, ScheduleDayKey> = {
  senin: 'senin',
  monday: 'senin',
  selasa: 'selasa',
  tuesday: 'selasa',
  rabu: 'rabu',
  wednesday: 'rabu',
  kamis: 'kamis',
  thursday: 'kamis',
  jumat: 'jumat',
  "jum'at": 'jumat',
  'jum’at': 'jumat',
  friday: 'jumat',
  sabtu: 'sabtu',
  saturday: 'sabtu',
  minggu: 'minggu',
  ahad: 'minggu',
  sunday: 'minggu',
};

export function mapDayLabelToKey(rawDay: string): ScheduleDayKey {
  const normalized = (rawDay || '').toLowerCase().trim();
  if (DAY_LABEL_MAP[normalized]) return DAY_LABEL_MAP[normalized];
  for (const [token, key] of Object.entries(DAY_LABEL_MAP)) {
    if (normalized.includes(token)) return key;
  }
  return 'random';
}

function cleanScheduleSlug(slug: string): string {
  return (slug || '')
    .replace(/-subtitle-indonesia.*/gi, '')
    .replace(/-(sub|dub)-indo.*/gi, '')
    .replace(/-(ep|episode|op)[-_]?\d+.*/gi, '')
    .trim();
}

function normalizeScheduleTitleKey(title: string): string {
  return (title || '')
    .toLowerCase()
    .replace(/\s+subtitle\s+indonesia.*$/i, '')
    .replace(/\s+sub\s+indo.*$/i, '')
    .replace(/[^a-z0-9]/g, '');
}

function extractRealPoster(rawPoster: unknown): string | undefined {
  if (typeof rawPoster !== 'string') return undefined;
  const trimmed = rawPoster.trim();
  if (
    !trimmed ||
    trimmed.includes('undefined') ||
    trimmed.includes('unsplash.com') ||
    trimmed.includes('placeholder')
  ) {
    return undefined;
  }
  return trimmed.replace(/^http:\/\//i, 'https://');
}

function extractScheduleAnimeId(item: any, cleanTitle: string): string {
  let rawId = item?.animeId || item?.slug || '';
  if (!rawId || rawId.includes('-episode-') || rawId.includes('-ep-')) {
    const urlStr = item?.href || item?.otakudesuUrl || '';
    if (typeof urlStr === 'string' && urlStr.trim()) {
      const parts = urlStr.replace(/\/$/, '').split('/').filter(Boolean);
      const lastPart = parts[parts.length - 1] || '';
      if (lastPart) rawId = lastPart;
    }
  }
  if (!rawId && cleanTitle) {
    rawId = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  return String(rawId || 'anime-item');
}

export function buildOngoingPosterMap(
  ongoingResponses: any[]
): Map<string, SchedulePosterEnrichment> {
  const map = new Map<string, SchedulePosterEnrichment>();

  for (const res of ongoingResponses) {
    const list = Array.isArray(res?.data?.animeList)
      ? res.data.animeList
      : Array.isArray(res?.data)
      ? res.data
      : [];

    for (const item of list) {
      const poster = extractRealPoster(item?.poster);
      const rawEp = item?.episodes ?? item?.episode ?? item?.latestEpisode;
      const episodes = rawEp !== undefined && rawEp !== null && String(rawEp).trim()
        ? String(rawEp).trim()
        : undefined;
      const status = item?.status ? String(item.status).replace('Status :', '').trim() : undefined;

      if (!poster && !episodes) continue;

      const entry: SchedulePosterEnrichment = { poster, episodes, status };
      const rawSlug = String(item?.animeId || item?.slug || '').trim().toLowerCase();
      const cleanedSlug = cleanScheduleSlug(rawSlug).toLowerCase();
      const titleKey = normalizeScheduleTitleKey(item?.title || item?.name || '');

      if (rawSlug && !map.has(rawSlug)) map.set(rawSlug, entry);
      if (cleanedSlug && !map.has(cleanedSlug)) map.set(cleanedSlug, entry);
      if (titleKey && !map.has(titleKey)) map.set(titleKey, entry);
    }
  }

  return map;
}

export function normalizeScheduleResponse(
  raw: any,
  source: 'otakudesu' | 'oploverz',
  posterMap?: Map<string, SchedulePosterEnrichment>
): ScheduleResponse {
  const rawGroups = Array.isArray(raw?.data?.scheduleList) ? raw.data.scheduleList : [];

  const buckets = new Map<ScheduleDayKey, ScheduleAnimeItem[]>();
  const labelMap = new Map<ScheduleDayKey, string>();

  for (const cfg of SCHEDULE_DAY_CONFIG) {
    buckets.set(cfg.key, []);
    labelMap.set(cfg.key, cfg.label);
  }
  buckets.set('random', []);
  labelMap.set('random', 'Random');

  for (const group of rawGroups) {
    const rawDayLabel = String(group?.title || group?.day || '');
    const dayKey = mapDayLabelToKey(rawDayLabel);
    const dayLabel = labelMap.get(dayKey) || 'Random';
    const targetList = buckets.get(dayKey)!;
    const seenIds = new Set(targetList.map((a) => a.id.toLowerCase()));

    const rawAnimeList = Array.isArray(group?.animeList) ? group.animeList : [];
    for (const item of rawAnimeList) {
      const cleanTitle = String(item?.title || item?.name || 'Untitled Anime')
        .replace(/\s+Subtitle\s+Indonesia.*$/i, '')
        .replace(/\s+Sub\s+Indo.*$/i, '')
        .trim() || 'Untitled Anime';

      const id = extractScheduleAnimeId(item, cleanTitle);
      const idLower = id.toLowerCase();
      if (seenIds.has(idLower)) continue;
      seenIds.add(idLower);

      const enrichment =
        posterMap?.get(idLower) ||
        posterMap?.get(cleanScheduleSlug(idLower)) ||
        posterMap?.get(normalizeScheduleTitleKey(cleanTitle));

      const poster = extractRealPoster(item?.poster) || enrichment?.poster;
      const rawEp = item?.episode ?? item?.episodes;
      const episodes =
        rawEp !== undefined && rawEp !== null && String(rawEp).trim()
          ? String(rawEp).trim()
          : enrichment?.episodes;
      const status = item?.status
        ? String(item.status).replace('Status :', '').trim()
        : enrichment?.status;

      targetList.push({
        id,
        title: cleanTitle,
        poster,
        episodes,
        status,
        day: dayKey,
        dayLabel,
      });
    }
  }

  const days: ScheduleDayGroup[] = SCHEDULE_DAY_CONFIG.map((cfg) => ({
    key: cfg.key,
    label: cfg.label,
    animeList: buckets.get(cfg.key) || [],
  }));

  const randomList = buckets.get('random') || [];
  if (randomList.length > 0) {
    days.push({
      key: 'random',
      label: 'Random',
      animeList: randomList,
    });
  }

  return {
    days,
    source,
    updatedAt: new Date().toISOString(),
  };
}
