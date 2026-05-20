'use client';

import { useQuery } from '@tanstack/react-query';

import { listDocuments } from './billing-document.api';
import type { DocumentsListFilters } from '../model/types';

export function useDocuments(filters: DocumentsListFilters) {
  return useQuery({
    queryKey: ['billing', 'documents', filters],
    queryFn: () => listDocuments(filters),
    staleTime: 1000 * 60,
  });
}
