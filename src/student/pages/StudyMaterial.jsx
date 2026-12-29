import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Search,
  UserRound,
  UserRoundCheck,
  UserRoundMinus,
} from 'lucide-react';
import StudentLayout from '../components/StudentLayout';
import styles from '../CSS/StudyMaterial.module.css';

const recentMaterials = [
  {
    id: 'quadratic',
    title: 'Quadratic Equations - Notes',
    subject: 'Mathematics',
    type: 'PDF',
    size: '2.4 MB',
    date: '10 Jun',
    uploadedBy: 'Mr. Arjun Mehta',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis - Explained',
    subject: 'Science',
    type: 'Video',
    size: 'YouTube',
    date: '10 Jun',
    uploadedBy: 'Mr. Arjun Mehta',
  },
  {
    id: 'grammar',
    title: 'Grammer - Tenses 7 Voice',
    subject: 'English',
    type: 'PDF',
    size: '2.4 MB',
    date: '10 Jun',
    uploadedBy: 'Mr. Arjun Mehta',
  },
];

const allMaterials = Array.from({ length: 6 }, (_, index) => ({
  id: `material-${index + 1}`,
  title: 'Quadratic Equations - Notes',
  subject: 'Mathematics',
  type: 'pdf',
  uploadedBy: 'Mr. Arjun Mehta',
  details: 'Added 10 Jun 2025 · Downloadable',
}));

const rowActions = [
  { label: 'View material access', Icon: UserRound },
  { label: 'Share material', Icon: UserRoundCheck },
  { label: 'Manage material access', Icon: UserRoundMinus },
];

function matchesMaterial(material, query, type) {
  const matchesQuery = material.title.toLowerCase().includes(query);
  const matchesType = type === 'all' || material.type.toLowerCase() === type;
  return matchesQuery && matchesType;
}

function StudyMaterialContent() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [statusMessage, setStatusMessage] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const filteredRecent = useMemo(
    () => recentMaterials.filter((material) => matchesMaterial(material, normalizedQuery, type)),
    [normalizedQuery, type],
  );
  const filteredMaterials = useMemo(
    () => allMaterials.filter((material) => matchesMaterial(material, normalizedQuery, type)),
    [normalizedQuery, type],
  );

  const showUnavailableAction = (action, title) => {
    setStatusMessage(`${action} is not available in this preview: ${title}`);
  };

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <label className={styles.searchBox}>
          <input
            type="search"
            aria-label="Search study material by name"
            placeholder="Search study material by name"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Search size={22} aria-hidden="true" />
        </label>
        <label className={styles.filterBox}>
          <span className={styles.screenReaderOnly}>Filter study materials by file type</span>
          <select
            aria-label="Filter study materials by file type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="all">Filter</option>
            <option value="pdf">PDF</option>
            <option value="video">Video</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
      </div>

      <section className={styles.recentPanel} aria-labelledby="recent-heading">
        <h2 id="recent-heading">Recently Added</h2>
        <div className={styles.recentGrid}>
          {filteredRecent.map((material) => (
            <article className={styles.recentCard} key={material.id}>
              <div className={styles.preview}>
                <span>{material.type}</span>
              </div>
              <h3>{material.title}</h3>
              <div className={styles.metadata}>
                <span className={styles.subject}>
                  <span className={styles.dot} aria-hidden="true" />
                  {material.subject}
                </span>
                <span>{material.size}</span>
                <span>{material.date}</span>
              </div>
              <div className={styles.cardFooter}>
                <span className={styles.teacher}>
                  <span className={styles.avatar} aria-hidden="true" />
                  {material.uploadedBy}
                </span>
                <button
                  type="button"
                  className={styles.downloadButton}
                  onClick={() => showUnavailableAction('Download', material.title)}
                >
                  Download
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.materialPanel} aria-labelledby="materials-heading">
        <h2 id="materials-heading">All Materials</h2>
        <div className={styles.tableWrap}>
          <table className={styles.materialTable}>
            <thead>
              <tr>
                <th scope="col">Material Name</th>
                <th scope="col">Subject</th>
                <th scope="col">Type</th>
                <th scope="col">Uploaded By</th>
                <th scope="col">Actions <span aria-hidden="true">ⓘ</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredMaterials.map((material) => (
                <tr key={material.id}>
                  <td className={styles.materialName}>
                    <span>{material.title}</span>
                    <small>{material.details}</small>
                  </td>
                  <td>{material.subject}</td>
                  <td>{material.type}</td>
                  <td>{material.uploadedBy}</td>
                  <td>
                    <div className={styles.rowActions}>
                      {rowActions.map(({ label, Icon }) => (
                        <button
                          key={label}
                          type="button"
                          aria-label={`${label}: ${material.title}`}
                          onClick={() => showUnavailableAction(label, material.title)}
                        >
                          <Icon size={15} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMaterials.length === 0 && (
                <tr>
                  <td className={styles.emptyState} colSpan="5">No study materials found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className={styles.status} role="status" aria-live="polite">{statusMessage}</p>
      </section>
    </div>
  );
}

function StudyMaterial() {
  return (
    <StudentLayout title="Study Material" subtitle="Academic Year 2025 - 26">
      <StudyMaterialContent />
    </StudentLayout>
  );
}

export default StudyMaterial;
