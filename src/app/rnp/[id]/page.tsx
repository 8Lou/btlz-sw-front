//TODO need decomposite
'use client';

import { getWbRnpCards } from '@/api/api';
import { getProductSeveritySum } from '@/api/wb-rnp.api';
import { PeriodMetricsTable, PeriodTableHeader, RnpProductItem } from '@/app/rnp/components';
import {
  buildProductData,
  fillDatesDataToEndOfMonth,
} from '@/app/rnp/components/PeriodMetricsTable/transform';
import { DEFAULT_FILTERS } from '@/app/rnp/consts/consts';
import { useRnpFiltersStore } from '@/app/rnp/model/rnpFiltersStore';
import { DateData, ProductApiData, Tag } from '@/app/rnp/types';
import { useFeatureFlag } from '@/features/feature-flags';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { CustomScrollbarHandle } from '@/shared/ui/scrollbar/CustomScrollbar';
import Spinner from '@/shared/ui/spinner/Spinner';
import { parseRouteParam } from '@/utils/webUtils';
import { useParams } from 'next/navigation';
import {
  startTransition,
  UIEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import styles from './styles.module.scss';

interface ProductsResponse {
  data: ProductApiData[];
}

function getSeverityDateFrom(): string {
  const date = new Date();

  date.setDate(date.getDate() - 14);

  return date.toISOString().slice(0, 10);
}

type ComputedMetricsMap = Map<number, ReturnType<typeof buildProductData>>;

const DEFAULT_VISIBLE_INDICES = [0, 1, 2];
const TAIL_PREFETCH_SIZE = 3;

function collectSeverityNmIds(
  productsApiData: ProductApiData[],
  visibleProductIndices: Set<number>,
  isSeverityPending: (nmId: number) => boolean,
): number[] {
  const visibleIndices = visibleProductIndices.size
    ? Array.from(visibleProductIndices)
    : DEFAULT_VISIBLE_INDICES.filter((index) => index < productsApiData.length);
  const visibleProducts = visibleIndices
    .map((index) => productsApiData[index])
    .filter((item): item is ProductApiData => Boolean(item));
  const visibleNmIds = Array.from(new Set(visibleProducts.map((product) => product.nmId))).filter(
    isSeverityPending,
  );
  const tailNmIds = productsApiData
    .map((product) => product.nmId)
    .filter(isSeverityPending)
    .slice(0, TAIL_PREFETCH_SIZE);

  return Array.from(new Set([...visibleNmIds, ...tailNmIds]));
}

function useRnpSeverityLoader({
  enabled,
  workspaceId,
  productsApiData,
  visibleProductIndices,
  setComputedMetrics,
}: {
  enabled: boolean;
  workspaceId: number | null;
  productsApiData: ProductApiData[];
  visibleProductIndices: Set<number>;
  setComputedMetrics: Dispatch<SetStateAction<ComputedMetricsMap>>;
}) {
  const severityByNmIdRef = useRef<Map<number, number>>(new Map());
  const severityInFlightRef = useRef<Set<number>>(new Set());
  const severityEpochRef = useRef(0);

  const reset = useCallback(() => {
    severityByNmIdRef.current = new Map();
    severityInFlightRef.current = new Set();
    severityEpochRef.current += 1;
  }, []);

  const getSeverityByNmId = useCallback((nmId: number) => severityByNmIdRef.current.get(nmId), []);

  useEffect(() => {
    if (!enabled || !workspaceId || productsApiData.length === 0) return;

    const isSeverityPending = (nmId: number) =>
      !severityByNmIdRef.current.has(nmId) && !severityInFlightRef.current.has(nmId);
    const nmIdsToFetch = collectSeverityNmIds(
      productsApiData,
      visibleProductIndices,
      isSeverityPending,
    );

    if (nmIdsToFetch.length === 0) return;

    const epoch = severityEpochRef.current;
    const dateFrom = getSeverityDateFrom();

    nmIdsToFetch.forEach((nmId) => severityInFlightRef.current.add(nmId));

    // TODO: убрать fan-out запросов в checklist после того, как бэкенд вернет severity в ответах RNP cards/common.
    Promise.allSettled(
      nmIdsToFetch.map((nmId) => getProductSeveritySum(nmId, workspaceId, dateFrom)),
    )
      .then((results) => {
        nmIdsToFetch.forEach((nmId) => severityInFlightRef.current.delete(nmId));

        if (severityEpochRef.current !== epoch) return;

        const newSeverityMap = new Map<number, number>(severityByNmIdRef.current);

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            newSeverityMap.set(nmIdsToFetch[index], result.value);
          }
        });
        severityByNmIdRef.current = newSeverityMap;
        setComputedMetrics((prev) => {
          if (prev.size === 0) return prev;

          const next = new Map(prev);

          productsApiData.forEach((product, index) => {
            if (next.has(index)) {
              next.set(index, buildProductData(product, newSeverityMap.get(product.nmId), true));
            }
          });

          return next;
        });
      })
      .catch(() => {
        nmIdsToFetch.forEach((nmId) => severityInFlightRef.current.delete(nmId));
      });
  }, [enabled, workspaceId, productsApiData, visibleProductIndices, setComputedMetrics]);

  return { reset, getSeverityByNmId };
}

export interface ProductData {
  sid: string;
  id: string;
  productId: string;
  imageSrc: string;
  avgPrice: number;
  avgPriceWithSpp: number;
  warningsCount: number;
  organicPercent: number;
  searchAdsPercent: number;
  categoryAdsPercent: number;
  externalPercent: number;
  title: string;
  article: string;
  tags: Tag[];
}

export default function RnpPage() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id) ?? null;

  const currentFiltersData = useRnpFiltersStore((s) => s.currentFiltersData);
  const sid = useRnpFiltersStore((s) => s.sid);
  const checkboxStates = useRnpFiltersStore((s) => s.checkboxStates);
  const setCheckboxState = useRnpFiltersStore((s) => s.setCheckboxState);
  const setWorkspaceId = useRnpFiltersStore((s) => s.setWorkspaceId);
  const loadOptions = useRnpFiltersStore((s) => s.loadOptions);

  const [warningsOpenState, setWarningsOpenState] = useState<Record<string, boolean>>({});
  const [datesData, setDatesData] = useState<DateData[]>(fillDatesDataToEndOfMonth());
  const [products, setProducts] = useState<ProductData[]>([]);
  const [productsApiData, setProductsApiData] = useState<ProductApiData[]>([]);
  const [computedMetrics, setComputedMetrics] = useState<ComputedMetricsMap>(new Map());
  const prevLimitRef = useRef(10);
  const initialLoadDoneRef = useRef(false);
  const productsCountRef = useRef(0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentLimit, setCurrentLimit] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [isPrefetching, setIsPrefetching] = useState(false);
  const prefetchTriggeredRef = useRef(false);

  const horizontalScrollRef = useRef<HTMLDivElement | null>(null);
  const scrollbarRef = useRef<CustomScrollbarHandle>(null);
  const maxHorizontalScrollRef = useRef(0);
  const pendingScrollLeftRef = useRef<number | null>(null);
  const rafSyncIdRef = useRef<number | null>(null);
  const [visibleProductIndices, setVisibleProductIndices] = useState<Set<number>>(new Set());
  const visibleProductIndicesRef = useRef<Set<number>>(new Set());
  const productRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastFetchKeyRef = useRef<string>('');
  const prevCountRef = useRef<number>(0);
  const productsRequestIdRef = useRef(0);
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const infiniteArmedRef = useRef(false);
  const isCriticalityEnabled = useFeatureFlag('FEAT_RNP_CHECKLIST_CRITICALITY');
  const { reset: resetSeverityLoader, getSeverityByNmId } = useRnpSeverityLoader({
    enabled: isCriticalityEnabled,
    workspaceId,
    productsApiData,
    visibleProductIndices,
    setComputedMetrics,
  });

  const handleTagsChange = useCallback(() => {
    void loadOptions();
  }, [loadOptions]);

  const runWithScrollAnchor = useCallback((fn: () => void) => {
    if (typeof window === 'undefined') {
      fn();

      return;
    }

    let anchorEl: HTMLElement | null = null;
    let anchorTop = 0;

    for (let i = 0; i < productRefs.current.length; i++) {
      const el = productRefs.current[i];

      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;

      if (rect.top <= mid && rect.bottom >= mid) {
        anchorEl = el as HTMLElement;
        anchorTop = rect.top;
        break;
      }
    }

    fn();

    if (anchorEl) {
      requestAnimationFrame(() => {
        const newTop = anchorEl!.getBoundingClientRect().top;
        const delta = newTop - anchorTop;

        if (delta !== 0) window.scrollBy(0, delta);
      });
    }
  }, []);

  const flushScrollbarSync = useCallback(() => {
    const left = pendingScrollLeftRef.current;

    pendingScrollLeftRef.current = null;
    rafSyncIdRef.current = null;

    if (left === null) return;

    const max = maxHorizontalScrollRef.current;

    scrollbarRef.current?.updatePosition(left, max);
  }, []);

  const scheduleScrollbarSync = useCallback(
    (left: number) => {
      pendingScrollLeftRef.current = left;

      if (rafSyncIdRef.current !== null) return;

      rafSyncIdRef.current = window.requestAnimationFrame(flushScrollbarSync);
    },
    [flushScrollbarSync],
  );

  useEffect(
    () => () => {
      if (rafSyncIdRef.current !== null) {
        window.cancelAnimationFrame(rafSyncIdRef.current);
      }

      if (intersectionObserverRef.current) {
        intersectionObserverRef.current.disconnect();
        intersectionObserverRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    if (!currentFiltersData) return;

    const resetScroll = () => {
      const horizontalElement = horizontalScrollRef.current;

      if (horizontalElement) {
        horizontalElement.scrollLeft = 0;
      }
    };

    resetScroll();
  }, [currentFiltersData]);

  useEffect(() => {
    setWorkspaceId(workspaceId);
  }, [workspaceId, setWorkspaceId]);

  useEffect(() => {
    setProducts([]);
    setProductsApiData([]);
    setComputedMetrics(new Map());
    resetSeverityLoader();
    computationQueueRef.current = [];
    setHasMore(true);
    prevCountRef.current = 0;
    lastFetchKeyRef.current = '';
    productRefs.current = [];
    setVisibleProductIndices(new Set());
    visibleProductIndicesRef.current = new Set();
    setInitialLoadDone(false);
    initialLoadDoneRef.current = false;
    infiniteArmedRef.current = false;
    prefetchTriggeredRef.current = false;
    prevLimitRef.current = 10;
    productsCountRef.current = 0;
  }, [params?.id, currentFiltersData, resetSeverityLoader]);

  useEffect(() => {
    const fetchProducts = async () => {
      const workspaceId = parseRouteParam(params?.id);

      if (!workspaceId || !currentFiltersData) return;

      const key = JSON.stringify({
        id: workspaceId,
        page: 1,
        limit: currentLimit,
        buyoutType: currentFiltersData.buyoutType,
        drrType: currentFiltersData.drrType,
        month: currentFiltersData.month,
        sort: currentFiltersData.sort,
        filters: currentFiltersData.filters,
      });

      if (lastFetchKeyRef.current === key) return;

      lastFetchKeyRef.current = key;

      const isAppend = currentLimit > prevLimitRef.current && initialLoadDoneRef.current;

      prevLimitRef.current = currentLimit;

      if (currentLimit > 10 && !isAppend) {
        setIsLoadingMore(true);
      }

      if (isAppend) {
        setIsPrefetching(true);
      }

      try {
        const requestId = ++productsRequestIdRef.current;
        const response = await getWbRnpCards<ProductsResponse>(
          {
            workspaceId,
            sid,
            page: 1,
            limit: currentLimit,
          },
          {
            ...DEFAULT_FILTERS,
            ...currentFiltersData,
          },
        );

        if (productsRequestIdRef.current !== requestId) return;

        const productsData = response?.data || [];
        const prevCount = isAppend ? productsCountRef.current : 0;

        if (isAppend && productsData.length <= prevCount) {
          setIsPrefetching(false);
          setHasMore(false);

          return;
        }

        startTransition(() => {
          if (isAppend && prevCount > 0) {
            setProductsApiData((prev) => {
              const existingNmIds = new Set(prev.map((p) => p.nmId));
              const newItems = productsData
                .slice(prevCount)
                .filter((p) => !existingNmIds.has(p.nmId));
              const updated = [...prev, ...newItems];

              startTransition(() => {
                setComputedMetrics((prevMetrics) => {
                  const next = new Map(prevMetrics);
                  const startIdx = prev.length;

                  for (let i = 0; i < newItems.length; i++) {
                    const idx = startIdx + i;

                    if (newItems[i]) {
                      const metrics = buildProductData(
                        newItems[i],
                        undefined,
                        isCriticalityEnabled,
                      );

                      next.set(idx, metrics);
                    }
                  }

                  return next;
                });
              });

              return updated;
            });
          } else {
            setProductsApiData(productsData);

            try {
              const initialCount = Math.min(6, productsData.length);

              startTransition(() =>
                setComputedMetrics(() => {
                  const next = new Map();

                  for (let i = 0; i < initialCount; i++) {
                    if (productsData[i]) {
                      const metrics = buildProductData(
                        productsData[i],
                        undefined,
                        isCriticalityEnabled,
                      );

                      next.set(i, metrics);
                    }
                  }

                  return next;
                }),
              );
            } catch (e) {
              console.error(e);
            }
          }
        });

        const transformedProducts: ProductData[] = productsData.map((product) => ({
          sid: product.cardData.sid,
          id: `product-${product.nmId}`,
          productId: String(product.nmId),
          imageSrc: product.cardData.imageUrl,
          avgPrice: product.cardData.avgPrice,
          avgPriceWithSpp: product.cardData.avgPriceWithSpp,
          warningsCount: 0,
          organicPercent: product.cardData.organicPercent ?? 0,
          searchAdsPercent: product.cardData.advSearchPercent ?? 0,
          categoryAdsPercent: product.cardData.advPolkiPercent ?? 0,
          externalPercent: product.cardData.advExternalPercent ?? 0,
          title: product.cardData.title,
          article: product.cardData.vendorCode,
          tags: product.cardData.tags || [],
        }));

        runWithScrollAnchor(() => {
          startTransition(() => {
            if (isAppend && prevCount > 0) {
              setProducts((prev) => {
                const existingIds = new Set(prev.map((p) => p.id));
                const newItems = transformedProducts
                  .slice(prevCount)
                  .filter((p) => !existingIds.has(p.id));
                const newProducts = [...prev, ...newItems];

                productsCountRef.current = newProducts.length;

                return newProducts;
              });
              setWarningsOpenState((prev) => {
                const newState = { ...prev };
                const existingIds = new Set(Object.keys(prev));

                transformedProducts.slice(prevCount).forEach((product) => {
                  if (!existingIds.has(product.id)) {
                    newState[product.id] = false;
                  }
                });

                return newState;
              });
            } else {
              setProducts(transformedProducts);
              productsCountRef.current = transformedProducts.length;
              const newWarningsState: Record<string, boolean> = {};

              transformedProducts.forEach((product) => {
                newWarningsState[product.id] = false;
              });
              setWarningsOpenState(newWarningsState);
            }
          });
        });

        if (productsData.length < currentLimit) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }

        setInitialLoadDone(true);
        initialLoadDoneRef.current = true;
        prefetchTriggeredRef.current = false;
      } catch (error) {
        console.error('Error fetching products:', error);
        prefetchTriggeredRef.current = false;
      } finally {
        if (currentLimit > 10 && !isAppend) {
          setIsLoadingMore(false);
        }

        if (isAppend) {
          setIsPrefetching(false);
        }
      }
    };

    fetchProducts();
  }, [
    params?.id,
    currentFiltersData,
    currentLimit,
    runWithScrollAnchor,
    sid,
    isCriticalityEnabled,
  ]);

  const handleCheckboxChange = (key: keyof typeof checkboxStates) => (checked: boolean) => {
    setCheckboxState(key, checked);
  };

  const handleHorizontalScroll = useCallback(
    (e: UIEvent<HTMLDivElement>) => {
      const element = e.currentTarget as HTMLDivElement;
      const left = element.scrollLeft;

      scheduleScrollbarSync(left);
    },
    [scheduleScrollbarSync],
  );

  useEffect(() => {
    const initializeScrollbar = () => {
      const element = horizontalScrollRef.current;

      if (element && scrollbarRef.current) {
        const max = element.scrollWidth - element.clientWidth;

        maxHorizontalScrollRef.current = max;

        if (max > 0) {
          const currentPosition = element.scrollLeft || 0;

          scheduleScrollbarSync(currentPosition);
        }
      }
    };

    initializeScrollbar();

    const timeoutId = setTimeout(initializeScrollbar, 100);

    const handleResize = () => {
      setTimeout(initializeScrollbar, 50);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, [products.length, datesData.length, scheduleScrollbarSync]);

  const computationQueueRef = useRef<number[]>([]);
  const isComputingRef = useRef(false);

  useEffect(() => {
    if (products.length === 0 || productsApiData.length === 0) {
      setComputedMetrics(new Map());

      return;
    }

    const newQueue = products.map((_, index) => index).filter((idx) => !computedMetrics.has(idx));

    computationQueueRef.current = newQueue;

    const computeChunk = () => {
      if (computationQueueRef.current.length === 0 || isComputingRef.current) {
        return;
      }

      isComputingRef.current = true;

      const currentVisible = visibleProductIndicesRef.current;
      const visibleArray = Array.from(currentVisible);
      const notVisible = computationQueueRef.current.filter((i) => !currentVisible.has(i));

      const priorityQueue = [
        ...visibleArray.filter((i) => computationQueueRef.current.includes(i)),
        ...notVisible,
      ];

      const chunkSize = 4;
      const indicesToCompute = priorityQueue.slice(0, chunkSize);

      indicesToCompute.forEach((idx) => {
        const queueIndex = computationQueueRef.current.indexOf(idx);

        if (queueIndex !== -1) {
          computationQueueRef.current.splice(queueIndex, 1);
        }
      });

      setComputedMetrics((prev) => {
        const newMap = new Map(prev);

        indicesToCompute.forEach((index) => {
          const productApiData = productsApiData[index];

          if (productApiData && !newMap.has(index)) {
            newMap.set(
              index,
              buildProductData(
                productApiData,
                getSeverityByNmId(productApiData.nmId),
                isCriticalityEnabled,
              ),
            );
          }
        });

        return newMap;
      });

      isComputingRef.current = false;

      if (computationQueueRef.current.length > 0) {
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
          (
            window as typeof window & {
              requestIdleCallback: typeof requestIdleCallback;
            }
          ).requestIdleCallback(computeChunk, { timeout: 100 });
        } else {
          setTimeout(computeChunk, 0);
        }
      }
    };

    computeChunk();
  }, [products, productsApiData, isCriticalityEnabled, getSeverityByNmId]);

  const productsWithMetrics = useMemo(
    () =>
      products
        .map((product, index) => {
          const productApiData = productsApiData[index];
          const productMetrics = computedMetrics.get(index);

          if (!productApiData || !productMetrics) return null;

          return {
            product,
            productMetrics,
          };
        })
        .filter(
          (
            item,
          ): item is {
            product: ProductData;
            productMetrics: ReturnType<typeof buildProductData>;
          } => item !== null,
        ),
    [products, productsApiData, computedMetrics],
  );

  const productsActionLogs = useMemo(
    () =>
      productsApiData.map((productApiData) => {
        if (!productApiData?.daily) return undefined;

        return productApiData.daily
          .filter((day) => day.actionLog && day.actionLog.length > 0)
          .map((day) => ({
            date: day.date,
            actionLog: day.actionLog || [],
          }));
      }),
    [productsApiData],
  );

  const toggleWarning = useCallback((id: string) => {
    setWarningsOpenState((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }, []);

  const warningToggleCallbacks = useMemo(() => {
    const callbacks = new Map<string, () => void>();

    products.forEach((product) => {
      if (!callbacks.has(product.id)) {
        callbacks.set(product.id, () => toggleWarning(product.id));
      }
    });

    return callbacks;
  }, [products, toggleWarning]);

  const productRefCallbacks = useMemo(() => {
    const callbacks = new Map<number, (el: HTMLDivElement | null) => void>();

    products.forEach((_, index) => {
      if (!callbacks.has(index)) {
        callbacks.set(index, (el: HTMLDivElement | null) => {
          productRefs.current[index] = el;
        });
      }
    });

    return callbacks;
  }, [products.length]);

  useEffect(() => {
    if (products.length > 0) {
      const initialVisible = new Set([0, 1, 2].filter((i) => i < products.length));

      setVisibleProductIndices(initialVisible);
      visibleProductIndicesRef.current = initialVisible;
    }
  }, [products.length]);

  useEffect(() => {
    visibleProductIndicesRef.current = visibleProductIndices;

    const visibleNotComputed = Array.from(visibleProductIndices).filter(
      (idx) => !computedMetrics.has(idx) && computationQueueRef.current.includes(idx),
    );

    if (
      visibleNotComputed.length > 0 &&
      !isComputingRef.current &&
      computationQueueRef.current.length > 0
    ) {
      const computeChunk = () => {
        if (computationQueueRef.current.length === 0 || isComputingRef.current) {
          return;
        }

        isComputingRef.current = true;

        const currentVisible = visibleProductIndicesRef.current;
        const visibleArray = Array.from(currentVisible);
        const notVisible = computationQueueRef.current.filter((i) => !currentVisible.has(i));

        const priorityQueue = [
          ...visibleArray.filter((i) => computationQueueRef.current.includes(i)),
          ...notVisible,
        ];

        const chunkSize = 2;
        const indicesToCompute = priorityQueue.slice(0, chunkSize);

        indicesToCompute.forEach((idx) => {
          const queueIndex = computationQueueRef.current.indexOf(idx);

          if (queueIndex !== -1) {
            computationQueueRef.current.splice(queueIndex, 1);
          }
        });

        setComputedMetrics((prev) => {
          const newMap = new Map(prev);

          indicesToCompute.forEach((index) => {
            const productApiData = productsApiData[index];

            if (productApiData && !newMap.has(index)) {
              newMap.set(
                index,
                buildProductData(
                  productApiData,
                  getSeverityByNmId(productApiData.nmId),
                  isCriticalityEnabled,
                ),
              );
            }
          });

          return newMap;
        });

        isComputingRef.current = false;

        if (computationQueueRef.current.length > 0) {
          if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            (
              window as typeof window & {
                requestIdleCallback: typeof requestIdleCallback;
              }
            ).requestIdleCallback(computeChunk, { timeout: 50 });
          } else {
            setTimeout(computeChunk, 0);
          }
        }
      };

      computeChunk();
    }
  }, [
    visibleProductIndices,
    computedMetrics,
    productsApiData,
    isCriticalityEnabled,
    getSeverityByNmId,
  ]);

  const intersectionObserverRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const isBrowser = typeof window !== 'undefined';
    const supportsIntersectionObserver = isBrowser && 'IntersectionObserver' in window;

    if (!isBrowser || !supportsIntersectionObserver) {
      setVisibleProductIndices(new Set(products.map((_, index) => index)));

      return;
    }

    if (!intersectionObserverRef.current) {
      intersectionObserverRef.current = new IntersectionObserver(
        (entries) => {
          setVisibleProductIndices((prev) => {
            const newSet = new Set(prev);

            entries.forEach((entry) => {
              const target = entry.target as HTMLElement;
              const indexStr = target.getAttribute('data-product-index');

              if (indexStr !== null) {
                const index = parseInt(indexStr, 10);

                if (!isNaN(index)) {
                  if (entry.isIntersecting) {
                    newSet.add(index);
                  }
                }
              }
            });

            return newSet;
          });
        },
        {
          rootMargin: '200px',
          threshold: 0.01,
        },
      );
    }

    const observer = intersectionObserverRef.current;
    const timeoutId = setTimeout(() => {
      productRefs.current.forEach((ref) => {
        if (ref && ref.hasAttribute('data-product-index') && !ref.hasAttribute('data-observed')) {
          ref.setAttribute('data-observed', 'true');
          observer.observe(ref);
        }
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [products.length]);

  useEffect(() => {
    if (!hasMore || isLoadingMore || isPrefetching) return;

    const isBrowser = typeof window !== 'undefined';
    const supportsIntersectionObserver = isBrowser && 'IntersectionObserver' in window;

    if (!isBrowser || !supportsIntersectionObserver) return;

    if (!initialLoadDone) return;

    const scrollContainer = horizontalScrollRef.current;

    if (!scrollContainer) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!infiniteArmedRef.current) {
            infiniteArmedRef.current = true;

            return;
          }

          if (entry.isIntersecting && !prefetchTriggeredRef.current) {
            prefetchTriggeredRef.current = true;
            const nextLimit = currentLimit + 5;

            setCurrentLimit(nextLimit);
          }
        });
      },
      {
        root: scrollContainer,
        rootMargin: '1800px 0px 1800px 4000px',
        threshold: 0.01,
      },
    );

    if (sentinelRef.current) obs.observe(sentinelRef.current);

    return () => obs.disconnect();
  }, [hasMore, isLoadingMore, isPrefetching, initialLoadDone, currentLimit]);

  return (
    <LayoutTablePage className={styles.container}>
      <LayoutTablePage.Header className={styles.header}>РНП</LayoutTablePage.Header>

      <LayoutTablePage.Content className={styles.layoutContent}>
        <div
          ref={horizontalScrollRef}
          onScroll={handleHorizontalScroll}
          className={styles.horizontalScroll}
        >
          <div className={styles.content}>
            <PeriodTableHeader
              checkboxStates={checkboxStates}
              datesData={datesData}
              onCheckboxChange={handleCheckboxChange}
            />

            <PeriodMetricsTable
              workspaceId={workspaceId ?? undefined}
              onDatesDataChange={setDatesData}
            />

            {products.map((product, index) => (
              <RnpProductItem
                key={product.id}
                product={product}
                index={index}
                productWithMetrics={productsWithMetrics[index]}
                productApiData={productsApiData[index]}
                actionLog={productsActionLogs[index]}
                checkboxStates={checkboxStates}
                warningsOpen={warningsOpenState[product.id] ?? false}
                onWarningsToggle={warningToggleCallbacks.get(product.id) || (() => {})}
                currentFiltersData={currentFiltersData}
                onProductRef={productRefCallbacks.get(index) || (() => {})}
                onTagsChange={handleTagsChange}
              />
            ))}

            {(isLoadingMore || isPrefetching) && (
              <div className="flex items-center justify-center py-6 w-full">
                <Spinner size={60} />
              </div>
            )}
            <div ref={sentinelRef} />

            {!hasMore && !isLoadingMore && !isPrefetching && products.length > 0 && (
              <div className="w-full text-center mb-8">Нет данных</div>
            )}
          </div>
        </div>
      </LayoutTablePage.Content>
    </LayoutTablePage>
  );
}
