import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface SavedBookmark {
  id: string;
  label: string;
  type: 'page' | 'event' | 'gallery';
  path: string;
  savedAt: number;
}

interface BookmarkContextValue {
  bookmarks: SavedBookmark[];
  isBookmarked: (path: string) => boolean;
  toggleBookmark: (item: Omit<SavedBookmark, 'savedAt'>) => void;
  removeBookmark: (path: string) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'sahabaclub_bookmarks_v1';
const BookmarkContext = createContext<BookmarkContextValue | null>(null);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota failures
    }
  }, [bookmarks]);

  function isBookmarked(path: string): boolean {
    return bookmarks.some((b) => b.path === path);
  }

  function toggleBookmark(item: Omit<SavedBookmark, 'savedAt'>) {
    setBookmarks((prev) => {
      if (prev.some((b) => b.path === item.path)) {
        return prev.filter((b) => b.path !== item.path);
      }
      return [{ ...item, savedAt: Date.now() }, ...prev].slice(0, 20);
    });
  }

  function removeBookmark(path: string) {
    setBookmarks((prev) => prev.filter((b) => b.path !== path));
  }

  return (
    <BookmarkContext.Provider
      value={{ bookmarks, isBookmarked, toggleBookmark, removeBookmark, drawerOpen, setDrawerOpen }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks(): BookmarkContextValue {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error('useBookmarks must be used inside BookmarkProvider');
  return ctx;
}
