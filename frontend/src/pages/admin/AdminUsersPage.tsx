import React from 'react';
import { DemoDataBadge } from '../../components/ui/DemoDataBadge';
import { Badge } from '../../components/ui/Badge';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../../components/ui/Table';

export const AdminUsersPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <DemoDataBadge />
        <h1 className="font-heading text-2xl font-bold text-white">User Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect registered user profiles, roles, and security authorization levels.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <Table className="bg-transparent border-slate-800 text-slate-300">
          <TableHeader className="bg-slate-900 border-slate-800 text-slate-400">
            <TableRow className="border-slate-800">
              <TableHead className="text-slate-300">User ID</TableHead>
              <TableHead className="text-slate-300">Name / Email</TableHead>
              <TableHead className="text-slate-300">Role</TableHead>
              <TableHead className="text-slate-300">Joined</TableHead>
              <TableHead className="text-slate-300">Scans</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-slate-800">
            <TableRow className="border-slate-800 hover:bg-slate-900/50">
              <TableCell className="font-mono text-xs text-slate-400">usr_01_jane</TableCell>
              <TableCell>
                <div className="font-medium text-white">Dr. Jane Doe</div>
                <div className="text-xs text-slate-400">demo@nutriscan.ai</div>
              </TableCell>
              <TableCell><Badge variant="brand" size="sm">Admin</Badge></TableCell>
              <TableCell className="text-xs text-slate-400">Nov 15, 2026</TableCell>
              <TableCell className="text-xs text-slate-300">42</TableCell>
            </TableRow>
            <TableRow className="border-slate-800 hover:bg-slate-900/50">
              <TableCell className="font-mono text-xs text-slate-400">usr_02_alex</TableCell>
              <TableCell>
                <div className="font-medium text-white">Alex Rivera</div>
                <div className="text-xs text-slate-400">alex@university.edu</div>
              </TableCell>
              <TableCell><Badge variant="info" size="sm">Researcher</Badge></TableCell>
              <TableCell className="text-xs text-slate-400">Nov 18, 2026</TableCell>
              <TableCell className="text-xs text-slate-300">128</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
