import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Paperclip,
  X,
} from 'lucide-react';
import styles from '../CSS/Chat.module.css';

const contacts = Array.from({ length: 14 }, (_, index) => ({
  id: `contact-${index + 1}`,
  name: 'Mrs. Aishwarya',
  role: 'Parent',
  preview: 'I will check and let you know',
  time: 'Now',
  unread: index !== 0,
}));

function ContactAvatar({ name }) {
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <span className={styles.avatar} aria-hidden="true">{initials}</span>
  );
}

const startingMessages = [
  {
    id: 'message-1',
    from: 'them',
    text: 'Kindly you please recheck the assignment works and report as some students did submit late.',
    time: '10:30 AM',
  },
  { id: 'message-2', from: 'me', text: 'Okay', time: '10:30 AM' },
];

function MeetingDialog({ onClose, onSchedule }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const submit = (event) => {
    event.preventDefault();
    onSchedule({ title: title.trim(), date, time });
  };

  return (
    <div
      className={`${styles.dialogBackdrop} ${styles.meetingModalBackdrop}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`${styles.meetingDialog} ${styles.meetingFormDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="meeting-title"
      >
        <div className={styles.dialogHeading}>
          <h2 id="meeting-title">Schedule a meeting</h2>
          <button type="button" aria-label="Close meeting form" onClick={onClose}><X size={19} /></button>
        </div>
        <form onSubmit={submit}>
          <label>
            Meeting title
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <div className={styles.meetingFields}>
            <label>
              Date
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label>
              Time
              <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            </label>
          </div>
          <div className={styles.meetingActions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.limeButton}>Schedule</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function TeacherChat({ initialContacts = contacts }) {
  const [contactsState, setContactsState] = useState([]);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactListView, setContactListView] = useState(() => (
    typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(max-width: 1024px)').matches
  ));
  const [search, setSearch] = useState('');
  const [messages, setMessages] = useState(() =>
    Object.fromEntries(initialContacts.map((contact) => [contact.id, startingMessages]))
  );
  const [messageText, setMessageText] = useState('');
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [meetingStatus, setMeetingStatus] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [clearConfirmScope, setClearConfirmScope] = useState(null);
  const chatMessagesRef = useRef(null);
  const conversationActionsRef = useRef(null);

  const selectedContact = contactsState.find((contact) => contact.id === selectedContactId);
  const chatSelected = Boolean(selectedContact) && !contactListView;
  const visibleContacts = useMemo(() => contactsState.filter((contact) =>
    contact.name.toLowerCase().includes(search.trim().toLowerCase())
  ), [search, contactsState]);
  const selectedMessages = selectedContactId
    ? messages[selectedContactId] ?? startingMessages
    : [];

  useEffect(() => {
    document.body.classList.toggle('teacher-chat-open', chatSelected);
    return () => document.body.classList.remove('teacher-chat-open');
  }, [chatSelected]);

  useEffect(() => {
    const chatMessages = chatMessagesRef.current;
    if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
  }, [chatSelected, selectedContactId, selectedMessages.length]);

  useEffect(() => {
    if (!optionsOpen) return undefined;
    const closeMenu = (event) => {
      if (!conversationActionsRef.current?.contains(event.target)) setOptionsOpen(false);
    };
    document.addEventListener('pointerdown', closeMenu);
    return () => document.removeEventListener('pointerdown', closeMenu);
  }, [optionsOpen]);

  const selectContact = (contact) => {
    setSelectedContactId(contact.id);
    setContactListView(false);
    setSearch('');
    setContactsState((current) => {
      const existingContact = current.find((item) => item.id === contact.id);
      if (!existingContact) return [{ ...contact, unread: false }, ...current];
      return current.map((item) =>
        item.id === contact.id ? { ...item, unread: false } : item
      );
    });
    setActionStatus('');
    setOptionsOpen(false);
  };

  const clearSelectedConversation = () => {
    if (!selectedContact) return;
    setMessages((current) => ({ ...current, [selectedContactId]: [] }));
    setContactsState((current) => current.map((contact) =>
      contact.id === selectedContactId
        ? { ...contact, preview: 'No messages yet', time: 'Now' }
        : contact
    ));
    setActionStatus('Conversation messages cleared.');
    setClearConfirmScope(null);
    setOptionsOpen(false);
  };

  const clearAllConversations = () => {
    setMessages({});
    setContactsState([]);
    setSelectedContactId(null);
    setMessageText('');
    setSearch('');
    setActionStatus('');
    setClearConfirmScope(null);
    setOptionsOpen(false);
  };

  const startNewChat = () => {
    const firstContact = initialContacts[0];
    if (!firstContact) return;

    setContactsState([firstContact]);
    setSelectedContactId(null);
    setContactListView(true);
    setSearch('');
    setActionStatus('');
  };

  const backToConversations = () => {
    setSelectedContactId(null);
    setContactListView(true);
    setMessageText('');
    setActionStatus('');
    setOptionsOpen(false);
  };

  const markAllRead = () => {
    setContactsState((current) => current.map((contact) => ({ ...contact, unread: false })));
  };

  const sendMessage = (event) => {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !selectedContact) return;

    const message = {
      id: `message-${Date.now()}`,
      from: 'me',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((current) => ({
      ...current,
      [selectedContactId]: [...(current[selectedContactId] ?? startingMessages), message],
    }));
    setContactsState((current) => current.map((contact) =>
      contact.id === selectedContactId ? { ...contact, preview: text, time: 'Now' } : contact
    ));
    setMessageText('');
  };

  const scheduleMeeting = ({ title, date, time }) => {
    const readableDate = new Date(`${date}T${time}`).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setMeetingStatus(`${title} scheduled for ${readableDate}.`);
    setMeetingOpen(false);
  };

  const showUnavailableAction = (label) => {
    setActionStatus(`${label} is not available in this preview.`);
    window.setTimeout(() => setActionStatus(''), 2500);
  };

  const renderContact = (contact) => (
    <button
      className={`${styles.contactItem}${selectedContactId === contact.id ? ` ${styles.selectedContact}` : ''}`}
      key={contact.id}
      type="button"
      aria-current={selectedContactId === contact.id ? 'true' : undefined}
      onClick={() => selectContact(contact)}
    >
      <ContactAvatar name={contact.name} />
      <span className={styles.contactCopy}>
        <span className={styles.contactName}>{contact.name}</span>
        <span className={styles.contactPreview}>{contact.preview}</span>
      </span>
      <span className={styles.contactTime}>{contact.time}</span>
      {contact.unread && <span className={styles.unreadDot} aria-label="Unread" />}
    </button>
  );

  return (
    <section className={styles.chatPage} aria-label="SETU messaging">
      <div className={styles.chatToolbar}>
        <button type="button" className={styles.limeButton} onClick={markAllRead}>
          Mark all as read
        </button>
        <button type="button" className={styles.limeButton} onClick={() => setMeetingOpen(true)}>
          Schedule a meeting
        </button>
      </div>

      {meetingStatus && <p className={styles.statusMessage} role="status">{meetingStatus}</p>}

      <div className={`${styles.chatWorkspace}${chatSelected ? ` ${styles.chatSelected}` : ''}`}>
        <aside className={styles.contactPanel} aria-label="Conversations">
          <label className={styles.contactSearch}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
              <g transform="translate(-28 -16)">
                <path d="M47.6 37L41.3 30.7C40.8 31.1 40.225 31.4167 39.575 31.65C38.925 31.8833 38.2333 32 37.5 32C35.6833 32 34.1458 31.3708 32.8875 30.1125C31.6292 28.8542 31 27.3167 31 25.5C31 23.6833 31.6292 22.1458 32.8875 20.8875C34.1458 19.6292 35.6833 19 37.5 19C39.3167 19 40.8542 19.6292 42.1125 20.8875C43.3708 22.1458 44 23.6833 44 25.5C44 26.2333 43.8833 26.925 43.65 27.575C43.4167 28.225 43.1 28.8 42.7 29.3L49 35.6L47.6 37ZM37.5 30C38.75 30 39.8125 29.5625 40.6875 28.6875C41.5625 27.8125 42 26.75 42 25.5C42 24.25 41.5625 23.1875 40.6875 22.3125C39.8125 21.4375 38.75 21 37.5 21C36.25 21 35.1875 21.4375 34.3125 22.3125C33.4375 23.1875 33 24.25 33 25.5C33 26.75 33.4375 27.8125 34.3125 28.6875C35.1875 29.5625 36.25 30 37.5 30Z" fill="#3C3C43" fillOpacity="0.3" />
              </g>
            </svg>
            <span className={styles.visuallyHidden}>Search conversations</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search......."
            />
            <button
              type="button"
              aria-label="Voice search is unavailable"
              title="Voice search is unavailable"
              onClick={() => setActionStatus('Voice search is not available in this preview.')}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                <g transform="translate(-360 -16)">
                  <path d="M372 30C371.167 30 370.458 29.7083 369.875 29.125C369.292 28.5417 369 27.8333 369 27V21C369 20.1667 369.292 19.4583 369.875 18.875C370.458 18.2917 371.167 18 372 18C372.833 18 373.542 18.2917 374.125 18.875C374.708 19.4583 375 20.1667 375 21V27C375 27.8333 374.708 28.5417 374.125 29.125C373.542 29.7083 372.833 30 372 30ZM371 37V33.925C369.267 33.6917 367.833 32.9167 366.7 31.6C365.567 30.2833 365 28.75 365 27H367C367 28.3833 367.488 29.5625 368.463 30.5375C369.438 31.5125 370.617 32 372 32C373.383 32 374.562 31.5125 375.538 30.5375C376.513 29.5625 377 28.3833 377 27H379C379 28.75 378.433 30.2833 377.3 31.6C376.167 32.9167 374.733 33.6917 373 33.925V37H371Z" fill="black" />
                </g>
              </svg>
            </button>
          </label>
          <div className={styles.contactList}>
            {visibleContacts.length ? (
              <>
                <div className={styles.contactListPrimary}>
                  {visibleContacts.map(renderContact)}
                </div>
              </>
            ) : (
              <div className={styles.noChats}>
                <h2>No Chats</h2>
                <button type="button" className={styles.limeButton} onClick={startNewChat}>
                  Start a new chat
                </button>
              </div>
            )}
          </div>
        </aside>

        <section className={styles.conversationPanel} aria-label="Conversation">
          {selectedContact ? (
            <>
              <header className={styles.conversationHeader}>
                <button
                  className={styles.backButton}
                  type="button"
                  aria-label="Back to conversations"
                  onClick={backToConversations}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <ContactAvatar name={selectedContact.name} />
                <span className={styles.conversationPerson}>
                  <strong>{selectedContact.name}</strong>
                  <small>{selectedContact.role}</small>
                </span>
                <div className={styles.conversationActions} ref={conversationActionsRef}>
                  <button type="button" aria-label="Start voice call" onClick={() => showUnavailableAction('Voice calling')}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                      <path d="M19.95 21C17.8667 21 15.8083 20.546 13.775 19.638C11.7417 18.73 9.89167 17.4423 8.225 15.775C6.55833 14.1077 5.271 12.2577 4.363 10.225C3.455 8.19233 3.00067 6.134 3 4.05C3 3.75 3.1 3.5 3.3 3.3C3.5 3.1 3.75 3 4.05 3H8.1C8.33333 3 8.54167 3.07933 8.725 3.238C8.90833 3.39667 9.01667 3.584 9.05 3.8L9.7 7.3C9.73333 7.56667 9.725 7.79167 9.675 7.975C9.625 8.15833 9.53333 8.31667 9.4 8.45L6.975 10.9C7.30833 11.5167 7.704 12.1123 8.162 12.687C8.62 13.2617 9.12433 13.816 9.675 14.35C10.1917 14.8667 10.7333 15.346 11.3 15.788C11.8667 16.23 12.4667 16.634 13.1 17L15.45 14.65C15.6 14.5 15.796 14.3877 16.038 14.313C16.28 14.2383 16.5173 14.2173 16.75 14.25L20.2 14.95C20.4333 15.0167 20.625 15.1377 20.775 15.313C20.925 15.4883 21 15.684 21 15.9V19.95C21 20.25 20.9 20.5 20.7 20.7C20.5 20.9 20.25 21 19.95 21Z" fill="#111827" />
                    </svg>
                  </button>
                  <button type="button" aria-label="Start video call" onClick={() => showUnavailableAction('Video calling')}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                      <path d="M9 16H11V13H14V11H11V8H9V11H6V13H9V16ZM4 20C3.45 20 2.97933 19.8043 2.588 19.413C2.19667 19.0217 2.00067 18.5507 2 18V6C2 5.45 2.196 4.97933 2.588 4.588C2.98 4.19667 3.45067 4.00067 4 4H16C16.55 4 17.021 4.196 17.413 4.588C17.805 4.98 18.0007 5.45067 18 6V10.5L22 6.5V17.5L18 13.5V18C18 18.55 17.8043 19.021 17.413 19.413C17.0217 19.805 16.5507 20.0007 16 20H4Z" fill="#111827" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="More conversation options"
                    aria-expanded={optionsOpen}
                    onClick={() => setOptionsOpen((current) => !current)}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                      <path d="M14 18C14 18.5304 13.7893 19.0391 13.4142 19.4142C13.0391 19.7893 12.5304 20 12 20C11.4696 20 10.9609 19.7893 10.5858 19.4142C10.2107 19.0391 10 18.5304 10 18C10 17.4696 10.2107 16.9609 10.5858 16.5858C10.9609 16.2107 11.4696 16 12 16C12.5304 16 13.0391 16.2107 13.4142 16.5858C13.7893 16.9609 14 17.4696 14 18ZM14 12C14 12.5304 13.7893 13.0391 13.4142 13.4142C13.0391 13.7893 12.5304 14 12 14C11.4696 14 10.9609 13.7893 10.5858 13.4142C10.2107 13.0391 10 12.5304 10 12C10 11.4696 10.2107 10.9609 10.5858 10.5858C10.9609 10.2107 11.4696 10 12 10C12.5304 10 13.0391 10.2107 13.4142 10.5858C13.7893 10.9609 14 11.4696 14 12ZM12 8C12.5304 8 13.0391 7.78929 13.4142 7.41421C13.7893 7.03914 14 6.53043 14 6C14 5.46957 13.7893 4.96086 13.4142 4.58579C13.0391 4.21071 12.5304 4 12 4C11.4696 4 10.9609 4.21071 10.5858 4.58579C10.2107 4.96086 10 5.46957 10 6C10 6.53043 10.2107 7.03914 10.5858 7.41421C10.9609 7.78929 11.4696 8 12 8Z" fill="#111827" />
                    </svg>
                  </button>
                  {optionsOpen && (
                    <div className={styles.conversationMenu} role="menu">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOptionsOpen(false);
                          setClearConfirmScope('selected');
                        }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOptionsOpen(false);
                          setClearConfirmScope('all');
                        }}
                      >
                        Clear all
                      </button>
                    </div>
                  )}
                </div>
              </header>

              <div className={styles.chatMessages} aria-live="polite" ref={chatMessagesRef}>
                {selectedMessages.length === 0 ? (
                  <div className={styles.noMessages}>
                    <h2>No Messages Yet</h2>
                    <p>Start a conversation with a teacher, parent, or administrator to collaborate and stay connected.</p>
                  </div>
                ) : (
                  <>
                    <p className={styles.dayDivider}>Today</p>
                    {selectedMessages.map((message) => (
                      <article
                        className={`${styles.chatBubble}${message.from === 'me' ? ` ${styles.ownMessage}` : ''}`}
                        key={message.id}
                      >
                        <p>{message.text}</p>
                        <time>{message.time}</time>
                      </article>
                    ))}
                  </>
                )}
              </div>

              {actionStatus && <p className={styles.statusMessage} role="status">{actionStatus}</p>}

              <form className={styles.composer} onSubmit={sendMessage}>
                <label className={styles.visuallyHidden} htmlFor="chat-message">Type your message</label>
                <label className={styles.attachButton} title="Attach a file">
                  <Paperclip size={17} aria-hidden="true" />
                  <input type="file" onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setMessageText((current) => `${current}${current ? ' ' : ''}[${file.name}]`);
                  }} />
                </label>
                <input
                  id="chat-message"
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  placeholder="Type your message..."
                />
                <button
                  className={styles.emojiButton}
                  type="button"
                  aria-label="Add smile emoji"
                  onClick={() => setMessageText((current) => `${current}🙂`)}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                    <path d="M8.00065 1.3335C11.6827 1.3335 14.6673 4.31816 14.6673 8.00016C14.6673 11.6822 11.6827 14.6668 8.00065 14.6668C4.31865 14.6668 1.33398 11.6822 1.33398 8.00016C1.33398 4.31816 4.31865 1.3335 8.00065 1.3335ZM8.00065 2.66683C6.58616 2.66683 5.22961 3.22873 4.22941 4.22893C3.22922 5.22912 2.66732 6.58567 2.66732 8.00016C2.66732 9.41465 3.22922 10.7712 4.22941 11.7714C5.22961 12.7716 6.58616 13.3335 8.00065 13.3335C9.41514 13.3335 10.7717 12.7716 11.7719 11.7714C12.7721 10.7712 13.334 9.41465 13.334 8.00016C13.334 6.58567 12.7721 5.22912 11.7719 4.22893C10.7717 3.22873 9.41514 2.66683 8.00065 2.66683ZM9.86732 9.23816C9.92952 9.17542 10.0036 9.12566 10.0852 9.09178C10.1668 9.05791 10.2543 9.04059 10.3426 9.04083C10.431 9.04108 10.5184 9.05888 10.5998 9.0932C10.6812 9.12753 10.755 9.17769 10.8168 9.24078C10.8787 9.30387 10.9274 9.37862 10.9601 9.4607C10.9928 9.54277 11.0089 9.63052 11.0074 9.71886C11.0058 9.80719 10.9868 9.89435 10.9513 9.97526C10.9158 10.0562 10.8646 10.1292 10.8007 10.1902C10.0537 10.9243 9.04793 11.335 8.00065 11.3335C6.95337 11.335 5.94758 10.9243 5.20065 10.1902C5.07734 10.0658 5.00794 9.89783 5.00745 9.72267C5.00697 9.54751 5.07544 9.37919 5.19807 9.25412C5.32069 9.12904 5.48762 9.05724 5.66276 9.05426C5.83789 9.05127 6.00717 9.11734 6.13398 9.23816C6.6317 9.72788 7.3024 10.0017 8.00065 10.0002C8.72732 10.0002 9.38532 9.71016 9.86732 9.23816ZM5.66732 5.3335C5.93253 5.3335 6.18689 5.43885 6.37442 5.62639C6.56196 5.81393 6.66732 6.06828 6.66732 6.3335C6.66732 6.59871 6.56196 6.85307 6.37442 7.0406C6.18689 7.22814 5.93253 7.3335 5.66732 7.3335C5.4021 7.3335 5.14775 7.22814 4.96021 7.0406C4.77267 6.85307 4.66732 6.59871 4.66732 6.3335C4.66732 6.06828 4.77267 5.81393 4.96021 5.62639C5.14775 5.43885 5.4021 5.3335 5.66732 5.3335ZM10.334 5.3335C10.5992 5.3335 10.8536 5.43885 11.0411 5.62639C11.2286 5.81393 11.334 6.06828 11.334 6.3335C11.334 6.59871 11.2286 6.85307 11.0411 7.0406C10.8536 7.22814 10.5992 7.3335 10.334 7.3335C10.0688 7.3335 9.81441 7.22814 9.62688 7.0406C9.43934 6.85307 9.33398 6.59871 9.33398 6.3335C9.33398 6.06828 9.43934 5.81393 9.62688 5.62639C9.81441 5.43885 10.0688 5.3335 10.334 5.3335Z" fill="#6B7280"/>
                  </svg>
                </button>
                <button className={styles.sendButton} type="submit" aria-label="Send message" disabled={!messageText.trim()}>
                  <svg width="18" height="21" viewBox="0 0 18 21" fill="none" aria-hidden="true" focusable="false">
                    <path d="M17.5158 2.01275C17.9478 0.81775 16.7898 -0.34025 15.5948 0.0927503L0.989804 5.37475C-0.209196 5.80875 -0.354196 7.44475 0.748804 8.08375L5.4108 10.7828L9.5738 6.61975C9.76241 6.43759 10.015 6.3368 10.2772 6.33908C10.5394 6.34135 10.7902 6.44652 10.9756 6.63193C11.161 6.81734 11.2662 7.06815 11.2685 7.33035C11.2708 7.59255 11.17 7.84515 10.9878 8.03375L6.8248 12.1968L9.5248 16.8587C10.1628 17.9618 11.7988 17.8158 12.2328 16.6178L17.5158 2.01275Z" fill="#111827" />
                  </svg>
                </button>
              </form>
            </>
          ) : (
            <div className={styles.noMessages}>
              <h2>No Messages Yet</h2>
              <p>Start a conversation with a teacher, parent, or administrator to collaborate and stay connected.</p>
            </div>
          )}
        </section>
      </div>

      {meetingOpen && (
        <MeetingDialog onClose={() => setMeetingOpen(false)} onSchedule={scheduleMeeting} />
      )}
      {clearConfirmScope && (
        <div
          className={styles.dialogBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setClearConfirmScope(null);
          }}
        >
          <section className={styles.meetingDialog} role="alertdialog" aria-modal="true" aria-labelledby="clear-chat-title">
            <div className={styles.dialogHeading}>
              <h2 id="clear-chat-title">
                {clearConfirmScope === 'all' ? 'Clear all conversations?' : 'Clear conversation?'}
              </h2>
              <button type="button" aria-label="Close confirmation" onClick={() => setClearConfirmScope(null)}>
                <X size={19} />
              </button>
            </div>
            <p className={styles.confirmText}>
              {clearConfirmScope === 'all'
                ? 'This clears all conversations and returns to the empty chats screen.'
                : 'This clears the messages in this conversation from the current view. The contact will stay in your list.'}
            </p>
            <div className={styles.meetingActions}>
              <button type="button" className={styles.secondaryButton} onClick={() => setClearConfirmScope(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.dangerButton}
                onClick={clearConfirmScope === 'all' ? clearAllConversations : clearSelectedConversation}
              >
                {clearConfirmScope === 'all' ? 'Clear all messages' : 'Clear messages'}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default TeacherChat;
