import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Search,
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
  activity: '2 hrs ago',
  priority: 'High',
  status: 'Open',
}));

const rowActions = [
  { label: 'View material access', Icon: UserAccessIcon },
  { label: 'Share material', Icon: UserActivityIcon },
  { label: 'Manage material access', Icon: UserRemoveIcon },
];

function UserAccessIcon() {
  return (
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none" aria-hidden="true">
      <rect width="28.2148" height="28.2148" rx="14.1074" fill="#E5F588" />
      <path d="M14.1074 14.1074C14.7008 14.1074 15.2808 13.9315 15.7741 13.6018C16.2675 13.2722 16.652 12.8037 16.8791 12.2555C17.1061 11.7073 17.1655 11.1041 17.0498 10.5222C16.934 9.94021 16.6483 9.40566 16.2287 8.9861C15.8092 8.56655 15.2746 8.28082 14.6927 8.16507C14.1108 8.04931 13.5076 8.10872 12.9594 8.33578C12.4112 8.56285 11.9427 8.94736 11.613 9.44071C11.2834 9.93406 11.1074 10.5141 11.1074 11.1074C11.1082 11.9028 11.4245 12.6654 11.987 13.2279C12.5494 13.7903 13.312 14.1066 14.1074 14.1074ZM14.1074 9.10742C14.503 9.10742 14.8897 9.22472 15.2186 9.44448C15.5475 9.66425 15.8038 9.9766 15.9552 10.3421C16.1066 10.7075 16.1462 11.1096 16.069 11.4976C15.9918 11.8856 15.8013 12.2419 15.5216 12.5216C15.2419 12.8013 14.8856 12.9918 14.4976 13.069C14.1096 13.1462 13.7075 13.1066 13.3421 12.9552C12.9766 12.8038 12.6642 12.5475 12.4445 12.2186C12.2247 11.8897 12.1074 11.503 12.1074 11.1074C12.1074 10.577 12.3181 10.0683 12.6932 9.69321C13.0683 9.31814 13.577 9.10742 14.1074 9.10742Z" fill="#4B5563" />
      <path d="M14.1074 15.1074C12.9144 15.1087 11.7705 15.5833 10.9269 16.4269C10.0833 17.2705 9.60875 18.4144 9.60742 19.6074C9.60742 19.74 9.6601 19.8672 9.75387 19.961C9.84764 20.0547 9.97481 20.1074 10.1074 20.1074C10.24 20.1074 10.3672 20.0547 10.461 19.961C10.5547 19.8672 10.6074 19.74 10.6074 19.6074C10.6074 18.6792 10.9762 17.7889 11.6325 17.1325C12.2889 16.4762 13.1792 16.1074 14.1074 16.1074C15.0357 16.1074 15.9259 16.4762 16.5823 17.1325C17.2387 17.7889 17.6074 18.6792 17.6074 19.6074C17.6074 19.74 17.6601 19.8672 17.7539 19.961C17.8476 20.0547 17.9748 20.1074 18.1074 20.1074C18.24 20.1074 18.3672 20.0547 18.461 19.961C18.5547 19.8672 18.6074 19.74 18.6074 19.6074C18.6061 18.4144 18.1316 17.2705 17.2879 16.4269C16.4443 15.5833 15.3005 15.1087 14.1074 15.1074Z" fill="#4B5563" />
    </svg>
  );
}

function UserActivityIcon() {
  return (
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none" aria-hidden="true">
      <rect width="28.2148" height="28.2148" rx="14.1074" fill="#E5F588" />
      <path d="M16.6075 20.1074C15.9153 20.1074 15.2386 19.9022 14.663 19.5176C14.0874 19.133 13.6388 18.5864 13.3739 17.9468C13.109 17.3073 13.0397 16.6035 13.1748 15.9246C13.3098 15.2457 13.6431 14.622 14.1326 14.1326C14.6221 13.6431 15.2458 13.3097 15.9247 13.1747C16.6036 13.0396 17.3074 13.1089 17.9469 13.3738C18.5864 13.6388 19.1331 14.0874 19.5176 14.6629C19.9022 15.2385 20.1075 15.9152 20.1075 16.6074C20.1064 17.5354 19.7374 18.425 19.0812 19.0811C18.4251 19.7373 17.5354 20.1064 16.6075 20.1074ZM16.6075 14.1074C16.113 14.1074 15.6297 14.254 15.2186 14.5288C14.8075 14.8035 14.487 15.1939 14.2978 15.6507C14.1086 16.1075 14.0591 16.6102 14.1555 17.0951C14.252 17.5801 14.4901 18.0256 14.8397 18.3752C15.1894 18.7248 15.6348 18.9629 16.1198 19.0594C16.6047 19.1559 17.1074 19.1063 17.5642 18.9171C18.021 18.7279 18.4115 18.4075 18.6862 17.9963C18.9609 17.5852 19.1075 17.1019 19.1075 16.6074C19.1067 15.9446 18.8431 15.3092 18.3744 14.8405C17.9057 14.3719 17.2703 14.1082 16.6075 14.1074ZM17.461 17.4609C17.5547 17.3672 17.6074 17.24 17.6074 17.1074C17.6074 16.9748 17.5547 16.8477 17.461 16.7539L17.1075 16.4004V15.6074C17.1075 15.4748 17.0548 15.3476 16.9611 15.2539C16.8673 15.1601 16.7401 15.1074 16.6075 15.1074C16.4749 15.1074 16.3477 15.1601 16.2539 15.2539C16.1602 15.3476 16.1075 15.4748 16.1075 15.6074V16.6074C16.1075 16.74 16.1602 16.8672 16.254 16.9609L16.754 17.4609C16.8478 17.5547 16.9749 17.6073 17.1075 17.6073C17.2401 17.6073 17.3672 17.5547 17.461 17.4609ZM9.1075 19.6074C9.10876 18.6887 9.41484 17.7964 9.97775 17.0703C10.5407 16.3443 11.3286 15.8255 12.218 15.5954C12.2821 15.5809 12.3427 15.5539 12.3963 15.516C12.45 15.4781 12.4957 15.4299 12.5307 15.3744C12.5658 15.3188 12.5895 15.2568 12.6006 15.1921C12.6118 15.1273 12.61 15.061 12.5955 14.9969C12.581 14.9328 12.554 14.8722 12.5161 14.8186C12.4781 14.7649 12.43 14.7193 12.3744 14.6842C12.3189 14.6492 12.2569 14.6254 12.1922 14.6143C12.1274 14.6032 12.0611 14.6049 11.997 14.6194C10.8825 14.8929 9.89264 15.5338 9.18699 16.4387C8.48134 17.3437 8.10107 18.4599 8.1075 19.6074C8.1075 19.74 8.16018 19.8672 8.25395 19.961C8.34772 20.0547 8.47489 20.1074 8.6075 20.1074C8.74011 20.1074 8.86729 20.0547 8.96106 19.961C9.05482 19.8672 9.1075 19.74 9.1075 19.6074ZM12.3445 13.6074C11.8006 13.6074 11.2689 13.4461 10.8167 13.144C10.3644 12.8418 10.012 12.4123 9.80383 11.9098C9.59569 11.4073 9.54123 10.8544 9.64734 10.3209C9.75345 9.78748 10.0154 9.29747 10.4 8.91288C10.7846 8.52829 11.2746 8.26637 11.808 8.16026C12.3415 8.05415 12.8944 8.10861 13.3969 8.31675C13.8994 8.5249 14.3289 8.87737 14.631 9.32961C14.9332 9.78184 15.0945 10.3135 15.0945 10.8574C15.0937 11.5865 14.8037 12.2855 14.2882 12.8011C13.7726 13.3166 13.0736 13.6066 12.3445 13.6074ZM12.3445 9.10742C11.9984 9.10742 11.66 9.21006 11.3723 9.40235C11.0845 9.59464 10.8602 9.86796 10.7277 10.1877C10.5953 10.5075 10.5606 10.8594 10.6281 11.1988C10.6957 11.5383 10.8623 11.8501 11.1071 12.0949C11.3518 12.3396 11.6636 12.5063 12.0031 12.5738C12.3426 12.6413 12.6944 12.6067 13.0142 12.4742C13.334 12.3418 13.6073 12.1175 13.7996 11.8297C13.9919 11.5419 14.0945 11.2035 14.0945 10.8574C14.0945 10.3933 13.9101 9.94818 13.5819 9.61999C13.2537 9.2918 12.8086 9.10742 12.3445 9.10742Z" fill="#4B5563" />
    </svg>
  );
}

function UserRemoveIcon() {
  return (
    <svg width="29" height="29" viewBox="0 0 29 29" fill="none" aria-hidden="true">
      <rect width="28.2148" height="28.2148" rx="14.1074" fill="#E5F588" />
      <path d="M16.6074 20.1074C16.4748 20.1074 16.3476 20.0547 16.2539 19.961C16.1601 19.8672 16.1074 19.74 16.1074 19.6074C16.1074 18.6792 15.7387 17.7889 15.0823 17.1326C14.4259 16.4762 13.5357 16.1074 12.6074 16.1074C11.6792 16.1074 10.7889 16.4762 10.1325 17.1326C9.47617 17.7889 9.10742 18.6792 9.10742 19.6074C9.10742 19.74 9.05474 19.8672 8.96098 19.961C8.86721 20.0547 8.74003 20.1074 8.60742 20.1074C8.47481 20.1074 8.34764 20.0547 8.25387 19.961C8.1601 19.8672 8.10742 19.74 8.10742 19.6074C8.10742 18.4139 8.58153 17.2694 9.42544 16.4254C10.2694 15.5815 11.4139 15.1074 12.6074 15.1074C13.8009 15.1074 14.9455 15.5815 15.7894 16.4254C16.6333 17.2694 17.1074 18.4139 17.1074 19.6074C17.1074 19.74 17.0547 19.8672 16.961 19.961C16.8672 20.0547 16.74 20.1074 16.6074 20.1074ZM19.6074 14.6074H16.6074C16.4748 14.6074 16.3476 14.5547 16.2539 14.461C16.1601 14.3672 16.1074 14.24 16.1074 14.1074C16.1074 13.9748 16.1601 13.8476 16.2539 13.7539C16.3476 13.6601 16.4748 13.6074 16.6074 13.6074H19.6074C19.74 13.6074 19.8672 13.6601 19.961 13.7539C20.0547 13.8476 20.1074 13.9748 20.1074 14.1074C20.1074 14.24 20.0547 14.3672 19.961 14.461C19.8672 14.5547 19.74 14.6074 19.6074 14.6074ZM12.6074 14.1074C12.0141 14.1074 11.4341 13.9315 10.9407 13.6018C10.4474 13.2722 10.0628 12.8037 9.83578 12.2555C9.60872 11.7073 9.54931 11.1041 9.66507 10.5222C9.78082 9.94021 10.0665 9.40566 10.4861 8.9861C10.9057 8.56655 11.4402 8.28082 12.0222 8.16507C12.6041 8.04931 13.2073 8.10872 13.7555 8.33578C14.3037 8.56285 14.7722 8.94737 15.1018 9.44071C15.4315 9.93406 15.6074 10.5141 15.6074 11.1074C15.6066 11.9028 15.2903 12.6654 14.7279 13.2279C14.1654 13.7903 13.4028 14.1066 12.6074 14.1074V14.1074ZM12.6074 9.10742C12.2119 9.10742 11.8252 9.22472 11.4963 9.44448C11.1674 9.66425 10.911 9.9766 10.7597 10.3421C10.6083 10.7075 10.5687 11.1096 10.6459 11.4976C10.723 11.8856 10.9135 12.2419 11.1932 12.5216C11.4729 12.8013 11.8293 12.9918 12.2172 13.069C12.6052 13.1462 13.0073 13.1066 13.3728 12.9552C13.7382 12.8038 14.0506 12.5475 14.2704 12.2186C14.4901 11.8897 14.6074 11.503 14.6074 11.1074C14.6074 10.577 14.3967 10.0683 14.0216 9.69321C13.6466 9.31814 13.1379 9.10742 12.6074 9.10742Z" fill="#4B5563" />
    </svg>
  );
}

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
                <th scope="col">Actions</th>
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
        <div className={styles.mobileMaterialList}>
          {filteredMaterials.map((material) => {
            const [addedDate, availability] = material.details.split(' · ');

            return (
              <article className={styles.mobileMaterialCard} key={`mobile-${material.id}`}>
                <h3 className={styles.mobileMaterialTitle}>{material.title}</h3>
                <div className={styles.mobileMaterialInfo}>
                  <div className={styles.mobileMaterialInfoRow}>
                    <span>{addedDate}</span>
                    <span>· {availability}</span>
                  </div>
                  <div className={styles.mobileMaterialInfoRow}>
                    <span>{material.uploadedBy}</span>
                    <span>· {material.activity}</span>
                  </div>
                </div>
                <div className={styles.mobileMaterialActions}>
                  {rowActions.map(({ label, Icon }) => (
                    <button
                      key={label}
                      type="button"
                      aria-label={`${label}: ${material.title}`}
                      onClick={() => showUnavailableAction(label, material.title)}
                    >
                      <Icon aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <div className={styles.mobileMaterialBadges}>
                  <span>{material.priority}</span>
                  <span>{material.status}</span>
                </div>
              </article>
            );
          })}
          {filteredMaterials.length === 0 && (
            <p className={styles.mobileEmptyState}>No study materials found.</p>
          )}
        </div>
        <p className={styles.status} role="status" aria-live="polite">{statusMessage}</p>
      </section>
    </div>
  );
}

function StudyMaterial() {
  return (
    <StudentLayout
      title="Study Material"
      subtitle="Academic Year 2025 - 26"
      contentMode="study-material"
    >
      <StudyMaterialContent />
    </StudentLayout>
  );
}

export default StudyMaterial;
