import React from 'react';
import { Download, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import type { AppSettings } from '../services/storage';
import { DOWNLOAD_RESOURCES } from '../data/downloads';
import { clearAllAnnotations, clearAllHighlights } from '../services/db';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetProgress: () => void;
  onRefreshOverlays: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onRefreshOverlays,
}) => {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <span className="pill pill-sage">PREFERENCES &amp; DOWNLOADS</span>
        <h1 style={{ marginTop: 4 }}>Settings &amp; Storage</h1>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ marginBottom: 10 }}>Appearance</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${settings.theme === 'light' ? 'btn-primary' : ''}`}
            onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
          >
            <Sun size={15} /> Warm Ivory Light Mode
          </button>
          <button
            type="button"
            className={`btn ${settings.theme === 'dark' ? 'btn-primary' : ''}`}
            onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
          >
            <Moon size={15} /> Charcoal Green Dark Mode
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3 style={{ marginBottom: 10 }}>All Downloadable Resources ({DOWNLOAD_RESOURCES.length} Files)</h3>
        <div className="table-wrap">
          <table className="academic-table">
            <thead>
              <tr><th>Document</th><th>Category</th><th>Action</th></tr>
            </thead>
            <tbody>
              {DOWNLOAD_RESOURCES.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.title}</strong>
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{d.description}</div>
                  </td>
                  <td><span className="pill">{d.category}</span></td>
                  <td>
                    <a className="btn btn-sm btn-soft" href={d.url} download={d.filename}>
                      <Download size={13} /> Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10, color: 'var(--terracotta-text)' }}>Data Management</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-terracotta btn-sm"
            onClick={() => {
              if (window.confirm('Reset all course progress, quizzes, and bookmarks?')) onResetProgress();
            }}
          >
            <RotateCcw size={14} /> Reset Progress
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={async () => {
              if (window.confirm('Delete all saved text highlights?')) {
                await clearAllHighlights();
                onRefreshOverlays();
              }
            }}
          >
            <Trash2 size={14} /> Clear All Highlights
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={async () => {
              if (window.confirm('Delete all saved drawing annotations?')) {
                await clearAllAnnotations();
                onRefreshOverlays();
              }
            }}
          >
            <Trash2 size={14} /> Clear All Annotations
          </button>
        </div>
      </div>
    </div>
  );
};
