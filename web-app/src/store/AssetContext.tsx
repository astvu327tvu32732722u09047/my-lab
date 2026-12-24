import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { AiAssignmentRecord, AssetItem } from '../types/api';

const INITIAL_ASSETS: AssetItem[] = [
  {
    id: 'AST-101',
    name: 'High-Performance Microscope',
    category: 'Laboratory Equipment',
    assetClass: 'Laboratory Equipment',
    riskLevel: 'Low',
    value: '$48,500',
    status: 'Active',
    location: 'Lab Wing A - Bay 02',
    lastInspected: '2026-12-10',
  },
  {
    id: 'AST-102',
    name: 'Centrifuge Machine',
    category: 'Laboratory Equipment',
    assetClass: 'Laboratory Equipment',
    riskLevel: 'Medium',
    value: '$19,200',
    status: 'Action Required',
    location: 'Lab Wing A - Bay 05',
    lastInspected: '2026-11-28',
  },
  {
    id: 'AST-103',
    name: 'Spectrometer System',
    category: 'Analysis Tools',
    assetClass: 'Analysis Tools',
    riskLevel: 'Low',
    value: '$82,000',
    status: 'Active',
    location: 'Analytics Room 104',
    lastInspected: '2026-12-14',
  },
  {
    id: 'AST-104',
    name: '3D Bioprinter',
    category: 'Advanced Equipment',
    assetClass: 'Advanced Equipment',
    riskLevel: 'High',
    value: '$135,000',
    status: 'Maintenance',
    location: 'Cleanroom B1',
    lastInspected: '2026-12-01',
  },
  {
    id: 'AST-105',
    name: 'PCR Thermal Cycler',
    category: 'Laboratory Equipment',
    assetClass: 'Laboratory Equipment',
    riskLevel: 'Low',
    value: '$24,800',
    status: 'Active',
    location: 'Genomics Lab 201',
    lastInspected: '2026-12-18',
  },
  {
    id: 'AST-106',
    name: 'Incubator CO2',
    category: 'Laboratory Equipment',
    assetClass: 'Laboratory Equipment',
    riskLevel: 'Medium',
    value: '$16,400',
    status: 'Active',
    location: 'Cell Culture Suite',
    lastInspected: '2026-12-12',
  },
];

const ASSETS_STORAGE_KEY = 'assetlab_client_assets';
const ASSIGNMENTS_STORAGE_KEY = 'assetlab_ai_assignments';

interface AssetContextValue {
  assets: AssetItem[];
  assignments: AiAssignmentRecord[];
  addAsset: (asset: Omit<AssetItem, 'id' | 'lastInspected'>) => void;
  addAssignment: (assignment: Omit<AiAssignmentRecord, 'id' | 'assignedAt' | 'status'>) => void;
}

const AssetContext = createContext<AssetContextValue | undefined>(undefined);

export const AssetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<AssetItem[]>(() => {
    try {
      const raw = localStorage.getItem(ASSETS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AssetItem[]) : INITIAL_ASSETS;
    } catch {
      return INITIAL_ASSETS;
    }
  });

  const [assignments, setAssignments] = useState<AiAssignmentRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ASSIGNMENTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AiAssignmentRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(assignments));
  }, [assignments]);

  const addAsset = useCallback((asset: Omit<AssetItem, 'id' | 'lastInspected'>) => {
    const newItem: AssetItem = {
      ...asset,
      id: `AST-${Math.floor(200 + Math.random() * 799)}`,
      lastInspected: new Date().toISOString().slice(0, 10),
    };
    setAssets((prev) => [newItem, ...prev]);
  }, []);

  const addAssignment = useCallback(
    (assignment: Omit<AiAssignmentRecord, 'id' | 'assignedAt' | 'status'>) => {
      const record: AiAssignmentRecord = {
        ...assignment,
        id: `ASN-${Math.floor(1000 + Math.random() * 8999)}`,
        assignedAt: new Date().toLocaleString(),
        status: 'Active',
      };
      setAssignments((prev) => [record, ...prev]);
    },
    []
  );

  return (
    <AssetContext.Provider value={{ assets, assignments, addAsset, addAssignment }}>
      {children}
    </AssetContext.Provider>
  );
};

export function useAssets(): AssetContextValue {
  const ctx = useContext(AssetContext);
  if (!ctx) throw new Error('useAssets must be used within AssetProvider');
  return ctx;
}
