const TMDB_API_KEY = process.env.TMDB_API_KEY || '4e44d9029b1270a757cddc766a1bcb63';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
export const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';
export const TMDB_PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';
export const TMDB_STILL_BASE = 'https://image.tmdb.org/t/p/w500';

async function tmdbFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  lang: string = 'id-ID'
): Promise<T> {
  const connector = endpoint.includes('?') ? '&' : '?';
  const url = `${TMDB_BASE_URL}${endpoint}${connector}api_key=${TMDB_API_KEY}&language=${lang}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`TMDB API error ${res.status} for ${endpoint}`);
    }

    return await res.json();
  } catch (error) {
    console.error(`[TMDB API ERROR] GET ${endpoint}:`, error instanceof Error ? error.message : error);
    throw error;
  }
}

export async function fetchTMDBTrending(
  mediaType: 'all' | 'movie' | 'tv' = 'all',
  timeWindow: 'day' | 'week' = 'week',
  page: number = 1
) {
  return tmdbFetch<any>(`/trending/${mediaType}/${timeWindow}?page=${page}`);
}

export async function fetchTMDBNowPlayingMovies(page: number = 1) {
  return tmdbFetch<any>(`/movie/now_playing?page=${page}`);
}

export async function fetchTMDBPopularMovies(page: number = 1) {
  return tmdbFetch<any>(`/movie/popular?page=${page}`);
}

export async function fetchTMDBTopRatedMovies(page: number = 1) {
  return tmdbFetch<any>(`/movie/top_rated?page=${page}`);
}

export async function fetchTMDBPopularSeries(page: number = 1) {
  return tmdbFetch<any>(`/tv/popular?page=${page}`);
}

export async function fetchTMDBOnTheAirSeries(page: number = 1) {
  return tmdbFetch<any>(`/tv/on_the_air?page=${page}`);
}

export async function fetchTMDBTopRatedSeries(page: number = 1) {
  return tmdbFetch<any>(`/tv/top_rated?page=${page}`);
}

export async function fetchTMDBDiscoverMovies(
  page: number = 1,
  genreId?: string,
  sortBy: string = 'popularity.desc'
) {
  const params = new URLSearchParams({
    page: String(page),
    sort_by: sortBy,
    'vote_count.gte': sortBy === 'vote_average.desc' ? '200' : '10',
  });
  if (genreId) params.set('with_genres', genreId);
  return tmdbFetch<any>(`/discover/movie?${params.toString()}`);
}

export async function fetchTMDBDiscoverSeries(
  page: number = 1,
  genreId?: string,
  sortBy: string = 'popularity.desc'
) {
  const params = new URLSearchParams({
    page: String(page),
    sort_by: sortBy,
    'vote_count.gte': sortBy === 'vote_average.desc' ? '100' : '10',
  });
  if (genreId) params.set('with_genres', genreId);
  return tmdbFetch<any>(`/discover/tv?${params.toString()}`);
}

export async function fetchTMDBSearch(query: string) {
  return tmdbFetch<any>(`/search/multi?query=${encodeURIComponent(query)}`);
}

export async function fetchTMDBSeriesSeason(tvId: string | number, seasonNumber: number) {
  const idData = await tmdbFetch<any>(`/tv/${tvId}/season/${seasonNumber}`);
  if (Array.isArray(idData?.episodes)) {
    const missingOverview = idData.episodes.some((ep: any) => !ep?.overview?.trim());
    if (missingOverview) {
      try {
        const enData = await tmdbFetch<any>(`/tv/${tvId}/season/${seasonNumber}`, {}, 'en-US');
        if (Array.isArray(enData?.episodes)) {
          const enMap = new Map<number, any>(
            enData.episodes.map((ep: any) => [Number(ep.episode_number), ep])
          );
          idData.episodes = idData.episodes.map((ep: any) => {
            const enEp = enMap.get(Number(ep.episode_number));
            return {
              ...ep,
              overview: ep.overview?.trim() ? ep.overview : enEp?.overview || '',
            };
          });
        }
      } catch {}
    }
  }
  return idData;
}

export async function fetchTMDBMovieDetail(id: string | number) {
  const data = await tmdbFetch<any>(
    `/movie/${id}?append_to_response=credits,videos,recommendations,similar&include_video_language=id,en,null`
  );
  if (!data?.overview?.trim()) {
    try {
      const enData = await tmdbFetch<any>(`/movie/${id}`, {}, 'en-US');
      if (enData?.overview) data.overview = enData.overview;
      if (!data?.tagline && enData?.tagline) data.tagline = enData.tagline;
    } catch {}
  }
  return data;
}

export async function fetchTMDBSeriesDetail(id: string | number) {
  const data = await tmdbFetch<any>(
    `/tv/${id}?append_to_response=credits,videos,recommendations,similar&include_video_language=id,en,null`
  );
  if (!data?.overview?.trim()) {
    try {
      const enData = await tmdbFetch<any>(`/tv/${id}`, {}, 'en-US');
      if (enData?.overview) data.overview = enData.overview;
      if (!data?.tagline && enData?.tagline) data.tagline = enData.tagline;
    } catch {}
  }
  return data;
}
