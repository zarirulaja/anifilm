export interface MovieSummary {
  id: string;
  title: string;
  poster: string;
  backdrop?: string;
  overview?: string;
  genreIds?: number[];
  rating?: string;
  duration?: string;
  quality?: string;
  releaseDate?: string;
  type: 'movie' | 'series';
}

export interface StreamSourceItem {
  provider: string;
  url: string;
}

export interface MovieCastMember {
  id: number;
  name: string;
  character?: string;
  profileUrl?: string;
}

export interface MovieGenreOption {
  id: number;
  name: string;
}

export interface SeriesSeasonSummary {
  seasonNumber: number;
  name: string;
  episodeCount: number;
  poster?: string;
  airDate?: string;
}

export interface SeriesEpisodeDetail {
  episodeNumber: number;
  name: string;
  overview?: string;
  stillUrl?: string;
  runtime?: number;
  airDate?: string;
  rating?: string;
}

export interface MovieDetail {
  id: string;
  type: 'movie' | 'series';
  title: string;
  poster: string;
  backdrop?: string;
  tagline?: string;
  synopsis: string;
  rating?: string;
  duration?: string;
  quality?: string;
  releaseDate?: string;
  genres: string[];
  directors?: string[];
  casts?: string[];
  castMembers?: MovieCastMember[];
  countries?: string[];
  trailerUrl?: string;
  trailerKey?: string;
  similar?: MovieSummary[];
  seasons?: SeriesSeasonSummary[];
  streamUrls: StreamSourceItem[];
}

export interface SeriesEpisodeItem {
  episodeNumber: number;
  episodeId: string;
  title: string;
}

export interface SeriesSeasonGroup {
  seasonNumber: number;
  episodes: SeriesEpisodeItem[];
}

export interface SeriesDetail {
  id: string;
  title: string;
  poster: string;
  synopsis: string;
  rating?: string;
  seasons: SeriesSeasonGroup[];
}
