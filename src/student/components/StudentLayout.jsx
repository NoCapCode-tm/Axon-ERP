import React, { createContext, useCallback, useState } from 'react';
import { Bell, Mail, Menu, Settings } from 'lucide-react';
import TeacherMessages from '../../teacher/pages/Messages';
import TeacherNotifications from '../../teacher/pages/Notifications';
import StudentSidebar from './StudentSidebar';
import styles from '../CSS/StudentLayout.module.css';

export const StudentLayoutActionsContext = createContext(null);

const accountActions = [
  { label: 'Messages', icon: Mail },
  { label: 'Notifications', icon: Bell },
  { label: 'Settings', icon: Settings },
];

function StudentLayout({ title, subtitle, headerActions, contentMode, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeAction, setActiveAction] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const isAssignmentsPage = contentMode === 'assignments';
  const isTimetablePage = contentMode === 'timetable';
  const isDashboardPage = contentMode === 'dashboard';
  const isStudyMaterialPage = contentMode === 'study-material';
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openNotifications = useCallback(() => setActiveAction('Notifications'), []);

  return (
    <StudentLayoutActionsContext.Provider value={{ openNotifications }}>
      <div
        className={`${styles.app}${isAssignmentsPage ? ` ${styles.assignmentsApp}` : ''}${isTimetablePage ? ` ${styles.timetableApp}` : ''}${isDashboardPage ? ` ${styles.dashboardApp}` : ''}`}
      >
        <StudentSidebar open={sidebarOpen} onClose={closeSidebar} />
        <div className={styles.workspace}>
          <header className={`${styles.topbar}${headerActions && !activeAction ? ` ${styles.topbarWithActions}` : ''}`}>
            <div className={styles.topbarTitleGroup}>
              <button
                className={styles.topbarMenu}
                type="button"
                aria-label="Open navigation menu"
                aria-controls="student-navigation"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={22} aria-hidden="true" />
              </button>
              <div className={styles.welcome}>
                <h1>{activeAction || title}</h1>
                {!activeAction && subtitle && <p>{subtitle}</p>}
              </div>
            </div>
            <div className={styles.mobileHeaderArtwork}>
              <svg
                className={styles.mobileHeaderSvg}
                width="382"
                height="60"
                viewBox="0 0 382 60"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="0.5" y="0.5" width="381" height="59" fill="white" />
                <rect x="0.5" y="0.5" width="381" height="59" stroke="#F3F4F6" />
                <path d="M34 30H12C11.4477 30 11 30.4477 11 31C11 31.5523 11.4477 32 12 32H34C34.5523 32 35 31.5523 35 31C35 30.4477 34.5523 30 34 30Z" fill="#374957" />
                <path d="M34 23H12C11.4477 23 11 23.4477 11 24C11 24.5523 11.4477 25 12 25H34C34.5523 25 35 24.5523 35 24C35 23.4477 34.5523 23 34 23Z" fill="#374957" />
                <path d="M34 37H12C11.4477 37 11 37.4477 11 38C11 38.5523 11.4477 39 12 39H34C34.5523 39 35 38.5523 35 38C35 37.4477 34.5523 37 34 37Z" fill="#374957" />
                <text x="60" y="28" fill="#111827" fontFamily="Manrope, sans-serif" fontSize="18" fontWeight="700">
                  {activeAction || title}
                </text>
                {!activeAction && subtitle && (
                  <text x="60" y="50" fill="#6B7280" fontFamily="Manrope, sans-serif" fontSize="12" fontWeight="400">
                    {subtitle}
                  </text>
                )}
                <path d="M358 31C358 31.5523 357.552 32 357 32C356.448 32 356 31.5523 356 31C356 30.4477 356.448 30 357 30C357.552 30 358 30.4477 358 31ZM358 24C358 24.5523 357.552 25 357 25C356.448 25 356 24.5523 356 24C356 23.4477 356.448 23 357 23C357.552 23 358 23.4477 358 24ZM358 38C358 38.5523 357.552 39 357 39C356.448 39 356 38.5523 356 38C356 37.4477 356.448 37 357 37C357.552 37 358 37.4477 358 38Z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" stroke="#1E1E1E" />
              </svg>
              <h1 className={styles.screenReaderOnly}>{activeAction || title}</h1>
              {!activeAction && subtitle && <p className={styles.screenReaderOnly}>{subtitle}</p>}
              <button
                className={styles.mobileHeaderMenuButton}
                type="button"
                aria-label="Open navigation menu"
                aria-controls="student-navigation"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
              />
            </div>
            <div className={styles.topbarActions} role="group" aria-label="Student account actions">
              {accountActions.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className={`${styles.topbarIconButton}${activeAction === label ? ` ${styles.topbarIconButtonActive}` : ''}`}
                  type="button"
                  aria-label={label}
                  aria-pressed={activeAction === label}
                  onClick={() => setActiveAction((current) => (current === label ? '' : label))}
                >
                  <Icon size={20} aria-hidden="true" />
                </button>
              ))}
            </div>
            <button
              className={styles.mobileActionsToggle}
              type="button"
              aria-label={accountMenuOpen ? 'Close account actions' : 'Open account actions'}
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((open) => !open)}
            />
            {accountMenuOpen && (
              <div className={styles.mobileActionsMenu} role="menu" aria-label="Student account actions">
                {accountActions.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    className={activeAction === label ? styles.mobileActionsMenuItemActive : undefined}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActiveAction((current) => (current === label ? '' : label));
                      setAccountMenuOpen(false);
                    }}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            )}
            {!activeAction && headerActions && <div className={styles.headerActions}>{headerActions}</div>}
          </header>
          {activeAction === 'Messages' ? (
            <TeacherMessages />
          ) : activeAction === 'Notifications' ? (
            <TeacherNotifications />
          ) : activeAction ? (
            <main className={styles.content} aria-label={`${activeAction} content`}>
              <section className={styles.actionPanel} aria-labelledby="student-action-heading">
                <h2 id="student-action-heading">{activeAction}</h2>
                <p className={styles.emptyState}>Student settings will be available here.</p>
                <button
                  className={styles.backButton}
                  type="button"
                  onClick={() => setActiveAction('')}
                >
                  Back to {title}
                </button>
              </section>
            </main>
          ) : (
            <main
              className={`${styles.content}${contentMode === 'dashboard' ? ` ${styles.dashboardContent}` : ''}${isAssignmentsPage ? ` ${styles.assignmentsContent}` : ''}${isStudyMaterialPage ? ` ${styles.studyMaterialContent}` : ''}`}
              aria-label={`${title} content`}
            >
              {children}
            </main>
          )}
        </div>
      </div>
    </StudentLayoutActionsContext.Provider>
  );
}

export default StudentLayout;
