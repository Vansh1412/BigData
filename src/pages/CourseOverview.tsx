import React from 'react';
import { ArrowRight, Download } from 'lucide-react';
import type { RouteId } from '../types/course';
import { COURSE_INFO, COURSE_OUTCOMES, UNIT_METAS } from '../data/syllabus';

interface CourseOverviewProps {
  onNavigate: (r: RouteId) => void;
}

export const CourseOverview: React.FC<CourseOverviewProps> = ({ onNavigate }) => {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1.2rem' }}>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: 6 }}>
          <span className="pill pill-sage">{COURSE_INFO.code}</span>
          <span className="pill">Session {COURSE_INFO.session}</span>
          <span className="pill">Official Syllabus Authority</span>
        </div>
        <h1>Course Overview &amp; Outcomes Mapping</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>{COURSE_INFO.versionNote}</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 8 }}>
          <a className="btn btn-primary btn-sm" href="/downloads/INT312_All_Documents.zip" download>
            <Download size={14} />
            Download Complete Course Pack (ZIP)
          </a>
          <a className="btn btn-soft btn-sm" href="/downloads/sheets/INT312_Formula_Command_Sheet.pdf" download>
            <Download size={14} />
            Formula &amp; Command Sheet (PDF)
          </a>
        </div>
      </div>

      {/* Course Outcomes Matrix */}
      <div className="card" style={{ marginBottom: '1.2rem' }}>
        <h2 style={{ marginBottom: '0.6rem' }}>Course Outcomes (CO1–CO6)</h2>
        <div className="table-wrap">
          <table className="academic-table">
            <thead>
              <tr>
                <th>CO</th>
                <th>Outcome Statement</th>
                <th>Mapped Units</th>
                <th>Practicals</th>
                <th>Related PYQs</th>
              </tr>
            </thead>
            <tbody>
              {COURSE_OUTCOMES.map((co) => (
                <tr key={co.code}>
                  <td><span className="pill pill-sage">{co.code}</span></td>
                  <td>{co.statement}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {co.units.map((u) => (
                        <button
                          key={u}
                          type="button"
                          className="chip"
                          style={{ padding: '0.12rem 0.5rem', fontSize: 11.5 }}
                          onClick={() => onNavigate(u)}
                        >
                          {u.replace('unit-', 'Unit ')}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td>{co.practicals.map((p) => `P${p}`).join(', ')}</td>
                  <td style={{ fontSize: 12.5 }}>{co.pyqRefs.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Unit-by-Unit Topic Checklist */}
      <h2 style={{ marginBottom: '0.7rem' }}>Official Six-Unit Syllabus Topics</h2>
      <div className="grid-2">
        {UNIT_METAS.map((u) => (
          <div key={u.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="pill pill-sage">UNIT {u.roman}</span>
              <button type="button" className="btn btn-sm btn-soft" onClick={() => onNavigate(u.id)}>
                Open Unit <ArrowRight size={13} />
              </button>
            </div>
            <h3 style={{ marginBottom: 6 }}>{u.title}</h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: 14, color: 'var(--text-secondary)' }}>
              {u.officialTopics.map((t) => (
                <li key={t} style={{ marginBottom: 3 }}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
