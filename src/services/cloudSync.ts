import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type {
  AppearanceSettings,
  MediaType,
  StreamingProvider,
  WatchlistEntry,
} from '../types/media';
import {
  DEFAULT_APPEARANCE,
  DEFAULT_PROVIDERS,
  createMediaKey,
  validateExternalUrl,
} from '../utils/catalogLogic';

const VALID_GLASS = new Set(['subtle', 'balanced', 'deep', 'crystal']);
const VALID_ACCENT = new Set(['gold', 'cyan', 'silver', 'platinum', 'pearl']);
const VALID_DENSITY = new Set(['comfortable', 'compact', 'cinematic']);
const VALID_THEME = new Set(['cinematic', 'tech', 'mono']);

export function sanitizeAppearance(input?: Partial<AppearanceSettings> | null): AppearanceSettings {
  return {
    theme:
      input?.theme && VALID_THEME.has(input.theme)
        ? input.theme
        : DEFAULT_APPEARANCE.theme,
    glassIntensity:
      input?.glassIntensity && VALID_GLASS.has(input.glassIntensity)
        ? input.glassIntensity
        : DEFAULT_APPEARANCE.glassIntensity,
    accent:
      input?.accent && VALID_ACCENT.has(input.accent)
        ? input.accent
        : DEFAULT_APPEARANCE.accent,
    reducedMotion: Boolean(input?.reducedMotion ?? DEFAULT_APPEARANCE.reducedMotion),
    posterDensity:
      input?.posterDensity && VALID_DENSITY.has(input.posterDensity)
        ? input.posterDensity
        : DEFAULT_APPEARANCE.posterDensity,
    heroAutoRotate: Boolean(input?.heroAutoRotate ?? DEFAULT_APPEARANCE.heroAutoRotate),
    hoverAutoPreview: Boolean(input?.hoverAutoPreview ?? DEFAULT_APPEARANCE.hoverAutoPreview ?? true),
    heroCinematic: Boolean(input?.heroCinematic ?? DEFAULT_APPEARANCE.heroCinematic),
  };
}

export function sanitizeSearchHistory(history: string[]): string[] {
  return history
    .map((term) => String(term || '').trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 15);
}

export function sanitizeProviderId(rawId: string): string {
  const cleaned = rawId
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `provider-${Date.now().toString(36)}`;
}

export function toWatchlistDocKey(mediaType: MediaType, id: number): string {
  const safeType: MediaType = mediaType === 'tv' ? 'tv' : 'movie';
  const safeId = Math.max(1, Math.floor(Math.abs(Number(id) || 1)));
  return `${safeType}_${safeId}`;
}

function buildProviderPayload(
  uid: string,
  provider: StreamingProvider,
  sortOrder: number
): {
  id: string;
  ownerId: string;
  name: string;
  url: string;
  tagline: string;
  description: string;
  monogram: string;
  logoUrl: string;
  enabled: boolean;
  isBuiltIn: boolean;
  sortOrder: number;
} {
  const id = sanitizeProviderId(provider.id);
  const urlCheck = validateExternalUrl(provider.url);
  const safeUrl = urlCheck.valid ? urlCheck.normalized.slice(0, 500) : 'https://bingr.st/home';

  let safeLogoUrl = '';
  if (provider.logoUrl && provider.logoUrl.trim()) {
    const logoCheck = validateExternalUrl(provider.logoUrl);
    if (logoCheck.valid) {
      safeLogoUrl = logoCheck.normalized.slice(0, 500);
    }
  }

  const safeName = (provider.name || 'Provider').trim().slice(0, 80) || 'Provider';
  const safeMonogram =
    (provider.monogram || safeName.slice(0, 2)).trim().toUpperCase().slice(0, 4) || 'PR';

  return {
    id,
    ownerId: uid,
    name: safeName,
    url: safeUrl,
    tagline: (provider.tagline || 'External Streaming Platform').trim().slice(0, 120),
    description: (provider.description || '').trim().slice(0, 300),
    monogram: safeMonogram,
    logoUrl: safeLogoUrl,
    enabled: Boolean(provider.enabled),
    isBuiltIn: Boolean(provider.isBuiltIn),
    sortOrder: Math.max(0, Math.min(999, Math.floor(sortOrder))),
  };
}

function buildWatchlistPayload(uid: string, entry: WatchlistEntry) {
  const itemKey = toWatchlistDocKey(entry.mediaType, entry.id);
  const safeGenres = (entry.genres ?? [])
    .map((g) => String(g || '').trim().slice(0, 120))
    .filter(Boolean)
    .slice(0, 10);

  return {
    itemKey,
    ownerId: uid,
    mediaId: Math.max(1, Math.floor(Math.abs(Number(entry.id) || 1))),
    mediaType: entry.mediaType === 'tv' ? ('tv' as const) : ('movie' as const),
    title: (entry.title || 'Untitled').trim().slice(0, 200) || 'Untitled',
    posterPath: (entry.posterPath || '').slice(0, 500),
    backdropPath: (entry.backdropPath || '').slice(0, 500),
    releaseDate: (entry.releaseDate || '').slice(0, 32),
    voteAverage: Math.max(0, Math.min(10, Number(entry.voteAverage) || 0)),
    genres: safeGenres,
    addedAt: Math.max(1, Math.floor(Number(entry.addedAt) || Date.now())),
  };
}

export interface UserProfileCloudData {
  appearance: AppearanceSettings;
  searchHistory: string[];
}

export async function ensureUserProfile(
  user: User,
  localAppearance: AppearanceSettings,
  localSearchHistory: string[]
): Promise<boolean> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const displayName = (user.displayName || 'BYNGE Member').trim().slice(0, 120);
  const email = (user.email || '').trim().slice(0, 254);
  const photoURL = (user.photoURL || '').trim().slice(0, 512);

  if (!snap.exists()) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        appearance: sanitizeAppearance(localAppearance),
        searchHistory: sanitizeSearchHistory(localSearchHistory),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return true; // Newly created profile
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const existing = snap.data();
    if (
      existing.displayName !== displayName ||
      existing.email !== email ||
      existing.photoURL !== photoURL
    ) {
      try {
        await updateDoc(userRef, {
          displayName,
          email,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    return false;
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfileCloudData) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  return onSnapshot(
    userRef,
    (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.data();
      onData({
        appearance: sanitizeAppearance(data.appearance as Partial<AppearanceSettings>),
        searchHistory: Array.isArray(data.searchHistory)
          ? data.searchHistory.filter((s): s is string => typeof s === 'string').slice(0, 15)
          : [],
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserProviders(
  uid: string,
  onData: (providers: StreamingProvider[], isEmpty: boolean) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/providers`;
  const q = query(collection(db, 'users', uid, 'providers'), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs
        .map((d) => {
          const data = d.data();
          const provider: StreamingProvider & { _sortOrder: number } = {
            id: String(data.id || d.id),
            name: String(data.name || 'Provider'),
            url: String(data.url || ''),
            tagline: String(data.tagline || 'External Streaming Platform'),
            description: String(data.description || ''),
            monogram: String(data.monogram || 'PR'),
            logoUrl: data.logoUrl ? String(data.logoUrl) : undefined,
            enabled: Boolean(data.enabled),
            isBuiltIn: Boolean(data.isBuiltIn),
            embedAuthorized: false,
            _sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 500,
          };
          return provider;
        })
        .sort((a, b) => a._sortOrder - b._sortOrder)
        .map(({ _sortOrder: _, ...rest }) => rest);

      onData(rows, snapshot.empty);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserWatchlist(
  uid: string,
  onData: (entries: WatchlistEntry[], isEmpty: boolean) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/watchlist`;
  const q = query(collection(db, 'users', uid, 'watchlist'), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: WatchlistEntry[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          const mediaType: MediaType = data.mediaType === 'tv' ? 'tv' : 'movie';
          const id = Number(data.mediaId) || 0;
          return {
            key: createMediaKey(mediaType, id),
            id,
            mediaType,
            title: String(data.title || 'Untitled'),
            posterPath: data.posterPath ? String(data.posterPath) : null,
            backdropPath: data.backdropPath ? String(data.backdropPath) : null,
            releaseDate: String(data.releaseDate || ''),
            voteAverage: Number(data.voteAverage) || 0,
            genres: Array.isArray(data.genres)
              ? data.genres.filter((g): g is string => typeof g === 'string')
              : [],
            addedAt: Number(data.addedAt) || Date.now(),
          };
        })
        .filter((item) => item.id > 0)
        .sort((a, b) => b.addedAt - a.addedAt);

      onData(entries, snapshot.empty);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateAppearanceInCloud(
  uid: string,
  appearance: AppearanceSettings
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      appearance: sanitizeAppearance(appearance),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateSearchHistoryInCloud(
  uid: string,
  history: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      searchHistory: sanitizeSearchHistory(history),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedProvidersToCloud(
  uid: string,
  providers: StreamingProvider[]
): Promise<void> {
  const list = providers.length > 0 ? providers : DEFAULT_PROVIDERS;
  const path = `users/${uid}/providers`;
  try {
    const batch = writeBatch(db);
    list.forEach((provider, index) => {
      const payload = buildProviderPayload(uid, provider, index);
      const ref = doc(db, 'users', uid, 'providers', payload.id);
      batch.set(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncProvidersDiffToCloud(
  uid: string,
  prevProviders: StreamingProvider[],
  nextProviders: StreamingProvider[]
): Promise<void> {
  const path = `users/${uid}/providers`;
  const prevMap = new Map(prevProviders.map((p) => [sanitizeProviderId(p.id), p]));
  const nextIds = new Set<string>();

  try {
    const batch = writeBatch(db);

    nextProviders.forEach((provider, index) => {
      const payload = buildProviderPayload(uid, provider, index);
      nextIds.add(payload.id);
      const ref = doc(db, 'users', uid, 'providers', payload.id);
      const existed = prevMap.get(payload.id);

      if (!existed) {
        batch.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const changed =
          existed.name !== payload.name ||
          existed.url !== payload.url ||
          existed.tagline !== payload.tagline ||
          existed.description !== payload.description ||
          existed.monogram !== payload.monogram ||
          (existed.logoUrl || '') !== payload.logoUrl ||
          existed.enabled !== payload.enabled ||
          Boolean(existed.isBuiltIn) !== payload.isBuiltIn;

        if (changed) {
          batch.update(ref, {
            name: payload.name,
            url: payload.url,
            tagline: payload.tagline,
            description: payload.description,
            monogram: payload.monogram,
            logoUrl: payload.logoUrl,
            enabled: payload.enabled,
            isBuiltIn: payload.isBuiltIn,
            sortOrder: payload.sortOrder,
            updatedAt: serverTimestamp(),
          });
        }
      }
    });

    for (const [prevId] of prevMap) {
      if (!nextIds.has(prevId)) {
        batch.delete(doc(db, 'users', uid, 'providers', prevId));
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertWatchlistItemInCloud(
  uid: string,
  entry: WatchlistEntry
): Promise<void> {
  const payload = buildWatchlistPayload(uid, entry);
  const path = `users/${uid}/watchlist/${payload.itemKey}`;
  const ref = doc(db, 'users', uid, 'watchlist', payload.itemKey);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        title: payload.title,
        posterPath: payload.posterPath,
        backdropPath: payload.backdropPath,
        releaseDate: payload.releaseDate,
        voteAverage: payload.voteAverage,
        genres: payload.genres,
        addedAt: payload.addedAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeWatchlistItemFromCloud(
  uid: string,
  mediaType: MediaType,
  mediaId: number
): Promise<void> {
  const itemKey = toWatchlistDocKey(mediaType, mediaId);
  const path = `users/${uid}/watchlist/${itemKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'watchlist', itemKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedWatchlistToCloud(
  uid: string,
  entries: WatchlistEntry[]
): Promise<void> {
  if (entries.length === 0) return;
  const path = `users/${uid}/watchlist`;
  try {
    const chunked = entries.slice(0, 100);
    const batch = writeBatch(db);
    for (const entry of chunked) {
      const payload = buildWatchlistPayload(uid, entry);
      const ref = doc(db, 'users', uid, 'watchlist', payload.itemKey);
      batch.set(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function clearWatchlistInCloud(uid: string): Promise<void> {
  const path = `users/${uid}/watchlist`;
  try {
    const q = query(collection(db, 'users', uid, 'watchlist'), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
