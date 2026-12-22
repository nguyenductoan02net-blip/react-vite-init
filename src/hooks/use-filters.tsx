import * as React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type FilterRecord = Record<string, unknown>;

export type SetFilterFn<T extends FilterRecord> = {
  <K extends keyof T>(field: K, value: T[K]): void;
  (updates: Partial<T> | ((prev: T) => Partial<T>)): void;
};

export interface UseFiltersOptions<T extends FilterRecord> {
  /**
   * Äá»‹nh danh phÃ¢n vÃ¹ng filter (namespace), vÃ­ dá»¥: 'projects', 'discussions', 'users'.
   * GiÃºp cÃ´ láº­p filter giá»¯a cÃ¡c trang vÃ  cho phÃ©p cÃ¡c component con truy cáº­p cÃ¹ng state.
   */
  key: string;

  /**
   * GiÃ¡ trá»‹ filter máº·c Ä‘á»‹nh ban Ä‘áº§u.
   */
  initialFilters?: T;

  /**
   * Tuá»³ chá»n lÆ°u trá»¯:
   * - `true`: LÆ°u vÃ o storage qua Zustand persist middleware (giá»¯ nguyÃªn khi F5 / reload trang).
   * - `false` (máº·c Ä‘á»‹nh): Chá»‰ lÆ°u trÃªn memory / Zustand state trong phiÃªn lÃ m viá»‡c.
   */
  persist?: boolean;

  /**
   * Tuá»³ chá»n reset bá»™ lá»c vá» `initialFilters` khi component gá»‘c unmount.
   * Máº·c Ä‘á»‹nh lÃ  `false` (giá»¯ state khi chuyá»ƒn qua láº¡i giá»¯a cÃ¡c tab/trang).
   */
  resetOnUnmount?: boolean;
}

export interface UseFiltersReturn<T extends FilterRecord> {
  /**
   * Object chá»©a toÃ n bá»™ giÃ¡ trá»‹ filter hiá»‡n táº¡i.
   */
  filters: T;

  /**
   * Alias cá»§a `filters` Ä‘á»ƒ thuáº­n tiá»‡n destructuring `{ filter, setFilter }`.
   */
  filter: T;

  /**
   * Cáº­p nháº­t filter linh hoáº¡t:
   * - 1 trÆ°á»ng: `setFilter('status', 'active')`
   * - Nhiá»u trÆ°á»ng: `setFilter({ status: 'active', page: 1 })`
   * - Functional updater: `setFilter((prev) => ({ ...prev, page: prev.page + 1 }))`
   */
  setFilter: SetFilterFn<T>;

  /**
   * Cáº­p nháº­t nhiá»u trÆ°á»ng cÃ¹ng lÃºc: `setFilters({ search: 'keyword', page: 1 })`
   */
  setFilters: (updates: Partial<T> | ((prev: T) => Partial<T>)) => void;

  /**
   * XÃ³a má»™t trÆ°á»ng khá»i bá»™ lá»c.
   */
  clearFilter: <K extends keyof T>(field: K) => void;

  /**
   * Reset toÃ n bá»™ bá»™ lá»c vá» giÃ¡ trá»‹ `initialFilters` ban Ä‘áº§u (hoáº·c rá»—ng).
   */
  resetFilters: () => void;

  /**
   * Tráº¡ng thÃ¡i sáºµn sÃ ng (Ä‘Ã£ rehydrate tá»« storage náº¿u báº­t persist).
   */
  isReady: boolean;
}

interface NamespaceConfig {
  persist: boolean;
  initialFilters: FilterRecord;
}

interface FiltersStoreState {
  filtersMap: Record<string, FilterRecord>;
  configsMap: Record<string, NamespaceConfig>;
  initNamespace: (
    key: string,
    initialFilters?: FilterRecord,
    persist?: boolean,
  ) => void;
  setNamespaceFilters: (
    key: string,
    updater: (prev: FilterRecord) => FilterRecord,
  ) => void;
  clearNamespaceField: (key: string, field: string) => void;
  resetNamespaceFilters: (key: string) => void;
}

export const useFiltersStore = create<FiltersStoreState>()(
  persist(
    (set, get) => ({
      filtersMap: {},
      configsMap: {},

      initNamespace: (key, initialFilters = {}, shouldPersist = false) => {
        const state = get();
        const existingConfig = state.configsMap[key];
        const isPersisted = shouldPersist || (existingConfig?.persist ?? false);
        const mergedInitial = {
          ...(existingConfig?.initialFilters ?? {}),
          ...initialFilters,
        };

        const currentVal = state.filtersMap[key] ?? mergedInitial;

        set((curr) => ({
          configsMap: {
            ...curr.configsMap,
            [key]: {
              persist: isPersisted,
              initialFilters: mergedInitial,
            },
          },
          filtersMap: {
            ...curr.filtersMap,
            [key]: currentVal,
          },
        }));
      },

      setNamespaceFilters: (key, updater) => {
        set((state) => {
          const current = state.filtersMap[key] || {};
          const next = updater(current);
          return {
            filtersMap: {
              ...state.filtersMap,
              [key]: next,
            },
          };
        });
      },

      clearNamespaceField: (key, field) => {
        set((state) => {
          const current = state.filtersMap[key] || {};
          const next = { ...current };
          delete next[field];
          return {
            filtersMap: {
              ...state.filtersMap,
              [key]: next,
            },
          };
        });
      },

      resetNamespaceFilters: (key) => {
        set((state) => {
          const initial = state.configsMap[key]?.initialFilters || {};
          return {
            filtersMap: {
              ...state.filtersMap,
              [key]: { ...initial },
            },
          };
        });
      },
    }),
    {
      name: 'app-global-filters',
      partialize: (state) => {
        const persistedFilters: Record<string, FilterRecord> = {};
        for (const [key, config] of Object.entries(state.configsMap)) {
          if (config.persist && state.filtersMap[key]) {
            persistedFilters[key] = state.filtersMap[key];
          }
        }
        return {
          filtersMap: persistedFilters,
          configsMap: state.configsMap,
        } as FiltersStoreState;
      },
    },
  ),
);

/**
 * Hook quáº£n lÃ½ tráº¡ng thÃ¡i query params / bá»™ lá»c toÃ n cá»¥c dÃ¹ng chung theo key-value.
 * LÆ°u trá»¯ qua Zustand store vá»›i persist middleware tÃ­ch há»£p.
 */
export function useFilters<T extends FilterRecord = FilterRecord>(
  options: UseFiltersOptions<T>,
): UseFiltersReturn<T> {
  const {
    key,
    initialFilters,
    persist = false,
    resetOnUnmount = false,
  } = options;

  const initNamespace = useFiltersStore((state) => state.initNamespace);
  const setNamespaceFilters = useFiltersStore(
    (state) => state.setNamespaceFilters,
  );
  const clearNamespaceField = useFiltersStore(
    (state) => state.clearNamespaceField,
  );
  const resetNamespaceFilters = useFiltersStore(
    (state) => state.resetNamespaceFilters,
  );

  const rawFilters = useFiltersStore((state) => state.filtersMap[key]);

  React.useEffect(() => {
    initNamespace(key, initialFilters, persist);

    return () => {
      if (resetOnUnmount) {
        resetNamespaceFilters(key);
      }
    };
  }, [
    key,
    persist,
    resetOnUnmount,
    initNamespace,
    resetNamespaceFilters,
    initialFilters,
  ]);

  const isReady = !persist || rawFilters !== undefined;

  const filters = React.useMemo(() => {
    return (rawFilters ?? initialFilters ?? {}) as T;
  }, [rawFilters, initialFilters]);

  const setFilter = React.useCallback(
    (...args: unknown[]) => {
      setNamespaceFilters(key, (current) => {
        let updates: Partial<T> = {};

        if (args.length === 2 && typeof args[0] === 'string') {
          updates = { [args[0]]: args[1] } as unknown as Partial<T>;
        } else if (typeof args[0] === 'function') {
          const updaterFn = args[0] as (prev: T) => Partial<T>;
          updates = updaterFn({ ...current, ...filters } as T);
        } else if (typeof args[0] === 'object' && args[0] !== null) {
          updates = args[0] as Partial<T>;
        }

        return {
          ...current,
          ...updates,
        };
      });
    },
    [key, filters, setNamespaceFilters],
  ) as SetFilterFn<T>;

  const setFilters = React.useCallback(
    (updates: Partial<T> | ((prev: T) => Partial<T>)) => {
      setFilter(updates);
    },
    [setFilter],
  );

  const clearFilter = React.useCallback(
    <K extends keyof T>(field: K) => {
      clearNamespaceField(key, field as string);
    },
    [key, clearNamespaceField],
  );

  const resetFilters = React.useCallback(() => {
    resetNamespaceFilters(key);
  }, [key, resetNamespaceFilters]);

  return {
    filters,
    filter: filters,
    setFilter,
    setFilters,
    clearFilter,
    resetFilters,
    isReady,
  };
}

// -----------------------------------------------------------------------------
// React Context Scoped Provider (DÃ nh cho cÃ¢y component muá»‘n dÃ¹ng Context thuáº§n)
// -----------------------------------------------------------------------------

type FilterContextValue<T extends FilterRecord = FilterRecord> =
  UseFiltersReturn<T> & {
    key: string;
  };

const FilterContext = React.createContext<FilterContextValue | null>(null);

export interface FilterProviderProps<
  T extends FilterRecord = FilterRecord,
> extends UseFiltersOptions<T> {
  children: React.ReactNode;
}

export function FilterProvider<T extends FilterRecord = FilterRecord>({
  children,
  ...options
}: FilterProviderProps<T>) {
  const filterState = useFilters<T>(options);

  const value = React.useMemo<FilterContextValue<T>>(
    () => ({
      ...filterState,
      key: options.key,
    }),
    [filterState, options.key],
  );

  return (
    <FilterContext.Provider value={value as unknown as FilterContextValue}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilterContext<
  T extends FilterRecord = FilterRecord,
>(): UseFiltersReturn<T> {
  const context = React.useContext(FilterContext);
  if (!context) {
    throw new Error(
      'useFilterContext pháº£i Ä‘Æ°á»£c sá»­ dá»¥ng bÃªn trong <FilterProvider>. ' +
        'Náº¿u khÃ´ng bá»c Provider, hÃ£y gá»i trá»±c tiáº¿p hook useFilters({ key: "..." }).',
    );
  }
  return context as unknown as UseFiltersReturn<T>;
}
