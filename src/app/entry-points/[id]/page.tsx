'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import { parseRouteParam } from '@/utils/webUtils';
import EntryPointsTable from './ui/EntryPointsTable';
import UploadFileModal from './ui/UploadFileModal';
import { UPLOADED_REPORTS_MOCK } from './mocks';
import type { UploadedReport } from './types';

export default function EntryPointsPage() {
  const params = useParams();
  const workspaceId = parseRouteParam(params?.id);

  const [reports, setReports] = useState<UploadedReport[]>(UPLOADED_REPORTS_MOCK);
  const [isDataOpen, setIsDataOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const dataDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDataOpen) return;
    function handleClick(e: MouseEvent) {
      if (dataDropdownRef.current && !dataDropdownRef.current.contains(e.target as Node)) {
        setIsDataOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isDataOpen]);

  if (!workspaceId) return null;

  const handleUpload = (name: string) =>
    setReports((prev) => [...prev, { id: `r-${Date.now()}`, label: name }]);

  return (
    <LayoutTablePage>
      {/* Page title row */}
      <div style={{ padding: '16px 0' }}>
        <h1
          style={{
            fontFamily: 'inherit',
            fontWeight: 600,
            fontSize: 20,
            color: '#762ada',
            margin: 0,
          }}
        >
          Точки входа
        </h1>
      </div>

      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 0 16px',
        }}
      >
        <div style={{ position: 'relative' }} ref={dataDropdownRef}>
          <button
            onClick={() => setIsDataOpen((p) => !p)}
            style={{
              width: 250,
              height: 40,
              padding: '0 16px',
              border: '1px solid #dbdfe9',
              borderRadius: 8,
              background: 'white',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: 8,
              fontSize: 14,
              fontWeight: 500,
              color: '#4b5675',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            <span>Данные</span>
            <span
              style={{
                position: 'absolute',
                right: 12,
                fontSize: 10,
                color: '#78829d',
                transition: 'transform 150ms',
                transform: isDataOpen ? 'rotate(180deg)' : 'none',
              }}
            >
              ▾
            </span>
          </button>
          {isDataOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                left: 0,
                width: 380,
                background: 'white',
                border: '1px solid #dbdfe9',
                borderRadius: 8,
                padding: 8,
                zIndex: 30,
                boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 36px',
                  gap: 6,
                  padding: '4px 4px 8px',
                  fontSize: 12,
                  fontWeight: 500,
                  color: '#78829d',
                  borderBottom: '1px solid #f1f1f4',
                  marginBottom: 6,
                }}
              >
                <span>Загруженные отчёты</span>
                <span style={{ textAlign: 'center' }}>—</span>
              </div>
              {reports.length === 0 && (
                <div style={{ fontSize: 13, color: '#99a1b7', padding: '8px 4px' }}>
                  Нет загруженных отчётов
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {reports.map((report) => (
                  <div
                    key={report.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 36px',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        border: '1px solid #dbdfe9',
                        borderRadius: 6,
                        padding: '6px 10px',
                        fontSize: 13,
                        color: '#252f4a',
                        background: '#f9f9f9',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {report.label}
                    </div>
                    <button
                      onClick={() => setReports((prev) => prev.filter((r) => r.id !== report.id))}
                      aria-label="Удалить"
                      style={{
                        height: 32,
                        width: 36,
                        border: '1px solid #dbdfe9',
                        borderRadius: 6,
                        background: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#78829d',
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          style={{
            height: 40,
            padding: '11px 12px',
            border: '1px solid #dbdfe9',
            borderRadius: 8,
            background: 'white',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 14,
            fontWeight: 500,
            color: '#4b5675',
            cursor: 'pointer',
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>Загрузить файл</span>
        </button>
      </div>

      <EntryPointsTable />

      <UploadFileModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUpload={handleUpload}
      />
    </LayoutTablePage>
  );
}
