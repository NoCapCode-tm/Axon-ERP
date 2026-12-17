import React, { createContext, useCallback, useState } from 'react';
import { Bell, Mail, Menu, MoreVertical, Settings } from 'lucide-react';
import TeacherMessages from '../../teacher/pages/Messages';
import TeacherNotifications from '../../teacher/pages/Notifications';
import mobileDashboardHeader from '../assets/mobile-dashboard-header.svg';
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
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openNotifications = useCallback(() => setActiveAction('Notifications'), []);

  return (
    <StudentLayoutActionsContext.Provider value={{ openNotifications }}>
      <div className={styles.app}>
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
                <h1 className={!activeAction && title === 'Dashboard' ? styles.dashboardHeading : undefined}>
                  {activeAction || title}
                </h1>
                {!activeAction && subtitle && <p>{subtitle}</p>}
              </div>
            </div>
            <div className={styles.mobileHeaderArtwork}>
              <img src={mobileDashboardHeader} alt="" aria-hidden="true" />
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
            >
              <MoreVertical size={22} aria-hidden="true" />
            </button>
            {accountMenuOpen && (
              <div className={styles.mobileActionsMenu} role="menu" aria-label="Student account actions">
                {accountActions.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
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
              className={`${styles.content}${contentMode === 'dashboard' ? ` ${styles.dashboardContent}` : ''}`}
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
