'use client';

import React, {useState, useEffect, useMemo, useCallback, Suspense} from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { flushSync } from 'react-dom';
import {ReusableTable} from "@/components/table/ReusableTable";
import {Select} from "@/shared/ui/select/Select";
import {SelectPeriod} from "@/shared/ui/select-period/SelectPeriod";
import {useAuthRedirect} from '@/hooks/useAuthRedirect';
import Spinner from "@/shared/ui/spinner/Spinner";
import LayoutTablePage from "@/shared/ui/layouts/LayoutTablePage";
import {HeaderTableControlPanel} from "@/components/table/HeaderTableControlPanel";
import {useWorkspace} from "@/contexts/WorkspaceContext";
import {getWbCard, getWbChecklistRange} from '@/api/api';
import {ChecklistPaginationResponse} from '@/shared/types/types';
import {russianColumnsNames} from "./table-configs/russianColumnsNames";
import {summableColumns} from "./table-configs/summableColumns";
import {toggleColumnsConfig} from "./table-configs/toggleColumnsConfig";
import {hiddenColumns} from "./table-configs/hiddenColumns";
import {columnColors} from "./table-configs/columnColors";
import {getConditionalCellColor} from "./table-configs/conditionalCellColors";

type CardItem = {
    nmId?: string | number;
    name?: string;
    vendorCode?: string;
    [key: string]: unknown;
};

type CardData = CardItem | CardItem[];

type ChecklistData = Record<string, string | number | null>[];

type ChecklistResponse = ChecklistData | ChecklistPaginationResponse;

function ChecklistPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    
    const [columns, setColumns] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(100);
    const [totalCount, setTotalCount] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState<string>('');
    const [dateRange, setDateRange] = useState({from: '', to: ''});
    const {isAuth, isLoading} = useAuthRedirect();
    const [selectedCabinetSid, setSelectedCabinetSid] = useState<string | number>('');
    const [cardData, setCardData] = useState<CardData | null>(null);
    const [isCardLoading, setIsCardLoading] = useState(false);
    const [productName, setProductName] = useState<string>('Товар');
    const [productImage, setProductImage] = useState<string>('https://basket-01.wb.ru/vol1/part1/');
    const [tableData, setTableData] = useState<ChecklistData>([]);

    const [allData, setAllData] = useState<ChecklistData>([]);
    const [hiddenColumnsState, setHiddenColumnsState] = useState<Set<string>>(new Set(hiddenColumns));
    const [isTableLoading, setIsTableLoading] = useState(false);
    const [isPageLoading, setIsPageLoading] = useState(false);
    const [previousPage, setPreviousPage] = useState<number | null>(null);
    const {workspace, error: workspaceError} = useWorkspace();

    const nmIdKey = useMemo(() => 'wb:lastNmId', []);

    const updateURL = useCallback((page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        if (page > 1) {
            params.set('page', page.toString());
        } else {
            params.delete('page');
        }
        router.push(`/checklist?${params.toString()}`, { scroll: false });
    }, [searchParams, router]);

    const handleColumnToggle = (column: string) => {
        setHiddenColumnsState(prev => {
            const newHidden = new Set(prev);
            if (newHidden.has(column)) {
                newHidden.delete(column);
            } else {
                newHidden.add(column);
            }
            return newHidden;
        });
    };

    const extractCardInfo = useCallback((card: CardData | null): { nmId: string | null; name: string | null; image: string | null } => {
        if (!card) return {nmId: null, name: null, image: null};

        const cardItem = Array.isArray(card) ? card[0] : card;
        if (!cardItem) return {nmId: null, name: null, image: null};

        if (cardItem.nmId || cardItem.nmid || cardItem.nm_id) {
            return {
                nmId: String(cardItem.nmId || cardItem.nmid || cardItem.nm_id),
                name: cardItem.name || null,
                image: typeof cardItem.basket === 'string' ? cardItem.basket : null
            };
        }

        if (Array.isArray(cardItem.nms) && cardItem.nms[0]) {
            return {
                nmId: String(cardItem.nms[0]),
                name: cardItem.name || null,
                image: typeof cardItem.basket === 'string' ? cardItem.basket : null
            };
        }

        if (Array.isArray(cardItem.products) && cardItem.products[0]) {
            const product = cardItem.products[0];
            return {
                nmId: String(product.nmId || product.nmid || product.nm_id),
                name: product.name || cardItem.vendorCode || null,
                image: typeof product.basket === 'string' ? product.basket : (typeof cardItem.basket === 'string' ? cardItem.basket : null)
            };
        }

        return {nmId: null, name: null, image: null};
    }, []);

    const loadCardData = useCallback(async () => {
        if (!selectedCabinetSid || cardData || isCardLoading) return;

        try {
            setIsCardLoading(true);
            const card = await getWbCard<CardData>(String(selectedCabinetSid));
            setCardData(card);

            const cardInfo = extractCardInfo(card);
            console.log(cardInfo);
            
            if (cardInfo.nmId && !selectedProduct) {
                setSelectedProduct(cardInfo.nmId);
                setProductName(cardInfo.name || '');
                setProductImage(cardInfo.image || '');
                try {
                    localStorage.setItem(nmIdKey, cardInfo.nmId);
                    if (cardInfo.name) {
                        localStorage.setItem('wb:lastProductName', cardInfo.name);
                    }
                    if (cardInfo.image) {
                        localStorage.setItem('wb:lastProductImage', cardInfo.image);
                    }
                } catch (e) {
                    console.warn('Failed to save product data to localStorage:', e);
                }
            } else if (cardInfo.nmId && selectedProduct && cardInfo.nmId === selectedProduct) {
                setProductName(cardInfo.name || '');
                setProductImage(cardInfo.image || '');
                try {
                    if (cardInfo.name) {
                        localStorage.setItem('wb:lastProductName', cardInfo.name);
                    }
                    if (cardInfo.image) {
                        localStorage.setItem('wb:lastProductImage', cardInfo.image);
                    }
                } catch (e) {
                    console.warn('Failed to save product data to localStorage:', e);
                }
            }
        } catch (e: unknown) {
            console.error('Failed to load card data:', e);
        } finally {
            setIsCardLoading(false);
        }
    }, [selectedCabinetSid, isCardLoading, extractCardInfo, nmIdKey, cardData, selectedProduct]);

    const loadChecklistData = useCallback(async (page: number = 1) => {
        if (!selectedProduct || !workspace?.id) return;

        try {
            setIsTableLoading(true);
            const params = {
                nmId: selectedProduct,
                workspaceId: workspace.id,
                page,
                limit: itemsPerPage
            } as {
                nmId: string | number;
                workspaceId: number;
                startDate?: string;
                endDate?: string;
                page: number;
                limit: number;
            };

            if (dateRange.from) params.startDate = dateRange.from;
            if (dateRange.to) params.endDate = dateRange.to;

            const response = await getWbChecklistRange<ChecklistResponse>(params);
            
            let data: ChecklistData;
            let total: number;
            
            if (Array.isArray(response)) {
                data = response;
                total = data.length;
            } else if (response && typeof response === 'object' && 'data' in response) {
                data = (response as ChecklistPaginationResponse).data || [];
                total = (response as ChecklistPaginationResponse).pagination?.total || data.length;
            } else {
                data = [];
                total = 0;
            }

            const cleanedData = data.map(row => {
                const cleanedRow: Record<string, string | number | null> = {};
                Object.entries(row).forEach(([key, value]) => {
                    if (value !== null && typeof value === 'object') {
                        return;
                    }
                    cleanedRow[key] = value;
                });
                return cleanedRow;
            });

            setAllData(cleanedData);
            setTotalCount(total);

            if (cleanedData.length > 0) {
                const cols = Object.keys(cleanedData[0]);
                setColumns(cols);
            }
        } catch (e: unknown) {
            console.error('Error loading checklist data:', e);
        } finally {
            setIsTableLoading(false);
        }
    }, [selectedProduct, dateRange, workspace?.id, itemsPerPage]);

    const handlePageChange = useCallback(async (page: number | ((prev: number) => number)) => {
        const newPage = typeof page === 'function' ? page(currentPage) : page;

        const isPageChanged = newPage !== currentPage;
        console.log('📄 Page change detected:', {
            from: currentPage,
            to: newPage,
            isPageChanged,
            previousPage
        });
        
        if (!isPageChanged) {
            console.log('⚠️ Same page, skipping');
            return;
        }

        setPreviousPage(currentPage);
        
        flushSync(() => {
            setAllData([]);
            setIsPageLoading(true);
            setCurrentPage(newPage);
        });
        
        updateURL(newPage);
        await loadChecklistData(newPage);
        setIsPageLoading(false);
    }, [loadChecklistData, updateURL, currentPage, previousPage]);

    useEffect(() => {
        const pageFromURL = searchParams.get('page');
        if (pageFromURL) {
            const page = parseInt(pageFromURL, 10);
            if (page > 0) {
                setCurrentPage(page);
            }
        }
        
        try {
            const savedNmId = localStorage.getItem(nmIdKey);
            const savedProductName = localStorage.getItem('wb:lastProductName');
            const savedProductImage = localStorage.getItem('wb:lastProductImage');
            
            if (savedNmId) {
                setSelectedProduct(savedNmId);
            }
            if (savedProductName) {
                setProductName(savedProductName);
            }
            if (savedProductImage) {
                setProductImage(savedProductImage);
            }
        } catch (e) {
            console.warn('Failed to restore product data from localStorage:', e);
        }
        
        return () => {};
    }, [nmIdKey, searchParams]);

    useEffect(() => {
        if (selectedCabinetSid) {
            loadCardData();
        }
    }, [selectedCabinetSid, loadCardData]);

    useEffect(() => {
        if (workspace?.wbCabinet && workspace.wbCabinet.length > 0 && !selectedCabinetSid) {
            const firstCabinetSid = workspace.wbCabinet[0].sid;
            setSelectedCabinetSid(firstCabinetSid);

            try {
                localStorage.setItem('wb:lastSid', String(firstCabinetSid));
            } catch (e) {
                console.warn('Failed to save cabinet sid to localStorage:', e);
            }
        }
    }, [workspace, selectedCabinetSid]);

    useEffect(() => {
        try {
            const savedSid = localStorage.getItem('wb:lastSid');
            if (savedSid && !selectedCabinetSid) {
                setSelectedCabinetSid(savedSid);
            }
        } catch (e) {
            console.warn('Failed to restore cabinet sid from localStorage:', e);
        }
    }, [selectedCabinetSid, setSelectedCabinetSid]);

    useEffect(() => {
        if (selectedCabinetSid) {
            try {
                localStorage.setItem('wb:lastSid', String(selectedCabinetSid));
            } catch (e) {
                console.warn('Failed to save cabinet sid to localStorage:', e);
            }
        }
    }, [selectedCabinetSid]);

    useEffect(() => {
        if (selectedProduct) {
            try {
                localStorage.setItem(nmIdKey, selectedProduct);
            } catch (e) {
                console.warn('Failed to save nmId to localStorage:', e);
            }
        }
    }, [selectedProduct, nmIdKey]);

    useEffect(() => {
        if (selectedProduct && workspace?.id && !isPageLoading) {
            loadChecklistData(currentPage);
        }
    }, [selectedProduct, workspace?.id, loadChecklistData, currentPage, isPageLoading]);

    useEffect(() => {
        console.log('📊 Setting tableData:', {
            allDataLength: allData.length,
            currentPage,
            isPageLoading,
            isTableLoading
        });
        setTableData(allData);
    }, [allData, currentPage, isPageLoading, isTableLoading]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500"/>
            </div>
        );
    }

    if (!isAuth) return null;

    return (
        <LayoutTablePage>
            <HeaderTableControlPanel
                pageName="Чек-лист"
                russianColumnsNames={russianColumnsNames}
                productImage={productImage}
                productName={productName}
                buttons={<>
                    <Select
                        variant="outline"
                        value={selectedProduct}
                        onChange={(val) => {
                            setSelectedProduct(val);
                            setCurrentPage(1);
                            updateURL(1);
                            setAllData([]);
                            if (cardData) {
                                const item = Array.isArray(cardData) 
                                    ? cardData.find(item => String(item.nmId || item.nmid || item.nm_id) === val)
                                    : cardData;
                                if (item?.name || item?.vendorCode) {
                                    setProductName(item.name || item.vendorCode || '');
                                    setProductImage(typeof item.basket === 'string' ? item.basket : '');
                                    try {
                                        localStorage.setItem('wb:lastProductName', item.name || item.vendorCode || '');
                                        if (typeof item.basket === 'string') {
                                            localStorage.setItem('wb:lastProductImage', item.basket);
                                        }
                                    } catch (e) {
                                        console.warn('Failed to save product data to localStorage:', e);
                                    }
                                }
                            }
                        }}
                        options={cardData ? (Array.isArray(cardData) ? cardData.map(item => String(item.nmId || item.nmid || item.nm_id)).filter(Boolean) : [String(cardData.nmId || cardData.nmid || cardData.nm_id)]).filter(Boolean) : []}
                        placeholder={productName || "Загрузка товара..."}
                        renderOption={(id) => {
                            if (!cardData) return `Товар ${id}`;
                            const item = Array.isArray(cardData) 
                                ? cardData.find(item => (item.nmId || item.nmid || item.nm_id) === id)
                                : cardData;
                            return item?.vendorCode ? `${item.nmId || item.nmid || item.nm_id} - ${item.vendorCode}` : `Товар ${id}`;
                        }}
                    />
                    <SelectPeriod
                        variant="outline"
                        value={dateRange}
                        onChange={(range) => {
                            setDateRange(range);
                            setCurrentPage(1);
                            updateURL(1);
                            setAllData([]);
                        }}
                    />
                </>}
                selectedCabinetSid={selectedCabinetSid}
                setSelectedCabinetSid={setSelectedCabinetSid}
                tableDataLength={tableData.length}
                columns={columns}
                workspaceError={workspaceError}
                hiddenColumns={hiddenColumnsState}
                handleColumnToggle={handleColumnToggle}
            />
            <ReusableTable
                key={`table-${currentPage}`}
                data={tableData}
                columns={columns}
                currentPage={currentPage}
                setCurrentPage={handlePageChange}
                selectedProduct="all"
                dateRange={dateRange}
                summableColumns={summableColumns}
                russianColumnsNames={russianColumnsNames}
                toggleColumns={toggleColumnsConfig}
                columnColors={columnColors}
                hiddenColumns={hiddenColumnsState}
                setHiddenColumns={setHiddenColumnsState}
                isTableLoading={isTableLoading || isPageLoading}
                totalCount={totalCount}
                totalPages={Math.ceil(totalCount / itemsPerPage)}
                total={true}
                getConditionalCellColor={getConditionalCellColor}
            />
        </LayoutTablePage>
    );
}

export default function ChecklistPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <Spinner size="8" color="blue-500"/>
            </div>
        }>
            <ChecklistPageContent />
        </Suspense>
    );
}
