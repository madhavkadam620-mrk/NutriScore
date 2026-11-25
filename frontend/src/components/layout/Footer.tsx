import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-700 text-white font-bold text-sm">
              N
            </div>
            <span className="text-sm font-semibold text-slate-800">
              NutriScan AI <span className="font-normal text-slate-500">— AIML Major Project</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
            <Link to="/about" className="hover:text-slate-900 transition-colors">
              Research & Methodology
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              GitHub Repository
            </a>
            <span>Nutri-Score 2023 Algorithm</span>
            <span>FSSAI / Codex Compliant</span>
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} NutriScan AI. Academic & Evaluation Edition.
          </p>
        </div>
      </div>
    </footer>
  );
};
