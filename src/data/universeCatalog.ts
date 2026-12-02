import type { MediaType } from '../types/media';

export type UniverseContinuity = 'mainline' | 'legacy' | 'alternate' | 'bonus' | 'upcoming';
export type UniverseFormat = 'movie' | 'tv' | 'short' | 'special' | 'doc';

export interface UniverseEntry {
  id: string;
  title: string;
  seasonLabel?: string;
  releaseDate: string; // YYYY-MM-DD or YYYY
  displayDate: string; // e.g. "May 2, 2008"
  year: number;
  format: UniverseFormat;
  continuity: UniverseContinuity;
  phase: string;
  phaseSubtitle?: string;
  tmdbId?: number;
  mediaType?: MediaType;
  note?: string;
}

export interface UniverseMeta {
  id: string;
  name: string;
  shortName: string;
  region: 'Global' | 'Indian' | 'Prestige TV';
  span: string;
  tagline: string;
  description: string;
  mainlineLabel: string;
  legacyLabel?: string;
  alternateLabel?: string;
  accentTone: string;
  featuredTmdbId: number;
  featuredMediaType: MediaType;
  entries: UniverseEntry[];
}

export const UNIVERSE_CATALOG: UniverseMeta[] = [
  // =========================================================================
  // 1. MARVEL CINEMATIC UNIVERSE (COMPLETE 2008–2027)
  // =========================================================================
  {
    id: 'mcu',
    name: 'Marvel Cinematic Universe',
    shortName: 'Marvel MCU',
    region: 'Global',
    span: '2008–2027',
    tagline: 'Complete Release Order · Movies, Disney+, Legacy TV, One-Shots & Specials',
    description:
      'Every theatrical film, Disney+ series season, ABC/Netflix/Hulu/Freeform Legacy Marvel Television season, One-Shot short film, Special Presentation, and upcoming Phase 6 event in strict release order.',
    mainlineLabel: 'MCU',
    legacyLabel: 'Legacy TV',
    alternateLabel: 'Alternate Universe',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 24428,
    featuredMediaType: 'movie',
    entries: [
      // Phase 1 (2008–2012)
      { id: 'mcu-1', title: 'Iron Man', releaseDate: '2008-05-02', displayDate: 'May 2, 2008', year: 2008, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', phaseSubtitle: '2008–2012 · The Beginning of the MCU', tmdbId: 1726, mediaType: 'movie' },
      { id: 'mcu-2', title: 'The Incredible Hulk', releaseDate: '2008-06-13', displayDate: 'Jun 13, 2008', year: 2008, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 1724, mediaType: 'movie' },
      { id: 'mcu-3', title: 'Iron Man 2', releaseDate: '2010-05-07', displayDate: 'May 7, 2010', year: 2010, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 10138, mediaType: 'movie' },
      { id: 'mcu-4', title: 'Thor', releaseDate: '2011-05-06', displayDate: 'May 6, 2011', year: 2011, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 10195, mediaType: 'movie' },
      { id: 'mcu-5', title: 'Captain America: The First Avenger', releaseDate: '2011-07-22', displayDate: 'Jul 22, 2011', year: 2011, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 1771, mediaType: 'movie' },
      { id: 'mcu-6', title: 'Marvel One-Shot: The Consultant', releaseDate: '2011-09-13', displayDate: 'Sep 13, 2011', year: 2011, format: 'short', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 76122, mediaType: 'movie' },
      { id: 'mcu-7', title: "Marvel One-Shot: A Funny Thing Happened on the Way to Thor's Hammer", releaseDate: '2011-10-25', displayDate: 'Oct 25, 2011', year: 2011, format: 'short', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 76535, mediaType: 'movie' },
      { id: 'mcu-8', title: 'The Avengers', releaseDate: '2012-05-04', displayDate: 'May 4, 2012', year: 2012, format: 'movie', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 24428, mediaType: 'movie' },
      { id: 'mcu-9', title: 'Marvel One-Shot: Item 47', releaseDate: '2012-09-25', displayDate: 'Sep 25, 2012', year: 2012, format: 'short', continuity: 'mainline', phase: 'Phase 1 — The Infinity Saga', tmdbId: 119569, mediaType: 'movie' },

      // Phase 2 (2013–2015)
      { id: 'mcu-10', title: 'Iron Man 3', releaseDate: '2013-05-03', displayDate: 'May 3, 2013', year: 2013, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', phaseSubtitle: '2013–2015 · Espionage, Cosmic & Street-Level Expansion', tmdbId: 68721, mediaType: 'movie' },
      { id: 'mcu-11', title: 'Marvel One-Shot: Agent Carter', releaseDate: '2013-09-03', displayDate: 'Sep 3, 2013', year: 2013, format: 'short', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 211387, mediaType: 'movie' },
      { id: 'mcu-12', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 1', releaseDate: '2013-09-24', displayDate: 'Sep 24, 2013', year: 2013, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-13', title: 'Thor: The Dark World', releaseDate: '2013-11-08', displayDate: 'Nov 8, 2013', year: 2013, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 76338, mediaType: 'movie' },
      { id: 'mcu-14', title: 'Marvel One-Shot: All Hail the King', releaseDate: '2014-02-25', displayDate: 'Feb 25, 2014', year: 2014, format: 'short', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 253980, mediaType: 'movie' },
      { id: 'mcu-15', title: 'Captain America: The Winter Soldier', releaseDate: '2014-04-04', displayDate: 'Apr 4, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 100402, mediaType: 'movie' },
      { id: 'mcu-16', title: 'Guardians of the Galaxy', releaseDate: '2014-08-01', displayDate: 'Aug 1, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 118340, mediaType: 'movie' },
      { id: 'mcu-17', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 2', releaseDate: '2014-09-23', displayDate: 'Sep 23, 2014', year: 2014, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-18', title: 'Agent Carter', seasonLabel: 'Season 1', releaseDate: '2015-01-06', displayDate: 'Jan 6, 2015', year: 2015, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 61550, mediaType: 'tv' },
      { id: 'mcu-19', title: 'Daredevil', seasonLabel: 'Season 1', releaseDate: '2015-04-10', displayDate: 'Apr 10, 2015', year: 2015, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 61889, mediaType: 'tv' },
      { id: 'mcu-20', title: 'Avengers: Age of Ultron', releaseDate: '2015-05-01', displayDate: 'May 1, 2015', year: 2015, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 99861, mediaType: 'movie' },
      { id: 'mcu-21', title: 'WHIH Newsfront', seasonLabel: 'Season 1 (Web)', releaseDate: '2015-07-02', displayDate: 'Jul 2, 2015', year: 2015, format: 'short', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', note: 'In-universe viral news lead-in to Ant-Man.' },
      { id: 'mcu-22', title: 'Ant-Man', releaseDate: '2015-07-17', displayDate: 'Jul 17, 2015', year: 2015, format: 'movie', continuity: 'mainline', phase: 'Phase 2 — The Infinity Saga', tmdbId: 102899, mediaType: 'movie' },
      { id: 'mcu-23', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 3', releaseDate: '2015-09-29', displayDate: 'Sep 29, 2015', year: 2015, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-24', title: 'Jessica Jones', seasonLabel: 'Season 1', releaseDate: '2015-11-20', displayDate: 'Nov 20, 2015', year: 2015, format: 'tv', continuity: 'legacy', phase: 'Phase 2 — The Infinity Saga', tmdbId: 38472, mediaType: 'tv' },

      // Phase 3 (2016–2019)
      { id: 'mcu-25', title: 'Agent Carter', seasonLabel: 'Season 2', releaseDate: '2016-01-19', displayDate: 'Jan 19, 2016', year: 2016, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', phaseSubtitle: '2016–2019 · Civil War, Defenders & Endgame', tmdbId: 61550, mediaType: 'tv' },
      { id: 'mcu-26', title: 'Daredevil', seasonLabel: 'Season 2', releaseDate: '2016-03-18', displayDate: 'Mar 18, 2016', year: 2016, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 61889, mediaType: 'tv' },
      { id: 'mcu-27', title: 'WHIH Newsfront', seasonLabel: 'Season 2 (Web)', releaseDate: '2016-04-22', displayDate: 'Apr 22, 2016', year: 2016, format: 'short', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', note: 'In-universe viral news lead-in to Civil War.' },
      { id: 'mcu-28', title: 'Captain America: Civil War', releaseDate: '2016-05-06', displayDate: 'May 6, 2016', year: 2016, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 271110, mediaType: 'movie' },
      { id: 'mcu-29', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 4', releaseDate: '2016-09-20', displayDate: 'Sep 20, 2016', year: 2016, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-30', title: 'Luke Cage', seasonLabel: 'Season 1', releaseDate: '2016-09-30', displayDate: 'Sep 30, 2016', year: 2016, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 62126, mediaType: 'tv' },
      { id: 'mcu-31', title: 'Doctor Strange', releaseDate: '2016-11-04', displayDate: 'Nov 4, 2016', year: 2016, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 284052, mediaType: 'movie' },
      { id: 'mcu-32', title: 'Agents of S.H.I.E.L.D.: Slingshot', seasonLabel: 'Web Miniseries', releaseDate: '2016-12-13', displayDate: 'Dec 13, 2016', year: 2016, format: 'short', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 69087, mediaType: 'tv' },
      { id: 'mcu-33', title: 'Iron Fist', seasonLabel: 'Season 1', releaseDate: '2017-03-17', displayDate: 'Mar 17, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 62127, mediaType: 'tv' },
      { id: 'mcu-34', title: 'Guardians of the Galaxy Vol. 2', releaseDate: '2017-05-05', displayDate: 'May 5, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 283995, mediaType: 'movie' },
      { id: 'mcu-35', title: 'Spider-Man: Homecoming', releaseDate: '2017-07-07', displayDate: 'Jul 7, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 315635, mediaType: 'movie' },
      { id: 'mcu-36', title: 'The Defenders', seasonLabel: 'Miniseries', releaseDate: '2017-08-18', displayDate: 'Aug 18, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 62285, mediaType: 'tv' },
      { id: 'mcu-37', title: 'Inhumans', seasonLabel: 'Season 1', releaseDate: '2017-09-29', displayDate: 'Sep 29, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 68716, mediaType: 'tv' },
      { id: 'mcu-38', title: 'Thor: Ragnarok', releaseDate: '2017-11-03', displayDate: 'Nov 3, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 284053, mediaType: 'movie' },
      { id: 'mcu-39', title: 'The Punisher', seasonLabel: 'Season 1', releaseDate: '2017-11-17', displayDate: 'Nov 17, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 67178, mediaType: 'tv' },
      { id: 'mcu-40', title: 'Runaways', seasonLabel: 'Season 1', releaseDate: '2017-11-21', displayDate: 'Nov 21, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 67466, mediaType: 'tv' },
      { id: 'mcu-41', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 5', releaseDate: '2017-12-01', displayDate: 'Dec 1, 2017', year: 2017, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-42', title: 'Black Panther', releaseDate: '2018-02-16', displayDate: 'Feb 16, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 284054, mediaType: 'movie' },
      { id: 'mcu-43', title: 'Jessica Jones', seasonLabel: 'Season 2', releaseDate: '2018-03-08', displayDate: 'Mar 8, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 38472, mediaType: 'tv' },
      { id: 'mcu-44', title: 'Avengers: Infinity War', releaseDate: '2018-04-27', displayDate: 'Apr 27, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 299536, mediaType: 'movie' },
      { id: 'mcu-45', title: 'Cloak & Dagger', seasonLabel: 'Season 1', releaseDate: '2018-06-07', displayDate: 'Jun 7, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 66190, mediaType: 'tv' },
      { id: 'mcu-46', title: 'Luke Cage', seasonLabel: 'Season 2', releaseDate: '2018-06-22', displayDate: 'Jun 22, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 62126, mediaType: 'tv' },
      { id: 'mcu-47', title: 'Ant-Man and the Wasp', releaseDate: '2018-07-06', displayDate: 'Jul 6, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 363088, mediaType: 'movie' },
      { id: 'mcu-48', title: 'Iron Fist', seasonLabel: 'Season 2', releaseDate: '2018-09-07', displayDate: 'Sep 7, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 62127, mediaType: 'tv' },
      { id: 'mcu-49', title: 'Daredevil', seasonLabel: 'Season 3', releaseDate: '2018-10-19', displayDate: 'Oct 19, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 61889, mediaType: 'tv' },
      { id: 'mcu-50', title: 'Runaways', seasonLabel: 'Season 2', releaseDate: '2018-12-21', displayDate: 'Dec 21, 2018', year: 2018, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 67466, mediaType: 'tv' },
      { id: 'mcu-51', title: 'The Punisher', seasonLabel: 'Season 2', releaseDate: '2019-01-18', displayDate: 'Jan 18, 2019', year: 2019, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 67178, mediaType: 'tv' },
      { id: 'mcu-52', title: 'Captain Marvel', releaseDate: '2019-03-08', displayDate: 'Mar 8, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 299537, mediaType: 'movie' },
      { id: 'mcu-53', title: 'Cloak & Dagger', seasonLabel: 'Season 2', releaseDate: '2019-04-04', displayDate: 'Apr 4, 2019', year: 2019, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 66190, mediaType: 'tv' },
      { id: 'mcu-54', title: 'Avengers: Endgame', releaseDate: '2019-04-26', displayDate: 'Apr 26, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 299534, mediaType: 'movie' },
      { id: 'mcu-55', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 6', releaseDate: '2019-05-10', displayDate: 'May 10, 2019', year: 2019, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-56', title: 'Jessica Jones', seasonLabel: 'Season 3', releaseDate: '2019-06-14', displayDate: 'Jun 14, 2019', year: 2019, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 38472, mediaType: 'tv' },
      { id: 'mcu-57', title: 'Spider-Man: Far From Home', releaseDate: '2019-07-02', displayDate: 'Jul 2, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Phase 3 — The Infinity Saga', tmdbId: 429617, mediaType: 'movie' },
      { id: 'mcu-58', title: 'Runaways', seasonLabel: 'Season 3', releaseDate: '2019-12-13', displayDate: 'Dec 13, 2019', year: 2019, format: 'tv', continuity: 'legacy', phase: 'Phase 3 — The Infinity Saga', tmdbId: 67466, mediaType: 'tv' },

      // Phase 4 (2020–2022)
      { id: 'mcu-59', title: 'Agents of S.H.I.E.L.D.', seasonLabel: 'Season 7', releaseDate: '2020-05-27', displayDate: 'May 27, 2020', year: 2020, format: 'tv', continuity: 'legacy', phase: 'Phase 4 — The Multiverse Saga', phaseSubtitle: '2020–2022 · Disney+ Era & Multiverse Opening', tmdbId: 1403, mediaType: 'tv' },
      { id: 'mcu-60', title: 'WandaVision', seasonLabel: 'Season 1', releaseDate: '2021-01-15', displayDate: 'Jan 15, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 85271, mediaType: 'tv' },
      { id: 'mcu-61', title: 'The Falcon and the Winter Soldier', seasonLabel: 'Season 1', releaseDate: '2021-03-19', displayDate: 'Mar 19, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 88396, mediaType: 'tv' },
      { id: 'mcu-62', title: 'Loki', seasonLabel: 'Season 1', releaseDate: '2021-06-09', displayDate: 'Jun 9, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 84958, mediaType: 'tv' },
      { id: 'mcu-63', title: 'Black Widow', releaseDate: '2021-07-09', displayDate: 'Jul 9, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 497698, mediaType: 'movie' },
      { id: 'mcu-64', title: 'What If...?', seasonLabel: 'Season 1', releaseDate: '2021-08-11', displayDate: 'Aug 11, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 91363, mediaType: 'tv' },
      { id: 'mcu-65', title: 'Shang-Chi and the Legend of the Ten Rings', releaseDate: '2021-09-03', displayDate: 'Sep 3, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 566525, mediaType: 'movie' },
      { id: 'mcu-66', title: 'Eternals', releaseDate: '2021-11-05', displayDate: 'Nov 5, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 524434, mediaType: 'movie' },
      { id: 'mcu-67', title: 'Hawkeye', seasonLabel: 'Season 1', releaseDate: '2021-11-24', displayDate: 'Nov 24, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 88329, mediaType: 'tv' },
      { id: 'mcu-68', title: 'Spider-Man: No Way Home', releaseDate: '2021-12-17', displayDate: 'Dec 17, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 634649, mediaType: 'movie' },
      { id: 'mcu-69', title: 'Moon Knight', seasonLabel: 'Season 1', releaseDate: '2022-03-30', displayDate: 'Mar 30, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 92749, mediaType: 'tv' },
      { id: 'mcu-70', title: 'Doctor Strange in the Multiverse of Madness', releaseDate: '2022-05-06', displayDate: 'May 6, 2022', year: 2022, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 453395, mediaType: 'movie' },
      { id: 'mcu-71', title: 'Ms. Marvel', seasonLabel: 'Season 1', releaseDate: '2022-06-08', displayDate: 'Jun 8, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 92782, mediaType: 'tv' },
      { id: 'mcu-72', title: 'Thor: Love and Thunder', releaseDate: '2022-07-08', displayDate: 'Jul 8, 2022', year: 2022, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 616037, mediaType: 'movie' },
      { id: 'mcu-73', title: 'I Am Groot', seasonLabel: 'Season 1 (Shorts)', releaseDate: '2022-08-10', displayDate: 'Aug 10, 2022', year: 2022, format: 'short', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 114479, mediaType: 'tv' },
      { id: 'mcu-74', title: 'She-Hulk: Attorney at Law', seasonLabel: 'Season 1', releaseDate: '2022-08-18', displayDate: 'Aug 18, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 92783, mediaType: 'tv' },
      { id: 'mcu-75', title: 'Werewolf by Night', releaseDate: '2022-10-07', displayDate: 'Oct 7, 2022', year: 2022, format: 'special', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 894205, mediaType: 'movie' },
      { id: 'mcu-76', title: 'Black Panther: Wakanda Forever', releaseDate: '2022-11-11', displayDate: 'Nov 11, 2022', year: 2022, format: 'movie', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 505642, mediaType: 'movie' },
      { id: 'mcu-77', title: 'The Guardians of the Galaxy Holiday Special', releaseDate: '2022-11-25', displayDate: 'Nov 25, 2022', year: 2022, format: 'special', continuity: 'mainline', phase: 'Phase 4 — The Multiverse Saga', tmdbId: 774752, mediaType: 'movie' },

      // Phase 5 (2023–2025)
      { id: 'mcu-78', title: 'Ant-Man and the Wasp: Quantumania', releaseDate: '2023-02-17', displayDate: 'Feb 17, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', phaseSubtitle: '2023–2025 · Multiverse Collision & New Avengers', tmdbId: 640146, mediaType: 'movie' },
      { id: 'mcu-79', title: 'Guardians of the Galaxy Vol. 3', releaseDate: '2023-05-05', displayDate: 'May 5, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 447365, mediaType: 'movie' },
      { id: 'mcu-80', title: 'Secret Invasion', seasonLabel: 'Miniseries', releaseDate: '2023-06-21', displayDate: 'Jun 21, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 114472, mediaType: 'tv' },
      { id: 'mcu-81', title: 'I Am Groot', seasonLabel: 'Season 2 (Shorts)', releaseDate: '2023-09-06', displayDate: 'Sep 6, 2023', year: 2023, format: 'short', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 114479, mediaType: 'tv' },
      { id: 'mcu-82', title: 'Loki', seasonLabel: 'Season 2', releaseDate: '2023-10-05', displayDate: 'Oct 5, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 84958, mediaType: 'tv' },
      { id: 'mcu-83', title: 'The Marvels', releaseDate: '2023-11-10', displayDate: 'Nov 10, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 609681, mediaType: 'movie' },
      { id: 'mcu-84', title: 'What If...?', seasonLabel: 'Season 2', releaseDate: '2023-12-22', displayDate: 'Dec 22, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 91363, mediaType: 'tv' },
      { id: 'mcu-85', title: 'Echo', seasonLabel: 'Season 1', releaseDate: '2024-01-09', displayDate: 'Jan 9, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 122226, mediaType: 'tv' },
      { id: 'mcu-86', title: "X-Men '97", seasonLabel: 'Season 1', releaseDate: '2024-03-20', displayDate: 'Mar 20, 2024', year: 2024, format: 'tv', continuity: 'alternate', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 138502, mediaType: 'tv' },
      { id: 'mcu-87', title: 'Deadpool & Wolverine', releaseDate: '2024-07-26', displayDate: 'Jul 26, 2024', year: 2024, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 533535, mediaType: 'movie' },
      { id: 'mcu-88', title: 'Agatha All Along', seasonLabel: 'Season 1', releaseDate: '2024-09-18', displayDate: 'Sep 18, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 138501, mediaType: 'tv' },
      { id: 'mcu-89', title: 'What If...?', seasonLabel: 'Season 3', releaseDate: '2024-12-22', displayDate: 'Dec 22, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 91363, mediaType: 'tv' },
      { id: 'mcu-90', title: 'Your Friendly Neighborhood Spider-Man', seasonLabel: 'Season 1', releaseDate: '2025-01-29', displayDate: 'Jan 29, 2025', year: 2025, format: 'tv', continuity: 'alternate', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 138503, mediaType: 'tv' },
      { id: 'mcu-91', title: 'Captain America: Brave New World', releaseDate: '2025-02-14', displayDate: 'Feb 14, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 822119, mediaType: 'movie' },
      { id: 'mcu-92', title: 'Daredevil: Born Again', seasonLabel: 'Season 1', releaseDate: '2025-03-04', displayDate: 'Mar 4, 2025', year: 2025, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 202555, mediaType: 'tv' },
      { id: 'mcu-93', title: 'Thunderbolts*', releaseDate: '2025-05-02', displayDate: 'May 2, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 986056, mediaType: 'movie' },
      { id: 'mcu-94', title: 'Ironheart', seasonLabel: 'Season 1', releaseDate: '2025-06-24', displayDate: 'Jun 24, 2025', year: 2025, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 114471, mediaType: 'tv' },
      { id: 'mcu-95', title: 'The Fantastic Four: First Steps', releaseDate: '2025-07-25', displayDate: 'Jul 25, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 617126, mediaType: 'movie' },
      { id: 'mcu-96', title: 'Eyes of Wakanda', seasonLabel: 'Season 1', releaseDate: '2025-08-01', displayDate: 'Aug 1, 2025', year: 2025, format: 'tv', continuity: 'mainline', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 241554, mediaType: 'tv' },
      { id: 'mcu-97', title: 'Marvel Zombies', seasonLabel: 'Season 1', releaseDate: '2025-09-24', displayDate: 'Sep 24, 2025', year: 2025, format: 'tv', continuity: 'alternate', phase: 'Phase 5 — The Multiverse Saga', tmdbId: 138505, mediaType: 'tv' },

      // Phase 6 (2026–2027)
      { id: 'mcu-98', title: 'Wonder Man', seasonLabel: 'Season 1', releaseDate: '2026-01-27', displayDate: 'Jan 27, 2026', year: 2026, format: 'tv', continuity: 'mainline', phase: 'Phase 6 — The Multiverse Saga', phaseSubtitle: '2026–2027 · Road to Doomsday & Secret Wars', tmdbId: 198178, mediaType: 'tv' },
      { id: 'mcu-99', title: 'Daredevil: Born Again', seasonLabel: 'Season 2', releaseDate: '2026-03-24', displayDate: 'Mar 24, 2026', year: 2026, format: 'tv', continuity: 'mainline', phase: 'Phase 6 — The Multiverse Saga', tmdbId: 202555, mediaType: 'tv' },
      { id: 'mcu-100', title: "X-Men '97", seasonLabel: 'Season 2', releaseDate: '2026-07-01', displayDate: 'Jul 1, 2026', year: 2026, format: 'tv', continuity: 'alternate', phase: 'Phase 6 — The Multiverse Saga', tmdbId: 138502, mediaType: 'tv' },
      { id: 'mcu-101', title: 'Spider-Man: Brand New Day', releaseDate: '2026-07-31', displayDate: 'Jul 31, 2026', year: 2026, format: 'movie', continuity: 'mainline', phase: 'Phase 6 — The Multiverse Saga', tmdbId: 969681, mediaType: 'movie' },
      { id: 'mcu-102', title: 'Avengers: Endgame Encore', releaseDate: '2026-09-25', displayDate: 'Sep 25, 2026', year: 2026, format: 'special', continuity: 'mainline', phase: 'Phase 6 — The Multiverse Saga', tmdbId: 299534, mediaType: 'movie', note: 'Theatrical re-release with additional footage.' },
      { id: 'mcu-103', title: 'VisionQuest', seasonLabel: 'Season 1', releaseDate: '2026-10-13', displayDate: 'Oct 13, 2026', year: 2026, format: 'tv', continuity: 'mainline', phase: 'Phase 6 — The Multiverse Saga', tmdbId: 213191, mediaType: 'tv' },

      // Upcoming Phase 6 Events
      { id: 'mcu-104', title: 'Avengers: Doomsday', releaseDate: '2026-12-18', displayDate: 'Dec 18, 2026', year: 2026, format: 'movie', continuity: 'upcoming', phase: 'Phase 6 — Upcoming Events', tmdbId: 1003596, mediaType: 'movie' },
      { id: 'mcu-105', title: 'Avengers: Secret Wars', releaseDate: '2027-12-17', displayDate: 'Dec 17, 2027', year: 2027, format: 'movie', continuity: 'upcoming', phase: 'Phase 6 — Upcoming Events', tmdbId: 1003598, mediaType: 'movie' },

      // Bonus Shorts & Documentaries
      { id: 'mcu-b1', title: 'Team Thor: Part 1', releaseDate: '2016-08-28', displayDate: '2016', year: 2016, format: 'short', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 413279, mediaType: 'movie', note: 'Comedic mockumentary of Thor living on Earth.' },
      { id: 'mcu-b2', title: 'Team Thor: Part 2', releaseDate: '2017-02-14', displayDate: '2017', year: 2017, format: 'short', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 441829, mediaType: 'movie', note: 'Thor and Darryl’s roommate saga continues.' },
      { id: 'mcu-b3', title: 'Team Darryl', releaseDate: '2018-02-20', displayDate: '2018', year: 2018, format: 'short', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 507441, mediaType: 'movie', note: 'Darryl moves in with the Grandmaster.' },
      { id: 'mcu-b4', title: "Peter's To-Do List", releaseDate: '2019-09-17', displayDate: '2019', year: 2019, format: 'short', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 632617, mediaType: 'movie', note: 'Far From Home bonus short film.' },
      { id: 'mcu-b5', title: 'Marvel Studios: Expanding the Universe', releaseDate: '2019-11-12', displayDate: '2019', year: 2019, format: 'doc', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries' },
      { id: 'mcu-b6', title: "Marvel's 616", releaseDate: '2020-11-20', displayDate: '2020', year: 2020, format: 'doc', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 109134, mediaType: 'tv' },
      { id: 'mcu-b7', title: 'Marvel Studios: Legends', releaseDate: '2021-01-08', displayDate: '2021', year: 2021, format: 'doc', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 114695, mediaType: 'tv' },
      { id: 'mcu-b8', title: 'Marvel Studios: Assembled', releaseDate: '2021-03-12', displayDate: '2021', year: 2021, format: 'doc', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 118924, mediaType: 'tv' },
      { id: 'mcu-b9', title: 'MPower', releaseDate: '2023-03-08', displayDate: '2023', year: 2023, format: 'doc', continuity: 'bonus', phase: 'Bonus Shorts & Documentaries', tmdbId: 221265, mediaType: 'tv' },
    ],
  },

  // =========================================================================
  // 2. STAR WARS COMPLETE GALAXY (1977–2026)
  // =========================================================================
  {
    id: 'star-wars',
    name: 'Star Wars Complete Galaxy',
    shortName: 'Star Wars',
    region: 'Global',
    span: '1977–2026',
    tagline: 'Skywalker Saga, Anthology Films, Live-Action & Animated TV Seasons',
    description:
      'Every theatrical film, animated series, and Disney+ live-action season from a galaxy far, far away in complete release order.',
    mainlineLabel: 'Canon',
    alternateLabel: 'Anthology / Visions',
    accentTone: 'from-white/15 via-zinc-300/5 to-transparent',
    featuredTmdbId: 11,
    featuredMediaType: 'movie',
    entries: [
      { id: 'sw-1', title: 'Star Wars: Episode IV — A New Hope', releaseDate: '1977-05-25', displayDate: 'May 25, 1977', year: 1977, format: 'movie', continuity: 'mainline', phase: 'Original Trilogy (1977–1983)', tmdbId: 11, mediaType: 'movie' },
      { id: 'sw-2', title: 'Star Wars: Episode V — The Empire Strikes Back', releaseDate: '1980-05-21', displayDate: 'May 21, 1980', year: 1980, format: 'movie', continuity: 'mainline', phase: 'Original Trilogy (1977–1983)', tmdbId: 1891, mediaType: 'movie' },
      { id: 'sw-3', title: 'Star Wars: Episode VI — Return of the Jedi', releaseDate: '1983-05-25', displayDate: 'May 25, 1983', year: 1983, format: 'movie', continuity: 'mainline', phase: 'Original Trilogy (1977–1983)', tmdbId: 1892, mediaType: 'movie' },
      { id: 'sw-4', title: 'Star Wars: Episode I — The Phantom Menace', releaseDate: '1999-05-19', displayDate: 'May 19, 1999', year: 1999, format: 'movie', continuity: 'mainline', phase: 'Prequel & Clone Wars Era (1999–2014)', tmdbId: 1893, mediaType: 'movie' },
      { id: 'sw-5', title: 'Star Wars: Episode II — Attack of the Clones', releaseDate: '2002-05-16', displayDate: 'May 16, 2002', year: 2002, format: 'movie', continuity: 'mainline', phase: 'Prequel & Clone Wars Era (1999–2014)', tmdbId: 1894, mediaType: 'movie' },
      { id: 'sw-6', title: 'Star Wars: Episode III — Revenge of the Sith', releaseDate: '2005-05-19', displayDate: 'May 19, 2005', year: 2005, format: 'movie', continuity: 'mainline', phase: 'Prequel & Clone Wars Era (1999–2014)', tmdbId: 1895, mediaType: 'movie' },
      { id: 'sw-7', title: 'Star Wars: The Clone Wars', seasonLabel: 'Seasons 1–7', releaseDate: '2008-10-03', displayDate: 'Oct 3, 2008', year: 2008, format: 'tv', continuity: 'mainline', phase: 'Prequel & Clone Wars Era (1999–2014)', tmdbId: 4194, mediaType: 'tv' },
      { id: 'sw-8', title: 'Star Wars Rebels', seasonLabel: 'Seasons 1–4', releaseDate: '2014-10-03', displayDate: 'Oct 3, 2014', year: 2014, format: 'tv', continuity: 'mainline', phase: 'Prequel & Clone Wars Era (1999–2014)', tmdbId: 60554, mediaType: 'tv' },
      { id: 'sw-9', title: 'Star Wars: The Force Awakens', releaseDate: '2015-12-18', displayDate: 'Dec 18, 2015', year: 2015, format: 'movie', continuity: 'mainline', phase: 'Sequel & Anthology Era (2015–2019)', tmdbId: 140607, mediaType: 'movie' },
      { id: 'sw-10', title: 'Rogue One: A Star Wars Story', releaseDate: '2016-12-16', displayDate: 'Dec 16, 2016', year: 2016, format: 'movie', continuity: 'mainline', phase: 'Sequel & Anthology Era (2015–2019)', tmdbId: 330459, mediaType: 'movie' },
      { id: 'sw-11', title: 'Star Wars: The Last Jedi', releaseDate: '2017-12-15', displayDate: 'Dec 15, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Sequel & Anthology Era (2015–2019)', tmdbId: 181808, mediaType: 'movie' },
      { id: 'sw-12', title: 'Solo: A Star Wars Story', releaseDate: '2018-05-25', displayDate: 'May 25, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Sequel & Anthology Era (2015–2019)', tmdbId: 348350, mediaType: 'movie' },
      { id: 'sw-13', title: 'The Mandalorian', seasonLabel: 'Season 1', releaseDate: '2019-11-12', displayDate: 'Nov 12, 2019', year: 2019, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 82856, mediaType: 'tv' },
      { id: 'sw-14', title: 'Star Wars: The Rise of Skywalker', releaseDate: '2019-12-20', displayDate: 'Dec 20, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Sequel & Anthology Era (2015–2019)', tmdbId: 181812, mediaType: 'movie' },
      { id: 'sw-15', title: 'The Mandalorian', seasonLabel: 'Season 2', releaseDate: '2020-10-30', displayDate: 'Oct 30, 2020', year: 2020, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 82856, mediaType: 'tv' },
      { id: 'sw-16', title: 'Star Wars: The Bad Batch', seasonLabel: 'Seasons 1–3', releaseDate: '2021-05-04', displayDate: 'May 4, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 105971, mediaType: 'tv' },
      { id: 'sw-17', title: 'Star Wars: Visions', seasonLabel: 'Volumes 1–2', releaseDate: '2021-09-22', displayDate: 'Sep 22, 2021', year: 2021, format: 'tv', continuity: 'alternate', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 114478, mediaType: 'tv' },
      { id: 'sw-18', title: 'The Book of Boba Fett', seasonLabel: 'Season 1', releaseDate: '2021-12-29', displayDate: 'Dec 29, 2021', year: 2021, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 115036, mediaType: 'tv' },
      { id: 'sw-19', title: 'Obi-Wan Kenobi', seasonLabel: 'Miniseries', releaseDate: '2022-05-27', displayDate: 'May 27, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 92830, mediaType: 'tv' },
      { id: 'sw-20', title: 'Andor', seasonLabel: 'Season 1', releaseDate: '2022-09-21', displayDate: 'Sep 21, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 83867, mediaType: 'tv' },
      { id: 'sw-21', title: 'Star Wars: Tales of the Jedi', seasonLabel: 'Anthology Shorts', releaseDate: '2022-10-26', displayDate: 'Oct 26, 2022', year: 2022, format: 'short', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 203085, mediaType: 'tv' },
      { id: 'sw-22', title: 'The Mandalorian', seasonLabel: 'Season 3', releaseDate: '2023-03-01', displayDate: 'Mar 1, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 82856, mediaType: 'tv' },
      { id: 'sw-23', title: 'Ahsoka', seasonLabel: 'Season 1', releaseDate: '2023-08-22', displayDate: 'Aug 22, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 114461, mediaType: 'tv' },
      { id: 'sw-24', title: 'The Acolyte', seasonLabel: 'Season 1', releaseDate: '2024-06-04', displayDate: 'Jun 4, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 114479, mediaType: 'tv' },
      { id: 'sw-25', title: 'Star Wars: Skeleton Crew', seasonLabel: 'Season 1', releaseDate: '2024-12-02', displayDate: 'Dec 2, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 202879, mediaType: 'tv' },
      { id: 'sw-26', title: 'Andor', seasonLabel: 'Season 2', releaseDate: '2025-04-22', displayDate: 'Apr 22, 2025', year: 2025, format: 'tv', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 83867, mediaType: 'tv' },
      { id: 'sw-27', title: 'The Mandalorian and Grogu', releaseDate: '2026-05-22', displayDate: 'May 22, 2026', year: 2026, format: 'movie', continuity: 'mainline', phase: 'Disney+ Expansion Era (2019–2026)', tmdbId: 1228246, mediaType: 'movie' },
    ],
  },

  // =========================================================================
  // 3. DC MULTIVERSE (DCU · DCEU · ELSEWORLDS)
  // =========================================================================
  {
    id: 'dc',
    name: 'DC Multiverse (DCU · DCEU · Elseworlds)',
    shortName: 'DC Universe',
    region: 'Global',
    span: '2005–2026',
    tagline: 'New DCU Chapter One, Complete DCEU Legacy & Landmark Elseworlds',
    description:
      'From Christopher Nolan’s Gotham Noir trilogy and the full DCEU timeline to Matt Reeves’ Batman/Penguin crime saga and James Gunn’s new DCU Chapter One.',
    mainlineLabel: 'New DCU',
    legacyLabel: 'DCEU Legacy',
    alternateLabel: 'Elseworlds',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 155,
    featuredMediaType: 'movie',
    entries: [
      { id: 'dc-1', title: 'Batman Begins', releaseDate: '2005-06-15', displayDate: 'Jun 15, 2005', year: 2005, format: 'movie', continuity: 'alternate', phase: 'Landmark Elseworlds Classics', tmdbId: 272, mediaType: 'movie' },
      { id: 'dc-2', title: 'The Dark Knight', releaseDate: '2008-07-18', displayDate: 'Jul 18, 2008', year: 2008, format: 'movie', continuity: 'alternate', phase: 'Landmark Elseworlds Classics', tmdbId: 155, mediaType: 'movie' },
      { id: 'dc-3', title: 'The Dark Knight Rises', releaseDate: '2012-07-20', displayDate: 'Jul 20, 2012', year: 2012, format: 'movie', continuity: 'alternate', phase: 'Landmark Elseworlds Classics', tmdbId: 49026, mediaType: 'movie' },
      { id: 'dc-4', title: 'Man of Steel', releaseDate: '2013-06-14', displayDate: 'Jun 14, 2013', year: 2013, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 49521, mediaType: 'movie' },
      { id: 'dc-5', title: 'Batman v Superman: Dawn of Justice', releaseDate: '2016-03-25', displayDate: 'Mar 25, 2016', year: 2016, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 209112, mediaType: 'movie' },
      { id: 'dc-6', title: 'Suicide Squad', releaseDate: '2016-08-05', displayDate: 'Aug 5, 2016', year: 2016, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 297761, mediaType: 'movie' },
      { id: 'dc-7', title: 'Wonder Woman', releaseDate: '2017-06-02', displayDate: 'Jun 2, 2017', year: 2017, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 297762, mediaType: 'movie' },
      { id: 'dc-8', title: 'Aquaman', releaseDate: '2018-12-21', displayDate: 'Dec 21, 2018', year: 2018, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 297802, mediaType: 'movie' },
      { id: 'dc-9', title: 'Shazam!', releaseDate: '2019-04-05', displayDate: 'Apr 5, 2019', year: 2019, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 287947, mediaType: 'movie' },
      { id: 'dc-10', title: 'Joker', releaseDate: '2019-10-04', displayDate: 'Oct 4, 2019', year: 2019, format: 'movie', continuity: 'alternate', phase: 'Modern Elseworlds (Gotham Crime Saga)', tmdbId: 475557, mediaType: 'movie' },
      { id: 'dc-11', title: 'Birds of Prey', releaseDate: '2020-02-07', displayDate: 'Feb 7, 2020', year: 2020, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 495764, mediaType: 'movie' },
      { id: 'dc-12', title: "Zack Snyder's Justice League", releaseDate: '2021-03-18', displayDate: 'Mar 18, 2021', year: 2021, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 791373, mediaType: 'movie' },
      { id: 'dc-13', title: 'The Suicide Squad', releaseDate: '2021-08-06', displayDate: 'Aug 6, 2021', year: 2021, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 436969, mediaType: 'movie' },
      { id: 'dc-14', title: 'Peacemaker', seasonLabel: 'Season 1', releaseDate: '2022-01-13', displayDate: 'Jan 13, 2022', year: 2022, format: 'tv', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 110492, mediaType: 'tv' },
      { id: 'dc-15', title: 'The Batman', releaseDate: '2022-03-04', displayDate: 'Mar 4, 2022', year: 2022, format: 'movie', continuity: 'alternate', phase: 'Modern Elseworlds (Gotham Crime Saga)', tmdbId: 414906, mediaType: 'movie' },
      { id: 'dc-16', title: 'Black Adam', releaseDate: '2022-10-21', displayDate: 'Oct 21, 2022', year: 2022, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 436270, mediaType: 'movie' },
      { id: 'dc-17', title: 'The Flash', releaseDate: '2023-06-16', displayDate: 'Jun 16, 2023', year: 2023, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 298618, mediaType: 'movie' },
      { id: 'dc-18', title: 'Blue Beetle', releaseDate: '2023-08-18', displayDate: 'Aug 18, 2023', year: 2023, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 565770, mediaType: 'movie' },
      { id: 'dc-19', title: 'Aquaman and the Lost Kingdom', releaseDate: '2023-12-22', displayDate: 'Dec 22, 2023', year: 2023, format: 'movie', continuity: 'legacy', phase: 'DCEU — Snyder & Justice League Era (2013–2023)', tmdbId: 572802, mediaType: 'movie' },
      { id: 'dc-20', title: 'The Penguin', seasonLabel: 'Miniseries', releaseDate: '2024-09-19', displayDate: 'Sep 19, 2024', year: 2024, format: 'tv', continuity: 'alternate', phase: 'Modern Elseworlds (Gotham Crime Saga)', tmdbId: 194764, mediaType: 'tv' },
      { id: 'dc-21', title: 'Creature Commandos', seasonLabel: 'Season 1', releaseDate: '2024-12-05', displayDate: 'Dec 5, 2024', year: 2024, format: 'tv', continuity: 'mainline', phase: 'DCU Chapter One — Gods and Monsters (2024–2026)', tmdbId: 219852, mediaType: 'tv' },
      { id: 'dc-22', title: 'Superman', releaseDate: '2025-07-11', displayDate: 'Jul 11, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'DCU Chapter One — Gods and Monsters (2024–2026)', tmdbId: 1061474, mediaType: 'movie' },
      { id: 'dc-23', title: 'Peacemaker', seasonLabel: 'Season 2', releaseDate: '2025-08-21', displayDate: 'Aug 21, 2025', year: 2025, format: 'tv', continuity: 'mainline', phase: 'DCU Chapter One — Gods and Monsters (2024–2026)', tmdbId: 110492, mediaType: 'tv' },
      { id: 'dc-24', title: 'Supergirl: Woman of Tomorrow', releaseDate: '2026-06-26', displayDate: 'Jun 26, 2026', year: 2026, format: 'movie', continuity: 'mainline', phase: 'DCU Chapter One — Gods and Monsters (2024–2026)', tmdbId: 1084242, mediaType: 'movie' },
      { id: 'dc-25', title: 'Lanterns', seasonLabel: 'Season 1', releaseDate: '2026-09-01', displayDate: '2026', year: 2026, format: 'tv', continuity: 'mainline', phase: 'DCU Chapter One — Gods and Monsters (2024–2026)', tmdbId: 219854, mediaType: 'tv' },
    ],
  },

  // =========================================================================
  // 4. YRF SPY UNIVERSE (INDIA)
  // =========================================================================
  {
    id: 'yrf-spy',
    name: 'YRF Spy Universe',
    shortName: 'YRF Spy',
    region: 'Indian',
    span: '2012–2026',
    tagline: 'Tiger · Kabir · Pathaan — India’s Flagship Espionage Universe',
    description:
      'Yash Raj Films’ interconnected high-octane Indian spy thriller universe uniting Tiger, Kabir, and Pathaan across theatrical blockbusters.',
    mainlineLabel: 'YRF Spy',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 864692,
    featuredMediaType: 'movie',
    entries: [
      { id: 'yrf-1', title: 'Ek Tha Tiger', releaseDate: '2012-08-15', displayDate: 'Aug 15, 2012', year: 2012, format: 'movie', continuity: 'mainline', phase: 'Origin Missions (2012–2019)', tmdbId: 121606, mediaType: 'movie' },
      { id: 'yrf-2', title: 'Tiger Zinda Hai', releaseDate: '2017-12-22', displayDate: 'Dec 22, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Origin Missions (2012–2019)', tmdbId: 441614, mediaType: 'movie' },
      { id: 'yrf-3', title: 'War', releaseDate: '2019-10-02', displayDate: 'Oct 2, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Origin Missions (2012–2019)', tmdbId: 585268, mediaType: 'movie' },
      { id: 'yrf-4', title: 'Pathaan', releaseDate: '2023-01-25', displayDate: 'Jan 25, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Crossover Era (2023–2026)', tmdbId: 864692, mediaType: 'movie' },
      { id: 'yrf-5', title: 'Tiger 3', releaseDate: '2023-11-12', displayDate: 'Nov 12, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Crossover Era (2023–2026)', tmdbId: 811634, mediaType: 'movie' },
      { id: 'yrf-6', title: 'War 2', releaseDate: '2025-08-14', displayDate: 'Aug 14, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Crossover Era (2023–2026)', tmdbId: 1110358, mediaType: 'movie' },
      { id: 'yrf-7', title: 'Alpha', releaseDate: '2026-12-25', displayDate: '2026', year: 2026, format: 'movie', continuity: 'upcoming', phase: 'Upcoming Missions', tmdbId: 1280982, mediaType: 'movie' },
    ],
  },

  // =========================================================================
  // 5. MADDOCK HORROR-COMEDY UNIVERSE (INDIA)
  // =========================================================================
  {
    id: 'maddock',
    name: 'Maddock Supernatural Universe',
    shortName: 'Maddock Horror',
    region: 'Indian',
    span: '2018–2026',
    tagline: 'Stree · Bhediya · Munjya · Thama — Indian Folklore Horror-Comedy',
    description:
      'India’s beloved folklore horror-comedy shared universe spanning Chanderi, Ziro, Konkan, and supernatural crossovers.',
    mainlineLabel: 'MHCU',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 1106819,
    featuredMediaType: 'movie',
    entries: [
      { id: 'mad-1', title: 'Stree', releaseDate: '2018-08-31', displayDate: 'Aug 31, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Folklore Origins (2018–2024)', tmdbId: 533985, mediaType: 'movie' },
      { id: 'mad-2', title: 'Bhediya', releaseDate: '2022-11-25', displayDate: 'Nov 25, 2022', year: 2022, format: 'movie', continuity: 'mainline', phase: 'Folklore Origins (2018–2024)', tmdbId: 800407, mediaType: 'movie' },
      { id: 'mad-3', title: 'Munjya', releaseDate: '2024-06-07', displayDate: 'Jun 7, 2024', year: 2024, format: 'movie', continuity: 'mainline', phase: 'Folklore Origins (2018–2024)', tmdbId: 1219426, mediaType: 'movie' },
      { id: 'mad-4', title: 'Stree 2: Sarkate Ka Aatank', releaseDate: '2024-08-15', displayDate: 'Aug 15, 2024', year: 2024, format: 'movie', continuity: 'mainline', phase: 'Folklore Origins (2018–2024)', tmdbId: 1106819, mediaType: 'movie' },
      { id: 'mad-5', title: 'Thama', releaseDate: '2025-10-21', displayDate: 'Oct 21, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Supernatural Expansion (2025–2026)', tmdbId: 1221404, mediaType: 'movie' },
      { id: 'mad-6', title: 'Shakti Shalini', releaseDate: '2026-12-24', displayDate: 'Dec 24, 2026', year: 2026, format: 'movie', continuity: 'upcoming', phase: 'Upcoming Folklore' },
    ],
  },

  // =========================================================================
  // 6. LCU — LOKESH CINEMATIC UNIVERSE (INDIA)
  // =========================================================================
  {
    id: 'lcu',
    name: 'Lokesh Cinematic Universe (LCU)',
    shortName: 'LCU',
    region: 'Indian',
    span: '2019–2026',
    tagline: 'Kaithi · Vikram · Leo — Gritty Tamil Action-Thriller Universe',
    description:
      'Lokesh Kanagaraj’s interconnected vigilante and cartel-war universe led by Dilli, Agent Vikram, and Leo Das.',
    mainlineLabel: 'LCU',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 760104,
    featuredMediaType: 'movie',
    entries: [
      { id: 'lcu-1', title: 'Kaithi', releaseDate: '2019-10-25', displayDate: 'Oct 25, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Cartel War Trilogy (2019–2023)', tmdbId: 615173, mediaType: 'movie' },
      { id: 'lcu-2', title: 'Vikram', releaseDate: '2022-06-03', displayDate: 'Jun 3, 2022', year: 2022, format: 'movie', continuity: 'mainline', phase: 'Cartel War Trilogy (2019–2023)', tmdbId: 760104, mediaType: 'movie' },
      { id: 'lcu-3', title: 'Leo', releaseDate: '2023-10-19', displayDate: 'Oct 19, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Cartel War Trilogy (2019–2023)', tmdbId: 949229, mediaType: 'movie' },
      { id: 'lcu-4', title: 'Benz', releaseDate: '2026-08-14', displayDate: '2026', year: 2026, format: 'movie', continuity: 'upcoming', phase: 'Upcoming LCU Chapters' },
      { id: 'lcu-5', title: 'Kaithi 2', releaseDate: '2027-01-01', displayDate: 'TBA', year: 2027, format: 'movie', continuity: 'upcoming', phase: 'Upcoming LCU Chapters' },
    ],
  },

  // =========================================================================
  // 7. WIZARDING WORLD (HARRY POTTER + FANTASTIC BEASTS)
  // =========================================================================
  {
    id: 'wizarding-world',
    name: 'Wizarding World',
    shortName: 'Wizarding World',
    region: 'Global',
    span: '2001–2026',
    tagline: 'Harry Potter Octology, Fantastic Beasts Trilogy & Reunion Special',
    description:
      'Every theatrical chapter of the Wizarding World from Privet Drive to Hogwarts, Newt Scamander’s prequels, and the anniversary special.',
    mainlineLabel: 'Hogwarts',
    legacyLabel: 'Prequels',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 671,
    featuredMediaType: 'movie',
    entries: [
      { id: 'ww-1', title: "Harry Potter and the Philosopher's Stone", releaseDate: '2001-11-16', displayDate: 'Nov 16, 2001', year: 2001, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 671, mediaType: 'movie' },
      { id: 'ww-2', title: 'Harry Potter and the Chamber of Secrets', releaseDate: '2002-11-15', displayDate: 'Nov 15, 2002', year: 2002, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 672, mediaType: 'movie' },
      { id: 'ww-3', title: 'Harry Potter and the Prisoner of Azkaban', releaseDate: '2004-06-04', displayDate: 'Jun 4, 2004', year: 2004, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 673, mediaType: 'movie' },
      { id: 'ww-4', title: 'Harry Potter and the Goblet of Fire', releaseDate: '2005-11-18', displayDate: 'Nov 18, 2005', year: 2005, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 674, mediaType: 'movie' },
      { id: 'ww-5', title: 'Harry Potter and the Order of the Phoenix', releaseDate: '2007-07-11', displayDate: 'Jul 11, 2007', year: 2007, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 675, mediaType: 'movie' },
      { id: 'ww-6', title: 'Harry Potter and the Half-Blood Prince', releaseDate: '2009-07-15', displayDate: 'Jul 15, 2009', year: 2009, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 767, mediaType: 'movie' },
      { id: 'ww-7', title: 'Harry Potter and the Deathly Hallows – Part 1', releaseDate: '2010-11-19', displayDate: 'Nov 19, 2010', year: 2010, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 12444, mediaType: 'movie' },
      { id: 'ww-8', title: 'Harry Potter and the Deathly Hallows – Part 2', releaseDate: '2011-07-15', displayDate: 'Jul 15, 2011', year: 2011, format: 'movie', continuity: 'mainline', phase: 'Harry Potter Octology (2001–2011)', tmdbId: 12445, mediaType: 'movie' },
      { id: 'ww-9', title: 'Fantastic Beasts and Where to Find Them', releaseDate: '2016-11-18', displayDate: 'Nov 18, 2016', year: 2016, format: 'movie', continuity: 'legacy', phase: 'Fantastic Beasts Prequels (2016–2022)', tmdbId: 259316, mediaType: 'movie' },
      { id: 'ww-10', title: 'Fantastic Beasts: The Crimes of Grindelwald', releaseDate: '2018-11-16', displayDate: 'Nov 16, 2018', year: 2018, format: 'movie', continuity: 'legacy', phase: 'Fantastic Beasts Prequels (2016–2022)', tmdbId: 338952, mediaType: 'movie' },
      { id: 'ww-11', title: 'Harry Potter 20th Anniversary: Return to Hogwarts', releaseDate: '2022-01-01', displayDate: 'Jan 1, 2022', year: 2022, format: 'special', continuity: 'bonus', phase: 'Specials & Documentaries', tmdbId: 899082, mediaType: 'movie' },
      { id: 'ww-12', title: 'Fantastic Beasts: The Secrets of Dumbledore', releaseDate: '2022-04-15', displayDate: 'Apr 15, 2022', year: 2022, format: 'movie', continuity: 'legacy', phase: 'Fantastic Beasts Prequels (2016–2022)', tmdbId: 338953, mediaType: 'movie' },
    ],
  },

  // =========================================================================
  // 8. MIDDLE-EARTH (LOTR + HOBBIT + RINGS OF POWER)
  // =========================================================================
  {
    id: 'middle-earth',
    name: 'Middle-earth Complete Saga',
    shortName: 'Middle-earth',
    region: 'Global',
    span: '2001–2026',
    tagline: 'Lord of the Rings, The Hobbit, Rings of Power & War of the Rohirrim',
    description:
      'Peter Jackson’s landmark six-film saga paired with Amazon’s Second Age television epic and anime feature.',
    mainlineLabel: 'Film Saga',
    alternateLabel: 'Second Age Series',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 120,
    featuredMediaType: 'movie',
    entries: [
      { id: 'me-1', title: 'The Lord of the Rings: The Fellowship of the Ring', releaseDate: '2001-12-19', displayDate: 'Dec 19, 2001', year: 2001, format: 'movie', continuity: 'mainline', phase: 'The Lord of the Rings Trilogy (2001–2003)', tmdbId: 120, mediaType: 'movie' },
      { id: 'me-2', title: 'The Lord of the Rings: The Two Towers', releaseDate: '2002-12-18', displayDate: 'Dec 18, 2002', year: 2002, format: 'movie', continuity: 'mainline', phase: 'The Lord of the Rings Trilogy (2001–2003)', tmdbId: 121, mediaType: 'movie' },
      { id: 'me-3', title: 'The Lord of the Rings: The Return of the King', releaseDate: '2003-12-17', displayDate: 'Dec 17, 2003', year: 2003, format: 'movie', continuity: 'mainline', phase: 'The Lord of the Rings Trilogy (2001–2003)', tmdbId: 122, mediaType: 'movie' },
      { id: 'me-4', title: 'The Hobbit: An Unexpected Journey', releaseDate: '2012-12-14', displayDate: 'Dec 14, 2012', year: 2012, format: 'movie', continuity: 'mainline', phase: 'The Hobbit Trilogy (2012–2014)', tmdbId: 49051, mediaType: 'movie' },
      { id: 'me-5', title: 'The Hobbit: The Desolation of Smaug', releaseDate: '2013-12-13', displayDate: 'Dec 13, 2013', year: 2013, format: 'movie', continuity: 'mainline', phase: 'The Hobbit Trilogy (2012–2014)', tmdbId: 57158, mediaType: 'movie' },
      { id: 'me-6', title: 'The Hobbit: The Battle of the Five Armies', releaseDate: '2014-12-17', displayDate: 'Dec 17, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'The Hobbit Trilogy (2012–2014)', tmdbId: 122917, mediaType: 'movie' },
      { id: 'me-7', title: 'The Lord of the Rings: The Rings of Power', seasonLabel: 'Season 1', releaseDate: '2022-09-01', displayDate: 'Sep 1, 2022', year: 2022, format: 'tv', continuity: 'alternate', phase: 'Modern Expansion (2022–2026)', tmdbId: 84773, mediaType: 'tv' },
      { id: 'me-8', title: 'The Lord of the Rings: The Rings of Power', seasonLabel: 'Season 2', releaseDate: '2024-08-29', displayDate: 'Aug 29, 2024', year: 2024, format: 'tv', continuity: 'alternate', phase: 'Modern Expansion (2022–2026)', tmdbId: 84773, mediaType: 'tv' },
      { id: 'me-9', title: 'The Lord of the Rings: The War of the Rohirrim', releaseDate: '2024-12-13', displayDate: 'Dec 13, 2024', year: 2024, format: 'movie', continuity: 'mainline', phase: 'Modern Expansion (2022–2026)', tmdbId: 839033, mediaType: 'movie' },
      { id: 'me-10', title: 'The Lord of the Rings: The Rings of Power', seasonLabel: 'Season 3', releaseDate: '2026-09-01', displayDate: '2026', year: 2026, format: 'tv', continuity: 'alternate', phase: 'Modern Expansion (2022–2026)', tmdbId: 84773, mediaType: 'tv' },
    ],
  },

  // =========================================================================
  // 9. JOHN WICK UNIVERSE
  // =========================================================================
  {
    id: 'john-wick',
    name: 'John Wick Universe',
    shortName: 'John Wick',
    region: 'Global',
    span: '2014–2026',
    tagline: 'Chapters 1–4, The Continental Miniseries & Ballerina',
    description:
      'The complete High Table underworld saga spanning all four John Wick chapters, the 1970s Continental prequel series, and Ballerina.',
    mainlineLabel: 'High Table',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 245891,
    featuredMediaType: 'movie',
    entries: [
      { id: 'jw-1', title: 'John Wick', releaseDate: '2014-10-24', displayDate: 'Oct 24, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 245891, mediaType: 'movie' },
      { id: 'jw-2', title: 'John Wick: Chapter 2', releaseDate: '2017-02-10', displayDate: 'Feb 10, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 324552, mediaType: 'movie' },
      { id: 'jw-3', title: 'John Wick: Chapter 3 – Parabellum', releaseDate: '2019-05-17', displayDate: 'May 17, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 458156, mediaType: 'movie' },
      { id: 'jw-4', title: 'John Wick: Chapter 4', releaseDate: '2023-03-24', displayDate: 'Mar 24, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 603692, mediaType: 'movie' },
      { id: 'jw-5', title: 'The Continental: From the World of John Wick', seasonLabel: 'Miniseries', releaseDate: '2023-09-22', displayDate: 'Sep 22, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 132375, mediaType: 'tv' },
      { id: 'jw-6', title: 'From the World of John Wick: Ballerina', releaseDate: '2025-06-06', displayDate: 'Jun 6, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'John Wick Saga (2014–2025)', tmdbId: 541671, mediaType: 'movie' },
    ],
  },

  // =========================================================================
  // 10. MONSTERVERSE (GODZILLA & KONG)
  // =========================================================================
  {
    id: 'monsterverse',
    name: 'MonsterVerse (Godzilla & Kong)',
    shortName: 'MonsterVerse',
    region: 'Global',
    span: '2014–2027',
    tagline: 'Titan Movies, Skull Island Animated & Monarch: Legacy of Monsters',
    description:
      'Legendary’s Titan-scale cinematic universe uniting Godzilla, Kong, and Monarch across theatrical spectacles and Apple TV+ series.',
    mainlineLabel: 'MonsterVerse',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 399566,
    featuredMediaType: 'movie',
    entries: [
      { id: 'mv-1', title: 'Godzilla', releaseDate: '2014-05-16', displayDate: 'May 16, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'Titan Awakening (2014–2021)', tmdbId: 124905, mediaType: 'movie' },
      { id: 'mv-2', title: 'Kong: Skull Island', releaseDate: '2017-03-10', displayDate: 'Mar 10, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Titan Awakening (2014–2021)', tmdbId: 293167, mediaType: 'movie' },
      { id: 'mv-3', title: 'Godzilla: King of the Monsters', releaseDate: '2019-05-31', displayDate: 'May 31, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Titan Awakening (2014–2021)', tmdbId: 373571, mediaType: 'movie' },
      { id: 'mv-4', title: 'Godzilla vs. Kong', releaseDate: '2021-03-31', displayDate: 'Mar 31, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Titan Awakening (2014–2021)', tmdbId: 399566, mediaType: 'movie' },
      { id: 'mv-5', title: 'Skull Island', seasonLabel: 'Season 1 (Animated)', releaseDate: '2023-06-22', displayDate: 'Jun 22, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Hollow Earth & Monarch Era (2023–2027)', tmdbId: 117581, mediaType: 'tv' },
      { id: 'mv-6', title: 'Monarch: Legacy of Monsters', seasonLabel: 'Season 1', releaseDate: '2023-11-17', displayDate: 'Nov 17, 2023', year: 2023, format: 'tv', continuity: 'mainline', phase: 'Hollow Earth & Monarch Era (2023–2027)', tmdbId: 202411, mediaType: 'tv' },
      { id: 'mv-7', title: 'Godzilla x Kong: The New Empire', releaseDate: '2024-03-29', displayDate: 'Mar 29, 2024', year: 2024, format: 'movie', continuity: 'mainline', phase: 'Hollow Earth & Monarch Era (2023–2027)', tmdbId: 823464, mediaType: 'movie' },
      { id: 'mv-8', title: 'Monarch: Legacy of Monsters', seasonLabel: 'Season 2', releaseDate: '2026-02-27', displayDate: 'Feb 27, 2026', year: 2026, format: 'tv', continuity: 'mainline', phase: 'Hollow Earth & Monarch Era (2023–2027)', tmdbId: 202411, mediaType: 'tv' },
      { id: 'mv-9', title: 'Godzilla x Kong: Supernova', releaseDate: '2027-03-26', displayDate: 'Mar 26, 2027', year: 2027, format: 'movie', continuity: 'upcoming', phase: 'Upcoming MonsterVerse' },
    ],
  },

  // =========================================================================
  // 11. THE CONJURING UNIVERSE
  // =========================================================================
  {
    id: 'conjuring',
    name: 'The Conjuring Universe',
    shortName: 'Conjuring',
    region: 'Global',
    span: '2013–2025',
    tagline: 'The Conjuring, Annabelle, The Nun & Supernatural Case Files',
    description:
      'James Wan’s blockbuster supernatural horror universe chronicling Ed and Lorraine Warren’s most terrifying paranormal investigations.',
    mainlineLabel: 'Warren Files',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 138843,
    featuredMediaType: 'movie',
    entries: [
      { id: 'cj-1', title: 'The Conjuring', releaseDate: '2013-07-19', displayDate: 'Jul 19, 2013', year: 2013, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 138843, mediaType: 'movie' },
      { id: 'cj-2', title: 'Annabelle', releaseDate: '2014-10-03', displayDate: 'Oct 3, 2014', year: 2014, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 250546, mediaType: 'movie' },
      { id: 'cj-3', title: 'The Conjuring 2', releaseDate: '2016-06-10', displayDate: 'Jun 10, 2016', year: 2016, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 259693, mediaType: 'movie' },
      { id: 'cj-4', title: 'Annabelle: Creation', releaseDate: '2017-08-11', displayDate: 'Aug 11, 2017', year: 2017, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 396422, mediaType: 'movie' },
      { id: 'cj-5', title: 'The Nun', releaseDate: '2018-09-07', displayDate: 'Sep 7, 2018', year: 2018, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 439079, mediaType: 'movie' },
      { id: 'cj-6', title: 'The Curse of La Llorona', releaseDate: '2019-04-19', displayDate: 'Apr 19, 2019', year: 2019, format: 'movie', continuity: 'legacy', phase: 'Warren Case Files (2013–2025)', tmdbId: 480414, mediaType: 'movie' },
      { id: 'cj-7', title: 'Annabelle Comes Home', releaseDate: '2019-06-26', displayDate: 'Jun 26, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 521029, mediaType: 'movie' },
      { id: 'cj-8', title: 'The Conjuring: The Devil Made Me Do It', releaseDate: '2021-06-04', displayDate: 'Jun 4, 2021', year: 2021, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 423108, mediaType: 'movie' },
      { id: 'cj-9', title: 'The Nun II', releaseDate: '2023-09-08', displayDate: 'Sep 8, 2023', year: 2023, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 968051, mediaType: 'movie' },
      { id: 'cj-10', title: 'The Conjuring: Last Rites', releaseDate: '2025-09-05', displayDate: 'Sep 5, 2025', year: 2025, format: 'movie', continuity: 'mainline', phase: 'Warren Case Files (2013–2025)', tmdbId: 1038392, mediaType: 'movie' },
    ],
  },

  // =========================================================================
  // 12. BREAKING BAD & BETTER CALL SAUL UNIVERSE
  // =========================================================================
  {
    id: 'breaking-bad',
    name: 'Breaking Bad & Better Call Saul',
    shortName: 'Breaking Bad',
    region: 'Prestige TV',
    span: '2008–2022',
    tagline: 'Every Season of Breaking Bad, Better Call Saul & El Camino in Release Order',
    description:
      'Vince Gilligan and Peter Gould’s Albuquerque crime masterpiece tracked season by season in exact original release order.',
    mainlineLabel: 'Albuquerque',
    accentTone: 'from-white/15 via-slate-300/5 to-transparent',
    featuredTmdbId: 1396,
    featuredMediaType: 'tv',
    entries: [
      { id: 'bb-1', title: 'Breaking Bad', seasonLabel: 'Season 1', releaseDate: '2008-01-20', displayDate: 'Jan 20, 2008', year: 2008, format: 'tv', continuity: 'mainline', phase: 'Breaking Bad (2008–2013)', tmdbId: 1396, mediaType: 'tv' },
      { id: 'bb-2', title: 'Breaking Bad', seasonLabel: 'Season 2', releaseDate: '2009-03-08', displayDate: 'Mar 8, 2009', year: 2009, format: 'tv', continuity: 'mainline', phase: 'Breaking Bad (2008–2013)', tmdbId: 1396, mediaType: 'tv' },
      { id: 'bb-3', title: 'Breaking Bad', seasonLabel: 'Season 3', releaseDate: '2010-03-21', displayDate: 'Mar 21, 2010', year: 2010, format: 'tv', continuity: 'mainline', phase: 'Breaking Bad (2008–2013)', tmdbId: 1396, mediaType: 'tv' },
      { id: 'bb-4', title: 'Breaking Bad', seasonLabel: 'Season 4', releaseDate: '2011-07-17', displayDate: 'Jul 17, 2011', year: 2011, format: 'tv', continuity: 'mainline', phase: 'Breaking Bad (2008–2013)', tmdbId: 1396, mediaType: 'tv' },
      { id: 'bb-5', title: 'Breaking Bad', seasonLabel: 'Season 5', releaseDate: '2012-07-15', displayDate: 'Jul 15, 2012', year: 2012, format: 'tv', continuity: 'mainline', phase: 'Breaking Bad (2008–2013)', tmdbId: 1396, mediaType: 'tv' },
      { id: 'bb-6', title: 'Better Call Saul', seasonLabel: 'Season 1', releaseDate: '2015-02-08', displayDate: 'Feb 8, 2015', year: 2015, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
      { id: 'bb-7', title: 'Better Call Saul', seasonLabel: 'Season 2', releaseDate: '2016-02-15', displayDate: 'Feb 15, 2016', year: 2016, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
      { id: 'bb-8', title: 'Better Call Saul', seasonLabel: 'Season 3', releaseDate: '2017-04-10', displayDate: 'Apr 10, 2017', year: 2017, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
      { id: 'bb-9', title: 'Better Call Saul', seasonLabel: 'Season 4', releaseDate: '2018-08-06', displayDate: 'Aug 6, 2018', year: 2018, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
      { id: 'bb-10', title: 'El Camino: A Breaking Bad Movie', releaseDate: '2019-10-11', displayDate: 'Oct 11, 2019', year: 2019, format: 'movie', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 559969, mediaType: 'movie' },
      { id: 'bb-11', title: 'Better Call Saul', seasonLabel: 'Season 5', releaseDate: '2020-02-23', displayDate: 'Feb 23, 2020', year: 2020, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
      { id: 'bb-12', title: 'Better Call Saul', seasonLabel: 'Season 6', releaseDate: '2022-04-18', displayDate: 'Apr 18, 2022', year: 2022, format: 'tv', continuity: 'mainline', phase: 'Better Call Saul & El Camino (2015–2022)', tmdbId: 60059, mediaType: 'tv' },
    ],
  },
];
