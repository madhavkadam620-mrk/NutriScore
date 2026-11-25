import React from 'react';
import { DemoDataBadge } from '../../components/ui/DemoDataBadge';
import { Badge } from '../../components/ui/Badge';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../components/ui/Table';

export const AdminProductsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <DemoDataBadge />
        <h1 className="font-heading text-2xl font-bold text-white">Product Catalog Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Curated packaged food database records, manual corrections, and Open Food Facts synchronization.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <Table className="bg-transparent border-slate-800 text-slate-300">
          <TableHeader className="bg-slate-900 border-slate-800 text-slate-400">
            <TableRow className="border-slate-800">
              <TableHead className="text-slate-300">Barcode</TableHead>
              <TableHead className="text-slate-300">Product Name</TableHead>
              <TableHead className="text-slate-300">Brand</TableHead>
              <TableHead className="text-slate-300">Nutri-Score</TableHead>
              <TableHead className="text-slate-300">Completeness</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-slate-800">
            <TableRow className="border-slate-800 hover:bg-slate-900/50">
              <TableCell className="font-mono text-xs text-slate-400">3017620422003</TableCell>
              <TableCell className="font-medium text-white">Hazelnut Cocoa Spread</TableCell>
              <TableCell className="text-xs text-slate-400">Ferrero Nutella</TableCell>
              <TableCell><Badge variant="nutriE" size="sm">Grade E</Badge></TableCell>
              <TableCell className="text-xs text-emerald-400">95% (Complete)</TableCell>
            </TableRow>
            <TableRow className="border-slate-800 hover:bg-slate-900/50">
              <TableCell className="font-mono text-xs text-slate-400">7394376616037</TableCell>
              <TableCell className="font-medium text-white">Oat Milk Organic 1L</TableCell>
              <TableCell className="text-xs text-slate-400">Oatly</TableCell>
              <TableCell><Badge variant="nutriB" size="sm">Grade B</Badge></TableCell>
              <TableCell className="text-xs text-emerald-400">92% (Complete)</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
