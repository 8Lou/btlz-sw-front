'use client';

import React, {UIEvent, useRef, useState, useEffect, useMemo, useCallback} from 'react';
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
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);
    const [currentFiltersData, setCurrentFiltersData] = useState<RnpFiltersData | null>(null);

    const scrollRefs = useRef<(HTMLDivElement | null)[]>([]);
    const scrollbarRef = useRef<CustomScrollbarHandle>(null);
    const datesDataRef = useRef<HTMLDivElement>(null);
    const isSyncing = useRef(false);
    const [visibleProductIndices, setVisibleProductIndices] = useState<Set<number>>(new Set());
    const visibleProductIndicesRef = useRef<Set<number>>(new Set());
    const productRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const fetchOptions = async () => {
            if (!params?.id) return;
            setIsLoadingFilters(true);
            setHasErrorFilters(false);
            try {
                const data = await getWbRnpOptions<RnpOptions>(Number(params.id));
                if (data && data.filters && data.orderings) {
                    setFilters(data.filters || []);
                    setOrderings(data.orderings || []);
                }
            } catch (error) {
                console.error('Error fetching RNP options:', error);
                setHasErrorFilters(true);
            } finally {
                setIsLoadingFilters(false);
            }
        };
        fetchOptions();
    }, [params?.id]);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!params?.id || !currentFiltersData) return;
            
            setIsLoadingProducts(true);
            try {
                const response = await getWbRnpCards<ProductsResponse>(
                    {
                        workspaceId: Number(params.id),
                        page: 1,
                        limit: 10,
                    },
                    {
                        filters: currentFiltersData.filters,
                        month: currentFiltersData.month,
                        sort: currentFiltersData.sort,
                        buyoutType: currentFiltersData.buyoutType,
                        drrType: currentFiltersData.drrType,
                    }
                );

                const productsData = response?.data || [];
                setProductsApiData(productsData);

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

                setProducts(transformedProducts);
                
                const newWarningsState: Record<string, boolean> = {};
                transformedProducts.forEach((product) => {
                    newWarningsState[product.id] = false;
                });
                setWarningsOpenState(newWarningsState);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setIsLoadingProducts(false);
            }
        };

        fetchProducts();
    }, [params?.id, currentFiltersData]);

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

        const newQueue = products.map((_, index) => index);
        computationQueueRef.current = newQueue;
        setComputedMetrics(new Map());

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
            if (!productApiData) return null;

            const productMetrics = computedMetrics.get(index);
            if (!productMetrics) return null;
            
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

    const warningsToggleHandlers = useMemo(() => {
        const handlers = new Map<string, () => void>();
        products.forEach((product) => {
            handlers.set(product.id, () => {
                setWarningsOpenState(prev => ({
                    ...prev,
                    [product.id]: !prev[product.id]
                }));
            });
        });
        return handlers;
    }, [products]);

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
    }, [products.length, productsWithMetrics.length, products]);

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
                    // Объединенная логика загрузки
                    const hasProductsLoading = !isLoadingProducts && products.length > 0 && computedMetrics.size < products.length;
                    const computedCount = computedMetrics.size;
                    const totalCount = products.length;

                    // Функция рендеринга одного продукта
                    const renderProduct = (product: ProductData, index: number) => {
                        const computedProductMetrics = computedMetrics.get(index);
                        const productWithMetrics = productsWithMetrics.find(p => p.product.id === product.id);
                        const isComputed = !!computedProductMetrics;

                        // Рендерим полный компонент если вычислен (независимо от видимости)
                        // Lazy loading применяется только для вычислений, а не для рендеринга
                        if (isComputed && productWithMetrics) {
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
                                        onWarningsToggle={warningsToggleHandlers.get(product.id) || (() => {})}
                                        scrollRef={(el) => {
                                            scrollRefs.current[index + 2] = el;
                                        }}
                                        onScroll={syncScroll(index + 2)}
                                        mockMetricsData={productWithMetrics.productMetrics.dayPlanData}
                                        mockClicksData={productWithMetrics.productMetrics.chartsData}
                                        mockChartFor30days={productWithMetrics.productMetrics.charts30}
                                        mockMonthlyForecastData={productWithMetrics.productMetrics.monthlyForecastData}
                                        mockDatesData={productWithMetrics.productMetrics.datesData}
                                        chartDates={productWithMetrics.productMetrics.dates30}
                                        productData={productWithMetrics.productData}
                                    />
                                </div>
                            );
                        }
                    };
                    if (hasProductsLoading) {
                        return (
                            <>
                                <div className={styles.loading}>
                                    Загрузка данных... ({computedCount}/{totalCount})
                                </div>
                                {products.map((product, index) => renderProduct(product, index))}
                            </>
                        );
                    }

                    // Все загружено - показываем все компоненты
                    return products.map((product, index) => renderProduct(product, index));
                })()}
                </div>
            <CustomScrollbar
                ref={scrollbarRef}
                onScroll={handleCustomScrollbarChange}
            />
        </LayoutTablePage>
    );
}
