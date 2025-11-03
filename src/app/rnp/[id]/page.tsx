'use client';

import React, {UIEvent, useRef, useState, useEffect, useMemo, useCallback, startTransition} from 'react';
import { useParams } from 'next/navigation';
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import CustomScrollbar, {CustomScrollbarHandle} from "@/shared/ui/scrollbar/CustomScrollbar";
import {PeriodMetricsTable} from "@/app/rnp/components";
import {ProductMetricsTable} from "@/app/rnp/components";
import {PeriodTableHeader} from "@/app/rnp/components";
import { CheckboxStates, DateData, Filter, Ordering, ProductApiData } from "@/app/rnp/types";
import { getWbRnpOptions, getWbRnpCards } from '@/api/api';
import { RnpFiltersData } from '@/app/rnp/components';
import { buildProductData } from '@/app/rnp/components/PeriodMetricsTable/transform';
import styles from './styles.module.scss'

interface RnpOptions {
    filters: Filter[];
    orderings: Ordering[];
}

interface ProductsResponse {
    data: ProductApiData[];
}

interface ProductData {
    id: string;
    productId: string;
    imageSrc: string;
    warningsCount: number;
    organicPercent: string;
    searchAdsPercent: string;
    categoryAdsPercent: string;
    externalPercent: string;
    title: string;
    article: string;
    tags: string[];
}

export default function RnpPage() {
    const params = useParams();
    const [warningsOpenState, setWarningsOpenState] = useState<Record<string, boolean>>({});
    const [checkboxStates, setCheckboxStates] = useState<CheckboxStates>({
        considerBuyoutPercent: false,
        showByDays: false,
        showActualDataCharts: false,
    });
    const [filters, setFilters] = useState<Filter[]>([]);
    const [orderings, setOrderings] = useState<Ordering[]>([]);
    const [isLoadingFilters, setIsLoadingFilters] = useState(false);
    const [hasErrorFilters, setHasErrorFilters] = useState(false);
    const [datesData, setDatesData] = useState<DateData[]>([]);
    const [products, setProducts] = useState<ProductData[]>([]);
    const [productsApiData, setProductsApiData] = useState<ProductApiData[]>([]);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [currentLimit, setCurrentLimit] = useState(10);
    const [hasMore, setHasMore] = useState(true);
    const [currentFiltersData, setCurrentFiltersData] = useState<RnpFiltersData | null>(null);

    const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
    const scrollbarRef = useRef<CustomScrollbarHandle>(null);
    const datesDataRef = useRef<HTMLDivElement>(null);
    const isSyncing = useRef(false);
    const [visibleProductIndices, setVisibleProductIndices] = useState<Set<number>>(new Set());
    const visibleProductIndicesRef = useRef<Set<number>>(new Set());
    const productRefs = useRef<(HTMLDivElement | null)[]>([]);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const lastFetchKeyRef = useRef<string>("");
    const prevCountRef = useRef<number>(0);
    const optionsRequestIdRef = useRef(0);
    const productsRequestIdRef = useRef(0);
    const [initialLoadDone, setInitialLoadDone] = useState(false);
    const infiniteArmedRef = useRef(false);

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

    useEffect(() => {
        const fetchOptions = async () => {
            if (!params?.id) return;
            const requestId = ++optionsRequestIdRef.current;
            setIsLoadingFilters(true);
            setHasErrorFilters(false);
            try {
                const data = await getWbRnpOptions<RnpOptions>(Number(params.id));
                if (optionsRequestIdRef.current !== requestId) return;
                if (data && data.filters && data.orderings) {
                    setFilters(data.filters || []);
                    setOrderings(data.orderings || []);
                }
            } catch (error) {
                if (optionsRequestIdRef.current === requestId) {
                    console.error('Error fetching RNP options:', error);
                    setHasErrorFilters(true);
                }
            } finally {
                if (optionsRequestIdRef.current === requestId) {
                    setIsLoadingFilters(false);
                }
            }
        };
        fetchOptions();
    }, [params?.id]);

    useEffect(() => {
        setProducts([]);
        setProductsApiData([]);
        setComputedMetrics(new Map());
        computationQueueRef.current = [];
        setHasMore(true);
        prevCountRef.current = 0;
        lastFetchKeyRef.current = "";
        productRefs.current = [];
        setVisibleProductIndices(new Set());
        visibleProductIndicesRef.current = new Set();
        setInitialLoadDone(false);
        infiniteArmedRef.current = false;
    }, [params?.id, currentFiltersData]);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!params?.id || !currentFiltersData) return;
            const key = JSON.stringify({
                id: Number(params.id),
                page: 1,
                limit: currentLimit,
                buyoutType: currentFiltersData.buyoutType ?? 'fact',
                drrType: currentFiltersData.drrType ?? 'orders',
                month: currentFiltersData.month,
                sort: currentFiltersData.sort,
                filters: currentFiltersData.filters,
            });
            if (lastFetchKeyRef.current === key) return;
            lastFetchKeyRef.current = key;

            if (currentLimit > 10) {
                setIsLoadingMore(true);
            }
            try {
                const requestId = ++productsRequestIdRef.current;
                const response = await getWbRnpCards<ProductsResponse>(
                    {
                        workspaceId: Number(params.id),
                        page: 1,
                        limit: currentLimit,
                    },
                    {
                        filters: currentFiltersData.filters,
                        month: currentFiltersData.month,
                        sort: currentFiltersData.sort,
                        buyoutType: currentFiltersData.buyoutType,
                        drrType: currentFiltersData.drrType,
                    }
                );
                if (productsRequestIdRef.current !== requestId) return;
                const productsData = response?.data || [];
                const prevCount = products.length;
                startTransition(() => setProductsApiData(productsData));
                try {
                    const initialCount = Math.min(6, Math.max(productsData.length - prevCount, 0));
                    if (initialCount > 0) {
                        startTransition(() => setComputedMetrics(prev => {
                            const next = new Map(prev);
                            for (let i = 0; i < initialCount; i++) {
                                const idx = prevCount + i;
                                const metrics = buildProductData(productsData[idx], checkboxStates.considerBuyoutPercent);
                                next.set(idx, metrics);
                            }
                            return next;
                        }));
                    }
                } catch (e) {
                    console.error(e)
                }

                const transformedProducts: ProductData[] = productsData.map((product) => ({
                    id: `product-${product.nmId}`,
                    productId: String(product.nmId),
                    imageSrc: product.cardData.imageUrl,
                    warningsCount: 0,
                    organicPercent: `${product.cardData.organicPercent}%`,
                    searchAdsPercent: `${product.cardData.advSearchPercent}%`,
                    categoryAdsPercent: `${product.cardData.advPolkiPercent}%`,
                    externalPercent: `${product.cardData.advExternalPercent}%`,
                    title: product.cardData.title,
                    article: product.cardData.vendorCode,
                    tags: product.cardData.tags || [],
                }));
                runWithScrollAnchor(() => {
                    startTransition(() => setProducts(transformedProducts));
                });
                
                const newWarningsState: Record<string, boolean> = {};
                transformedProducts.forEach((product) => {
                    newWarningsState[product.id] = false;
                });
                startTransition(() => setWarningsOpenState(newWarningsState));
                if (productsData.length < currentLimit) {
                    setHasMore(false);
                } else {
                    setHasMore(true);
                }
                setInitialLoadDone(true);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                if (currentLimit > 10) {
                    setIsLoadingMore(false);
                }
            }
        };

        fetchProducts();
    }, [params?.id, currentFiltersData, currentLimit, runWithScrollAnchor]);

    const handleCheckboxChange = (key: keyof typeof checkboxStates) => (checked: boolean) => {
        const currentScrollPosition = scrollRefs.current[0]?.scrollLeft || 0;

        setCheckboxStates(prev => ({
            ...prev,
            [key]: checked
        }));

        if (key === 'showByDays' && checked && datesDataRef.current) {
            setTimeout(() => {
                datesDataRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                    inline: 'nearest'
                });

                setTimeout(() => {
                    const firstScrollableElement = scrollRefs.current[0];
                    if (firstScrollableElement && scrollbarRef.current) {
                        const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                        if (max > 0) {
                            const columnWidth = 150;
                            const newScrollPosition = Math.min(currentScrollPosition + columnWidth, max);

                            firstScrollableElement.scrollTo({
                                left: newScrollPosition,
                                behavior: 'smooth'
                            });

                            scrollbarRef.current.updatePosition(newScrollPosition, max);
                        }
                    }
                }, 400);
            }, 100);
        }
    };

    const syncScroll = useCallback((sourceIndex: number) => (e: UIEvent<HTMLDivElement>) => {
        if (isSyncing.current) return;
        isSyncing.current = true;

        const element = e.currentTarget as HTMLDivElement;
        const left = element.scrollLeft;
        const max = element.scrollWidth - element.clientWidth;

        scrollRefs.current.forEach((ref, index) => {
            if (ref && index !== sourceIndex) {
                ref.scrollLeft = left;
            }
        });

        scrollbarRef.current?.updatePosition(left, max);

        isSyncing.current = false;
    }, []);

    const handleCustomScrollbarChange = (position: number) => {
        if (isSyncing.current) return;
        isSyncing.current = true;

        scrollRefs.current.forEach((ref) => {
            if (ref) {
                ref.scrollLeft = position;
            }
        });

        isSyncing.current = false;
    };

    useEffect(() => {
        const initializeScrollbar = () => {
            const firstScrollableElement = scrollRefs.current[0];
            if (firstScrollableElement && scrollbarRef.current) {
                const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                if (max > 0) {
                    const currentPosition = firstScrollableElement.scrollLeft || 0;
                    scrollbarRef.current.updatePosition(currentPosition, max);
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
    }, []);

    useEffect(() => {
        const updateScrollbarForDaysToggle = () => {
            const firstScrollableElement = scrollRefs.current[0];
            if (firstScrollableElement && scrollbarRef.current) {
                const max = firstScrollableElement.scrollWidth - firstScrollableElement.clientWidth;
                if (max > 0) {
                    const currentPosition = firstScrollableElement.scrollLeft || 0;
                    scrollbarRef.current.updatePosition(currentPosition, max);
                }
            }
        };

        const timeoutId = setTimeout(updateScrollbarForDaysToggle, 50);

        return () => clearTimeout(timeoutId);
    }, [checkboxStates.showByDays]);

    const [computedMetrics, setComputedMetrics] = useState<Map<number, ReturnType<typeof buildProductData>>>(new Map());
    const computationQueueRef = useRef<number[]>([]);
    const isComputingRef = useRef(false);

    useEffect(() => {
        if (products.length === 0 || productsApiData.length === 0) {
            setComputedMetrics(new Map());
            return;
        }

        const newQueue = products
            .map((_, index) => index)
            .filter((idx) => !computedMetrics.has(idx));
        computationQueueRef.current = newQueue;

        const computeChunk = () => {
            if (computationQueueRef.current.length === 0 || isComputingRef.current) {
                return;
            }

            isComputingRef.current = true;

            const currentVisible = visibleProductIndicesRef.current;
            const visibleArray = Array.from(currentVisible);
            const notVisible = computationQueueRef.current.filter(i => !currentVisible.has(i));
            
            const priorityQueue = [...visibleArray.filter(i => computationQueueRef.current.includes(i)), ...notVisible];
            
            const chunkSize = 4;
            const indicesToCompute = priorityQueue.slice(0, chunkSize);
            
            indicesToCompute.forEach(idx => {
                const queueIndex = computationQueueRef.current.indexOf(idx);
                if (queueIndex !== -1) {
                    computationQueueRef.current.splice(queueIndex, 1);
                }
            });

            setComputedMetrics(prev => {
                const newMap = new Map(prev);
                indicesToCompute.forEach(index => {
                    const productApiData = productsApiData[index];
                    if (productApiData && !newMap.has(index)) {
                        newMap.set(index, buildProductData(productApiData, checkboxStates.considerBuyoutPercent));
                    }
                });
                return newMap;
            });

            isComputingRef.current = false;

            if (computationQueueRef.current.length > 0) {
                if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                    (window as typeof window & { requestIdleCallback: typeof requestIdleCallback }).requestIdleCallback(computeChunk, { timeout: 100 });
                } else {
                    setTimeout(computeChunk, 0);
                }
            }
        };

        computeChunk();
    }, [products, productsApiData, checkboxStates.considerBuyoutPercent]);

    const productsWithMetrics = useMemo(() => {
        return products.map((product, index) => {
            const productApiData = productsApiData[index];
            const productMetrics = computedMetrics.get(index);
            if (!productApiData || !productMetrics) return null;
            return {
                product,
                productMetrics,
                productData: {
                    productId: product.productId,
                    imageSrc: product.imageSrc,
                    warningsCount: product.warningsCount,
                    organicPercent: product.organicPercent,
                    searchAdsPercent: product.searchAdsPercent,
                    categoryAdsPercent: product.categoryAdsPercent,
                    externalPercent: product.externalPercent,
                    title: product.title,
                    article: product.article,
                    tags: product.tags
                }
            };
        }).filter(Boolean) as Array<{
            product: ProductData;
            productMetrics: ReturnType<typeof buildProductData>;
            productData: {
                productId: string;
                imageSrc: string;
                warningsCount: number;
                organicPercent: string;
                searchAdsPercent: string;
                categoryAdsPercent: string;
                externalPercent: string;
                title: string;
                article: string;
                tags: string[];
            };
        }>;
    }, [products, productsApiData, computedMetrics]);

    const toggleWarning = useCallback((id: string) => {
        setWarningsOpenState(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    }, []);

    useEffect(() => {
        if (products.length > 0) {
            const initialVisible = new Set([0, 1, 2].filter(i => i < products.length));
            setVisibleProductIndices(initialVisible);
            visibleProductIndicesRef.current = initialVisible;
        }
    }, [products.length]);

    useEffect(() => {
        visibleProductIndicesRef.current = visibleProductIndices;
        
        const visibleNotComputed = Array.from(visibleProductIndices).filter(
            idx => !computedMetrics.has(idx) && computationQueueRef.current.includes(idx)
        );
        
        if (visibleNotComputed.length > 0 && !isComputingRef.current && computationQueueRef.current.length > 0) {
            const computeChunk = () => {
                if (computationQueueRef.current.length === 0 || isComputingRef.current) {
                    return;
                }

                isComputingRef.current = true;

                const currentVisible = visibleProductIndicesRef.current;
                const visibleArray = Array.from(currentVisible);
                const notVisible = computationQueueRef.current.filter(i => !currentVisible.has(i));
                
                const priorityQueue = [...visibleArray.filter(i => computationQueueRef.current.includes(i)), ...notVisible];
                
                const chunkSize = 2;
                const indicesToCompute = priorityQueue.slice(0, chunkSize);
                
                indicesToCompute.forEach(idx => {
                    const queueIndex = computationQueueRef.current.indexOf(idx);
                    if (queueIndex !== -1) {
                        computationQueueRef.current.splice(queueIndex, 1);
                    }
                });

                setComputedMetrics(prev => {
                    const newMap = new Map(prev);
                    indicesToCompute.forEach(index => {
                        const productApiData = productsApiData[index];
                        if (productApiData && !newMap.has(index)) {
                            newMap.set(index, buildProductData(productApiData, checkboxStates.considerBuyoutPercent));
                        }
                    });
                    return newMap;
                });

                isComputingRef.current = false;

                if (computationQueueRef.current.length > 0) {
                    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                        (window as typeof window & { requestIdleCallback: typeof requestIdleCallback }).requestIdleCallback(computeChunk, { timeout: 50 });
                    } else {
                        setTimeout(computeChunk, 0);
                    }
                }
            };

            computeChunk();
        }
    }, [visibleProductIndices, computedMetrics, productsApiData, checkboxStates.considerBuyoutPercent]);

    useEffect(() => {
        if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
            setVisibleProductIndices(new Set(products.map((_, index) => index)));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                setVisibleProductIndices(prev => {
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
            }
        );

        const timeoutId = setTimeout(() => {
            productRefs.current.forEach((ref) => {
                if (ref && ref.hasAttribute('data-product-index')) {
                    observer.observe(ref);
                }
            });
        }, 100);

        return () => {
            clearTimeout(timeoutId);
            observer.disconnect();
        };
    }, [products.length, products]);

    useEffect(() => {
        if (!hasMore || isLoadingMore) return;
        if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
        if (!initialLoadDone) return;
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!infiniteArmedRef.current) {
                    // Игнорируем самый первый intersect (часто случается при монтировании)
                    infiniteArmedRef.current = true;
                    return;
                }
                if (entry.isIntersecting) {
                    setCurrentLimit(l => l + 5);
                }
            });
        }, { rootMargin: '400px', threshold: 0.01 });
        if (sentinelRef.current) obs.observe(sentinelRef.current);
        return () => obs.disconnect();
    }, [hasMore, isLoadingMore, initialLoadDone]);

    return (
        <LayoutTablePage>
            <h1 className={styles.title}>
                РНП
            </h1>
                <PeriodTableHeader
                    ref={datesDataRef}
                    checkboxStates={checkboxStates}
                    datesData={datesData.length > 0 ? datesData : []}
                    scrollRef={(el) => {
                        scrollRefs.current[0] = el;
                    }}
                    onScroll={syncScroll(0)}
                    onCheckboxChange={handleCheckboxChange}
                />
            <div className={styles.content}>
                <PeriodMetricsTable
                    checkboxStates={checkboxStates}
                    onCheckboxChange={handleCheckboxChange}
                    scrollRef={(el) => {
                        scrollRefs.current[1] = el;
                    }}
                    onScroll={syncScroll(1)}
                    filters={filters}
                    orderings={orderings}
                    isLoadingFilters={isLoadingFilters}
                    hasErrorFilters={hasErrorFilters}
                    workspaceId={params?.id ? Number(params.id) : undefined}
                    onDatesDataChange={setDatesData}
                    onFiltersDataChange={setCurrentFiltersData}
                />
                {(() => {
                    const renderProduct = (product: ProductData, index: number) => {
                        const productWithMetrics = productsWithMetrics[index];
                        if (!productWithMetrics) return null;
                        return (
                            <div
                                key={product.id}
                                data-product-index={index}
                                ref={(el) => {
                                    productRefs.current[index] = el;
                                }}
                            >
                                    <ProductMetricsTable
                                    checkboxStates={checkboxStates}
                                    warningsOpen={warningsOpenState[product.id] || false}
                                    onWarningsToggle={() => toggleWarning(product.id)}
                                    scrollRef={(el) => {
                                        scrollRefs.current[index + 2] = el;
                                    }}
                                    onScroll={syncScroll(index + 2)}
                                    metricsData={productWithMetrics.productMetrics.dayPlanData}
                                    clicksData={productWithMetrics.productMetrics.chartsData}
                                    chartFor30days={productWithMetrics.productMetrics.charts30}
                                    monthlyForecastData={productWithMetrics.productMetrics.monthlyForecastData}
                                    datesData={productWithMetrics.productMetrics.datesData}
                                    chartDates={productWithMetrics.productMetrics.dates30}
                                        productData={productWithMetrics.productData}
                                        warnings={productsApiData[index]?.warnings}
                                        tasks={productsApiData[index]?.actionPlan}
                                        actionLog={productsApiData[index]?.actionLog}
                                />
                            </div>
                        );
                    };
                    return products.map((product, index) => renderProduct(product, index));
                })()}
                </div>
            {hasMore && (
                <div ref={sentinelRef} style={{ padding: '12px 0', textAlign: 'center' }}>
                    {isLoadingMore ? 'Загрузка данных…' : ''}
                </div>
            )}
            <CustomScrollbar
                ref={scrollbarRef}
                onScroll={handleCustomScrollbarChange}
            />
        </LayoutTablePage>
    );
}
