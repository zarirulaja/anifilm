import {
  MovieCastMember,
  MovieDetail,
  MovieSummary,
  SeriesEpisodeDetail,
  SeriesSeasonSummary,
  StreamSourceItem,
} from './types';
import {
  TMDB_BACKDROP_BASE,
  TMDB_IMAGE_BASE,
  TMDB_PROFILE_BASE,
  TMDB_STILL_BASE,
} from './tmdb';

const FALLBACK_POSTER =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

export function buildMovieStreamUrls(
  id: string,
  isSeries: boolean,
  season: number = 1,
  episode: number = 1
): StreamSourceItem[] {
  const s = Math.max(1, Number(season) || 1);
  const e = Math.max(1, Number(episode) || 1);

  if (isSeries) {
    return [
      {
        provider: 'Server 1 — VidLink TV (HD · Sub Indo CC)',
        url: `https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=6366f1&secondaryColor=4f46e5&title=true&poster=true&autoplay=false`,
      },
      {
        provider: 'Server 2 — VidFast TV (Fast · Sub Indo CC)',
        url: `https://vidfast.pro/tv/${id}/${s}/${e}?autoPlay=false`,
      },
      {
        provider: 'Server 3 — VidSrc XYZ TV (Auto Sub Indo)',
        url: `https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}&ds_lang=id`,
      },
      {
        provider: 'Server 4 — VidSrc CC TV (HD)',
        url: `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`,
      },
      {
        provider: 'Server 5 — MultiEmbed TV (Backup)',
        url: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`,
      },
    ];
  }

  return [
    {
      provider: 'Server 1 — VidLink (HD · Sub Indo CC)',
      url: `https://vidlink.pro/movie/${id}?primaryColor=6366f1&secondaryColor=4f46e5&title=true&poster=true&autoplay=false`,
    },
    {
      provider: 'Server 2 — VidFast (Fast · Sub Indo CC)',
      url: `https://vidfast.pro/movie/${id}?autoPlay=false`,
    },
    {
      provider: 'Server 3 — VidSrc XYZ (Auto Sub Indo)',
      url: `https://vidsrc.xyz/embed/movie?tmdb=${id}&ds_lang=id`,
    },
    {
      provider: 'Server 4 — VidSrc CC (HD)',
      url: `https://vidsrc.cc/v2/embed/movie/${id}`,
    },
    {
      provider: 'Server 5 — MultiEmbed (Backup)',
      url: `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    },
  ];
}

export function normalizeMovieSummary(
  item: any,
  forceType?: 'movie' | 'series'
): MovieSummary {
  const id = String(item?.id || item?.movieId || item?.seriesId || item?._id || '');
  const detectedSeries =
    item?.media_type === 'tv' ||
    item?.type === 'series' ||
    (!!item?.first_air_date && !item?.release_date) ||
    (!!item?.name && !item?.title);
  const type: 'movie' | 'series' = forceType || (detectedSeries ? 'series' : 'movie');

  const poster = item?.poster_path
    ? `${TMDB_IMAGE_BASE}${item.poster_path}`
    : item?.posterImg || item?.poster || item?.image || FALLBACK_POSTER;

  const backdrop = item?.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
    : undefined;

  const rating =
    typeof item?.vote_average === 'number' && item.vote_average > 0
      ? item.vote_average.toFixed(1)
      : item?.rating
      ? String(item.rating)
      : undefined;

  const releaseDate =
    item?.release_date ||
    item?.first_air_date ||
    item?.releaseDate ||
    item?.year ||
    undefined;

  return {
    id,
    title: item?.title || item?.name || 'Untitled',
    poster,
    backdrop,
    overview: item?.overview ? String(item.overview) : undefined,
    genreIds: Array.isArray(item?.genre_ids) ? item.genre_ids : undefined,
    rating,
    duration: item?.runtime ? `${item.runtime}m` : item?.duration || undefined,
    quality: 'HD',
    releaseDate,
    type,
  };
}

export function normalizeMovieList(
  raw: any,
  forceType?: 'movie' | 'series'
): MovieSummary[] {
  const list = Array.isArray(raw)
    ? raw
    : raw?.results || raw?.data || raw?.movies || [];

  return list
    .filter((item: any) => item && item.media_type !== 'person' && (item.id || item.movieId || item.seriesId || item._id))
    .map((item: any) => normalizeMovieSummary(item, forceType));
}

function pickTrailerKey(videosRaw: any[]): string | undefined {
  if (!Array.isArray(videosRaw) || videosRaw.length === 0) return undefined;
  const yt = videosRaw.filter((v) => v?.site === 'YouTube' && v?.key);
  if (yt.length === 0) return undefined;

  const officialTrailer = yt.find((v) => v.type === 'Trailer' && v.official);
  if (officialTrailer) return officialTrailer.key;
  const anyTrailer = yt.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer.key;
  const anyTeaser = yt.find((v) => v.type === 'Teaser');
  if (anyTeaser) return anyTeaser.key;
  return yt[0].key;
}

export function normalizeMovieDetail(
  raw: any,
  idParam: string,
  forceType?: 'movie' | 'series'
): MovieDetail {
  const d = raw?.data || raw || {};
  const isSeries =
    forceType === 'series' ||
    (forceType !== 'movie' &&
      (d?.media_type === 'tv' ||
        !!d?.first_air_date ||
        !!d?.number_of_seasons ||
        (!!d?.name && !d?.title)));

  const genres = Array.isArray(d?.genres)
    ? d.genres.map((g: any) => (typeof g === 'string' ? g : g?.name || ''))
    : [];

  const directors = Array.isArray(d?.credits?.crew)
    ? d.credits.crew
        .filter((c: any) => c.job === 'Director')
        .map((dir: any) => dir?.name || '')
    : Array.isArray(d?.created_by)
    ? d.created_by.map((c: any) => c?.name || '')
    : Array.isArray(d?.directors)
    ? d.directors
    : [];

  const rawCast = Array.isArray(d?.credits?.cast) ? d.credits.cast : [];
  const casts = rawCast.length > 0
    ? rawCast.slice(0, 8).map((c: any) => c?.name || '')
    : Array.isArray(d?.casts)
    ? d.casts
    : [];

  const castMembers: MovieCastMember[] = rawCast.slice(0, 12).map((c: any) => ({
    id: Number(c.id || 0),
    name: c.name || 'Unknown',
    character: c.character || undefined,
    profileUrl: c.profile_path ? `${TMDB_PROFILE_BASE}${c.profile_path}` : undefined,
  }));

  const poster = d?.poster_path
    ? `${TMDB_IMAGE_BASE}${d.poster_path}`
    : d?.posterImg || d?.poster || FALLBACK_POSTER;

  const backdrop = d?.backdrop_path
    ? `${TMDB_BACKDROP_BASE}${d.backdrop_path}`
    : undefined;

  const rating =
    typeof d?.vote_average === 'number' && d.vote_average > 0
      ? d.vote_average.toFixed(1)
      : d?.rating
      ? String(d.rating)
      : undefined;

  const duration = d?.runtime
    ? `${d.runtime} menit`
    : d?.episode_run_time?.[0]
    ? `${d.episode_run_time[0]} menit / ep`
    : d?.duration || (isSeries ? 'Serial TV' : undefined);

  const trailerKey = pickTrailerKey(d?.videos?.results || []);

  const recResults = Array.isArray(d?.recommendations?.results) && d.recommendations.results.length > 0
    ? d.recommendations.results
    : Array.isArray(d?.similar?.results)
    ? d.similar.results
    : [];
  const similar = normalizeMovieList(recResults, isSeries ? 'series' : 'movie').slice(0, 12);

  let seasons: SeriesSeasonSummary[] | undefined;
  if (isSeries && Array.isArray(d?.seasons) && d.seasons.length > 0) {
    const mapped: SeriesSeasonSummary[] = d.seasons.map((s: any) => ({
      seasonNumber: Number(s.season_number ?? 1),
      name: s.name || `Season ${s.season_number}`,
      episodeCount: Number(s.episode_count || 0),
      poster: s.poster_path ? `${TMDB_IMAGE_BASE}${s.poster_path}` : undefined,
      airDate: s.air_date || undefined,
    }));
    const nonSpecials = mapped.filter((s) => s.seasonNumber > 0);
    seasons = (nonSpecials.length > 0 ? nonSpecials : mapped).sort(
      (a, b) => a.seasonNumber - b.seasonNumber
    );
  }

  const streamUrls = buildMovieStreamUrls(idParam, isSeries, 1, 1);

  if (Array.isArray(d?.streamUrls)) {
    const lkStreams: StreamSourceItem[] = [];
    d.streamUrls.forEach((s: any) => {
      if (s?.url && !streamUrls.some((existing) => existing.url === s.url)) {
        lkStreams.push({
          provider: s.provider ? `Server LK21 (${s.provider})` : 'Server LK21 Sub Indo',
          url: s.url,
        });
      }
    });
    if (lkStreams.length > 0) {
      streamUrls.unshift(...lkStreams);
    }
  }

  return {
    id: idParam,
    type: isSeries ? 'series' : 'movie',
    title: d?.title || d?.name || 'Unknown Title',
    poster,
    backdrop,
    tagline: d?.tagline ? String(d.tagline) : undefined,
    synopsis: d?.overview || d?.synopsis || 'Sinopsis tidak tersedia.',
    rating,
    duration,
    quality: 'HD · Sub Indo CC',
    releaseDate: d?.release_date || d?.first_air_date || d?.releaseDate || undefined,
    genres: genres.filter(Boolean),
    directors: directors.filter(Boolean),
    casts: casts.filter(Boolean),
    castMembers: castMembers.length > 0 ? castMembers : undefined,
    countries: Array.isArray(d?.production_countries)
      ? d.production_countries.map((c: any) => c.name)
      : Array.isArray(d?.countries)
      ? d.countries
      : ['International'],
    trailerUrl: trailerKey ? `https://www.youtube.com/watch?v=${trailerKey}` : undefined,
    trailerKey,
    similar: similar.length > 0 ? similar : undefined,
    seasons,
    streamUrls,
  };
}

export function normalizeSeriesSeason(
  raw: any,
  seasonNumber: number
): {
  seasonNumber: number;
  name: string;
  episodes: SeriesEpisodeDetail[];
} {
  const episodes: SeriesEpisodeDetail[] = Array.isArray(raw?.episodes)
    ? raw.episodes.map((ep: any) => ({
        episodeNumber: Number(ep.episode_number || 1),
        name: ep.name || `Episode ${ep.episode_number || 1}`,
        overview: ep.overview ? String(ep.overview) : undefined,
        stillUrl: ep.still_path ? `${TMDB_STILL_BASE}${ep.still_path}` : undefined,
        runtime: ep.runtime ? Number(ep.runtime) : undefined,
        airDate: ep.air_date || undefined,
        rating:
          typeof ep.vote_average === 'number' && ep.vote_average > 0
            ? ep.vote_average.toFixed(1)
            : undefined,
      }))
    : [];

  return {
    seasonNumber,
    name: raw?.name || `Season ${seasonNumber}`,
    episodes,
  };
}
