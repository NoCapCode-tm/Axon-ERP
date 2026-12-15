import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../../App';
import TeacherAttendance from '../pages/Attendance';
import Messages from '../pages/Messages';
import Notifications from '../pages/Notifications';
import TeacherChat from './TeacherChat';

jest.mock('react-router', () => {
  const { TextDecoder, TextEncoder } = require('util');
  global.TextDecoder = TextDecoder;
  global.TextEncoder = TextEncoder;
  return jest.requireActual('react-router');
});
jest.mock('react-router-dom', () => {
  const { TextDecoder, TextEncoder } = require('util');
  global.TextDecoder = TextDecoder;
  global.TextEncoder = TextEncoder;
  return jest.requireActual('react-router');
});

beforeEach(() => {
  window.history.replaceState({}, '', '/teacher/dashboard');
});

test('renders the Teacher navigation icons and opens the sidebar from the menu', () => {
  render(<App />);

  const navigation = screen.getByRole('navigation', { name: 'Teacher navigation' });
  expect(navigation.querySelectorAll('svg')).toHaveLength(9);

  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' });
  fireEvent.click(menuButton);
  expect(menuButton).toHaveAttribute('aria-expanded', 'true');
});

test('closes the sidebar from the backdrop, Escape, and a selected navigation link', () => {
  render(<App />);
  const menuButton = screen.getByRole('button', { name: 'Open navigation menu' });

  fireEvent.click(menuButton);
  fireEvent.click(screen.getByRole('button', { name: 'Close navigation menu' }));
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');

  fireEvent.click(menuButton);
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');

  fireEvent.click(menuButton);
  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
  expect(menuButton).toHaveAttribute('aria-expanded', 'false');
});

test('Teacher notifications and settings actions navigate to their pages', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
  expect(window.location.pathname).toBe('/teacher/notifications');
  expect(screen.getByRole('heading', { name: 'Notification' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
  expect(window.location.pathname).toBe('/teacher/settings');
  expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
});

test('Dashboard actions navigate to existing Teacher pages', () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('button', { name: 'Mark Attendance' })[0]);
  expect(window.location.pathname).toBe('/teacher/attendance');

  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'View All' })[1]);
  expect(window.location.pathname).toBe('/teacher/lms');

  fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
  fireEvent.click(screen.getByRole('button', { name: 'Evaluate Pending Assignment' }));
  expect(window.location.pathname).toBe('/teacher/lms');
});

test('Attendance period menu opens and updates the selected period', () => {
  render(<TeacherAttendance />);

  fireEvent.click(screen.getByRole('button', { name: 'Attendance period' }));
  const options = screen.getAllByRole('option');
  expect(options).toHaveLength(4);
  expect(screen.getByRole('option', { name: 'This Week' })).toHaveAttribute('aria-selected', 'true');

  fireEvent.click(screen.getByRole('option', { name: 'This Month' }));
  expect(screen.getByRole('button', { name: 'Attendance period' })).toHaveTextContent('This Month');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('LMS dashboard opens the Create Assignment form and returns to LMS', async () => {
  window.history.replaceState({}, '', '/teacher/lms');
  render(<App />);

  const lmsHeading = await screen.findByRole('heading', { name: 'LMS' }, { timeout: 10000 });
  expect(lmsHeading).toBeInTheDocument();
  expect(screen.getAllByRole('banner')[0].className).toContain('topbarWithoutSubtitleOnMobile');
  expect(screen.getByRole('heading', { name: 'Pending Attendance' })).toBeInTheDocument();
  expect(screen.getByText('Average Attendance')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Create Assignment' })).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Evaluated' })).not.toBeInTheDocument();
  expect(screen.getAllByText('Open')).toHaveLength(6);

  fireEvent.click(screen.getByRole('button', { name: 'Create Assignment' }));
  expect(screen.getByRole('heading', { name: 'Assignment Details' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to LMS' }));
  expect(screen.getByRole('heading', { name: 'LMS' })).toBeInTheDocument();
});

test('evaluating an LMS assignment marks it Evaluated when returning from the workspace', async () => {
  window.history.replaceState({}, '', '/teacher/lms');
  render(<App />);

  const evaluateButton = await screen.findAllByRole('button', { name: 'Evaluate Now' }, { timeout: 10000 });
  fireEvent.click(evaluateButton[0]);
  expect(screen.getByRole('heading', { name: 'Evaluation Workspace' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to schedule' }));
  const evaluatedButtons = await screen.findAllByRole('button', { name: 'Evaluated' });
  expect(evaluatedButtons).toHaveLength(2);
  evaluatedButtons.forEach((button) => expect(button).toBeDisabled());
  expect(screen.getAllByRole('button', { name: 'Evaluate Now' })).toHaveLength(10);
});

test('Upcoming Exams View All navigates to the requested exams path', () => {
  render(<App />);

  fireEvent.click(screen.getAllByRole('button', { name: 'View All' })[0]);
  expect(window.location.pathname).toBe('/teacher/exams');
});

test('Messages opens the Teacher communication screen and its tabs', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Messages' }));
  expect(screen.getByRole('heading', { name: 'Message' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Announcement' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('heading', { name: 'No Announcements Created Yet' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'Circular' }));
  expect(screen.getByRole('heading', { name: 'School Admin/ Communication/ Circular' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', { name: 'SETU' }));
  expect(screen.getByRole('region', { name: 'SETU messaging' })).toBeInTheDocument();
});

test('Circular initially shows the empty state and opens its create form', () => {
  render(<Messages />);
  fireEvent.click(screen.getByRole('tab', { name: 'Circular' }));

  expect(screen.getByRole('heading', { name: 'School Admin/ Communication/ Circular' })).toBeInTheDocument();
  expect(screen.getByText(/creating your first circular\. Share updates, notices/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Create Circular' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Circular messages' })).not.toBeInTheDocument();
});

test('Announcements initially show an empty state and a create action', () => {
  render(<Messages />);

  expect(screen.getByRole('heading', { name: 'No Announcements Created Yet' })).toBeInTheDocument();
  expect(screen.getByText(/creating your first announcement\. Share updates, events, notices/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Create Announcement' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Announcement messages' })).not.toBeInTheDocument();
});

test('Create Circular opens the circular-specific form', () => {
  render(<Messages />);
  fireEvent.click(screen.getByRole('tab', { name: 'Circular' }));
  fireEvent.click(screen.getByRole('button', { name: 'Create Circular' }));

  const form = screen.getByRole('dialog', { name: 'Create Circular' });
  expect(within(form).getByLabelText('Title*')).toBeRequired();
  expect(within(form).getByLabelText('Date*')).toBeRequired();
  expect(within(form).getByLabelText('Audience*')).toBeRequired();
});

test('created circulars appear after the empty state', () => {
  render(<Messages />);
  fireEvent.click(screen.getByRole('tab', { name: 'Circular' }));
  fireEvent.click(screen.getByRole('button', { name: 'Create Circular' }));

  const form = screen.getByRole('dialog', { name: 'Create Circular' });
  fireEvent.change(within(form).getByLabelText('Title*'), { target: { value: 'Winter Break' } });
  fireEvent.change(within(form).getByLabelText('Date*'), { target: { value: '2026-12-24' } });
  fireEvent.change(within(form).getByLabelText('Audience*'), { target: { value: 'Parents' } });
  fireEvent.click(within(form).getByRole('button', { name: 'Create', exact: true }));

  expect(screen.getByRole('heading', { name: 'Winter Break' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Circular messages' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'School Admin/ Communication/ Circular' })).not.toBeInTheDocument();
});

test('Create Announcement uses the mobile message form layout', () => {
  render(<Messages />);
  fireEvent.click(screen.getByRole('button', { name: 'Create Announcement' }));

  const form = screen.getByRole('dialog', { name: 'Create Announcement' });
  expect(within(form).getByLabelText('Title*')).toBeRequired();
  expect(within(form).getByLabelText('Sent by*')).toBeRequired();
  expect(within(form).getByLabelText('Audience*')).toBeRequired();
  expect(within(form).getByLabelText('Date*')).toBeRequired();
  expect(within(form).getByLabelText('Channel*')).toBeRequired();
});

test('SETU initially shows No Chats and starts a new chat from the existing conversations', () => {
  render(<TeacherChat />);
  expect(screen.getByRole('complementary', { name: 'Conversations' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'No Chats' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Start a new chat' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  expect(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })).toHaveLength(1);
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
  expect(screen.getByRole('button', { name: 'Mark all as read' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Schedule a meeting' })).toBeInTheDocument();
  const conversation = screen.getByLabelText('Conversation');
  expect(within(conversation).getByText('Mrs. Aishwarya')).toBeInTheDocument();
  expect(conversation.querySelector('header img')).toBeNull();
  expect(within(conversation).getByText(
    'Kindly you please recheck the assignment works and report as some students did submit late.'
  )).toBeInTheDocument();
  expect(within(conversation).getByText('Okay')).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Type your message' })).toBeInTheDocument();
});

test('Schedule a meeting opens a functional meeting form', () => {
  render(<TeacherChat />);
  fireEvent.click(screen.getByRole('button', { name: 'Schedule a meeting' }));

  const form = screen.getByRole('dialog', { name: 'Schedule a meeting' });
  fireEvent.change(within(form).getByLabelText('Meeting title'), {
    target: { value: 'Parent conference' },
  });
  fireEvent.change(within(form).getByLabelText('Date'), {
    target: { value: '2026-12-10' },
  });
  fireEvent.change(within(form).getByLabelText('Time'), {
    target: { value: '10:30' },
  });
  fireEvent.click(within(form).getByRole('button', { name: 'Schedule' }));

  expect(screen.getByRole('status')).toHaveTextContent('Parent conference scheduled for');
  expect(screen.queryByRole('dialog', { name: 'Schedule a meeting' })).not.toBeInTheDocument();
});

test('mobile SETU starts with one new Mrs. Aishwarya conversation', () => {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });

  try {
    render(<TeacherChat />);
    fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
    const contactButtons = screen.getAllByRole('button', { name: /Mrs. Aishwarya/ });

    expect(contactButtons).toHaveLength(1);

    fireEvent.click(contactButtons[0]);
    expect(screen.getByRole('button', { name: 'Back to conversations' })).toBeInTheDocument();
  } finally {
    if (originalMatchMedia) {
      window.matchMedia = originalMatchMedia;
    } else {
      delete window.matchMedia;
    }
  }
});

test('tablet SETU opens the one newly created conversation', () => {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });

  try {
    render(<TeacherChat />);
    fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
    const firstContact = screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0];

    expect(document.body).not.toHaveClass('teacher-chat-open');
    fireEvent.click(firstContact);

    expect(document.body).toHaveClass('teacher-chat-open');
    expect(screen.getByRole('button', { name: 'Back to conversations' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Type your message' })).toBeInTheDocument();
    expect(screen.getByText(
      'Kindly you please recheck the assignment works and report as some students did submit late.'
    )).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Back to conversations' }));
    expect(document.body).not.toHaveClass('teacher-chat-open');
    expect(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })).toHaveLength(1);
  } finally {
    if (originalMatchMedia) {
      window.matchMedia = originalMatchMedia;
    } else {
      delete window.matchMedia;
    }
  }
});

test('Mrs. Aishwarya conversation shows the sample message exchange', () => {
  render(<TeacherChat />);
  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);

  const conversation = screen.getByLabelText('Conversation');
  expect(within(conversation).getByText('Mrs. Aishwarya')).toBeInTheDocument();
  expect(within(conversation).getByText(
    'Kindly you please recheck the assignment works and report as some students did submit late.'
  )).toBeInTheDocument();
  expect(within(conversation).getByText('Okay')).toBeInTheDocument();
  expect(conversation.querySelector('header img')).toBeNull();
});

test('desktop SETU opens with the latest messages and composer visible', () => {
  const originalMatchMedia = window.matchMedia;
  const scrollHeightDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get: () => 400,
  });

  try {
    render(<TeacherChat />);
    fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
    fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
    const messageList = screen.getByLabelText('Conversation').querySelector('[aria-live="polite"]');
    expect(messageList.scrollTop).toBe(400);
    expect(screen.getByText(
      'Kindly you please recheck the assignment works and report as some students did submit late.'
    )).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Type your message' })).toBeInTheDocument();
  } finally {
    if (originalMatchMedia) {
      window.matchMedia = originalMatchMedia;
    } else {
      delete window.matchMedia;
    }

    if (scrollHeightDescriptor) {
      Object.defineProperty(HTMLElement.prototype, 'scrollHeight', scrollHeightDescriptor);
    } else {
      delete HTMLElement.prototype.scrollHeight;
    }
  }
});

test('mobile SETU scrolls the already-selected chat into view when opened', () => {
  const originalMatchMedia = window.matchMedia;
  const scrollHeightDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
  let scrollHeightReads = 0;
  window.matchMedia = jest.fn().mockReturnValue({ matches: true });
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get: () => {
      scrollHeightReads += 1;
      return 400;
    },
  });

  try {
    render(<TeacherChat />);
    fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
    const firstContact = screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0];
    expect(scrollHeightReads).toBe(0);

    fireEvent.click(firstContact);

    expect(scrollHeightReads).toBe(1);
    expect(screen.getByRole('button', { name: 'Back to conversations' })).toBeInTheDocument();
  } finally {
    if (originalMatchMedia) {
      window.matchMedia = originalMatchMedia;
    } else {
      delete window.matchMedia;
    }

    if (scrollHeightDescriptor) {
      Object.defineProperty(HTMLElement.prototype, 'scrollHeight', scrollHeightDescriptor);
    } else {
      delete HTMLElement.prototype.scrollHeight;
    }
  }
});

test('SETU shows the empty chat-list state and keeps the start-chat button without an overlay', () => {
  render(<TeacherChat initialContacts={[]} />);

  expect(screen.getByRole('heading', { name: 'No Chats' })).toBeInTheDocument();
  expect(screen.getByText('No Messages Yet')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  expect(screen.getByRole('button', { name: 'Start a new chat' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('creates an announcement from the Teacher Messages form', () => {
  render(<Messages />);
  fireEvent.click(screen.getByRole('button', { name: 'Create Announcement' }));

  fireEvent.change(screen.getByLabelText('Title*'), { target: { value: 'Parent meeting' } });
  fireEvent.change(screen.getByLabelText('Sent by*'), { target: { value: 'Teacher' } });
  fireEvent.change(screen.getByLabelText('Audience*'), { target: { value: 'Parents' } });
  fireEvent.change(screen.getByLabelText('Date*'), { target: { value: '2026-11-10' } });
  fireEvent.change(screen.getByLabelText('Channel*'), { target: { value: 'Email' } });
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Parent meeting at 3 PM.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create', exact: true }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Parent meeting' })).toBeInTheDocument();
  expect(screen.getByText('Parent meeting at 3 PM.')).toBeInTheDocument();
});

test('message reaction actions like, add comments, and share the message', async () => {
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: undefined,
  });

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Messages' }));

  const post = screen.getAllByRole('article').find((article) =>
    within(article).queryByText('Posted')
  );
  expect(post).toBeDefined();
  const postActions = within(post);

  const likeButton = postActions.getByRole('button', { name: 'Like Annual Sports Day' });
  fireEvent.click(likeButton);
  expect(postActions.getByRole('button', { name: 'Unlike Annual Sports Day' })).toHaveAttribute('aria-pressed', 'true');

  fireEvent.click(postActions.getByRole('button', { name: 'Comment on Annual Sports Day' }));
  fireEvent.change(postActions.getByRole('textbox', { name: 'Write a comment' }), {
    target: { value: 'Thanks for sharing!' },
  });
  fireEvent.click(postActions.getByRole('button', { name: 'Comment', exact: true }));
  expect(postActions.getByText('Thanks for sharing!')).toBeInTheDocument();

  fireEvent.click(postActions.getByRole('button', { name: 'Share Annual Sports Day' }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining('Annual Sports Day')
  ));
  await waitFor(() => expect(postActions.getByRole('status')).toHaveTextContent('Message copied to clipboard.'));
});

test('notifications can be filtered, expanded, and marked as read', () => {
  render(<Notifications />);
  const filterButton = screen.getByRole('button', { name: 'Filter notifications' });
  fireEvent.click(filterButton);
  expect(screen.getAllByRole('option')).toHaveLength(2);
  expect(screen.getByRole('option', { name: 'Unread' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Read' })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'All' })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('option', { name: 'Read' }));
  fireEvent.click(filterButton);
  fireEvent.click(screen.getByRole('option', { name: 'Read' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Unread notification:/ })[0]);
  expect(screen.getByText(/Ananya Singh sent you a message/)).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /Unread notification:/ })).toHaveLength(2);

  fireEvent.click(filterButton);
  fireEvent.click(screen.getByRole('option', { name: 'Unread' }));
  fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }));
  expect(screen.getByText('No unread notifications.')).toBeInTheDocument();
});

test('SETU chat lets the teacher select a conversation and send a message', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Messages' }));
  fireEvent.click(screen.getByRole('tab', { name: 'SETU' }));

  expect(screen.getByRole('region', { name: 'SETU messaging' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
  fireEvent.change(screen.getByRole('textbox', { name: 'Type your message' }), {
    target: { value: 'I will review it today.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
  expect(within(screen.getByLabelText('Conversation')).getByText('I will review it today.')).toBeInTheDocument();
});

test('chat back control returns to the conversation list', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Messages' }));
  fireEvent.click(screen.getByRole('tab', { name: 'SETU' }));
  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
  expect(screen.getByText(/Kindly you please recheck the assignment/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to conversations' }));
  expect(screen.getByRole('button', { name: /Mrs. Aishwarya/ })).toBeInTheDocument();
  expect(screen.queryByText(/Kindly you please recheck the assignment/)).not.toBeInTheDocument();
});

test('clears only the selected chat after confirmation and keeps its contact', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Messages' }));
  fireEvent.click(screen.getByRole('tab', { name: 'SETU' }));
  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
  fireEvent.click(screen.getByRole('button', { name: 'More conversation options' }));
  const clearAction = screen.getByRole('menuitem', { name: 'Clear' });
  expect(clearAction.querySelector('svg')).toBeNull();
  fireEvent.click(clearAction);

  const confirmation = screen.getByRole('alertdialog', { name: 'Clear conversation?' });
  fireEvent.click(within(confirmation).getByRole('button', { name: 'Cancel' }));
  expect(screen.getByText(/Kindly you please recheck the assignment/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'More conversation options' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Clear' }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear messages' }));

  expect(screen.getByText('No Messages Yet')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Mrs. Aishwarya/ })).toBeInTheDocument();
  expect(screen.getByText('Conversation messages cleared.')).toBeInTheDocument();
});

test('clear all returns SETU to the empty chats state', () => {
  render(<TeacherChat />);
  fireEvent.click(screen.getByRole('button', { name: 'Start a new chat' }));
  fireEvent.click(screen.getAllByRole('button', { name: /Mrs. Aishwarya/ })[0]);
  fireEvent.click(screen.getByRole('button', { name: 'More conversation options' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Clear all' }));

  const confirmation = screen.getByRole('alertdialog', { name: 'Clear all conversations?' });
  fireEvent.click(within(confirmation).getByRole('button', { name: 'Clear all messages' }));
  expect(screen.getByRole('heading', { name: 'No Chats' })).toBeInTheDocument();
  expect(screen.getByText('No Messages Yet')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Start a new chat' })).toBeInTheDocument();
  expect(screen.queryAllByRole('button', { name: /Mrs. Aishwarya/ })).toHaveLength(0);
});

test('Schedule sidebar entry opens the Teacher schedule view', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Schedule' }, { timeout: 10000 }));
  expect(screen.getByRole('heading', { name: 'Schedule' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Class Details' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Schedule' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'false');
  fireEvent.click(screen.getAllByRole('button', { name: 'Mark Attendance' })[0]);
  expect(screen.getAllByRole('heading', { name: 'Attendance Entry' })).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});

test('Upload Marks opens Marks Entry and returns to the schedule', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Schedule' }));
  fireEvent.click(screen.getByRole('button', { name: 'Upload Marks' }));

  expect(screen.getByRole('heading', { name: 'Marks Entry' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Student List' })).toBeInTheDocument();
  expect(screen.getByText('Total Students')).toBeInTheDocument();

  fireEvent.change(screen.getByRole('spinbutton', { name: 'Marks for Aarav Sharma, roll 01' }), {
    target: { value: '85' },
  });
  expect(screen.getByText('85.0')).toBeInTheDocument();
  expect(screen.getAllByText('A')[0]).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to schedule' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});

test('Upload Marks works from the routed Teacher schedule page', async () => {
  window.history.replaceState({}, '', '/teacher/schedule');
  render(<App />);

  fireEvent.click(await screen.findByRole('button', { name: 'Upload Marks' }));
  expect(screen.getByRole('heading', { name: 'Marks Entry' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to schedule' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Schedule' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Mark Attendance' }));
  expect(screen.getAllByRole('heading', { name: 'Attendance Entry' })).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});

test('Upload Study Material opens the Evaluation Workspace and returns to Schedule', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Schedule' }, { timeout: 10000 }));
  fireEvent.click(screen.getByRole('button', { name: 'Upload Study Material' }));

  expect(screen.getByRole('heading', { name: 'Evaluation Workspace' })).toBeInTheDocument();
  expect(screen.getByText('Linear Equations')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Submission Preview' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Marks & Feedback' })).toBeInTheDocument();
  expect(Array.from(document.querySelectorAll('main h2'), (heading) => heading.textContent)).toEqual([
    'Submission Preview',
    'Submission Details',
    'Student List',
    'Evaluation',
    'Marks & Feedback',
  ]);
  expect(screen.getByRole('spinbutton', { name: 'Understanding of concept' })).toHaveValue(5);

  fireEvent.click(screen.getByRole('button', { name: 'Next Student' }));
  expect(screen.getByRole('button', { name: 'Next Student' })).toBeEnabled();
  fireEvent.click(screen.getByRole('button', { name: 'Save Draft' }));
  expect(screen.getByRole('status')).toHaveTextContent('Draft saved.');

  fireEvent.click(screen.getByRole('button', { name: 'Back to schedule' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});

test('Create Assignment opens the assignment form and returns to Schedule', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Schedule' }, { timeout: 10000 }));
  fireEvent.click(screen.getByRole('button', { name: 'Create Assignment' }));

  expect(screen.getByRole('heading', { name: 'Create Assignment' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Assignment Details' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Additional Settings' })).toBeInTheDocument();
  expect(screen.getByLabelText('Title *')).toBeRequired();
  expect(screen.getAllByText('Select date')).toHaveLength(4);
  expect(screen.getAllByRole('radio', { name: /Online Submission|Offline Submission|Both/ })).toHaveLength(3);
  expect(screen.getByRole('radio', { name: /Online Submission/ })).toBeChecked();
  fireEvent.click(screen.getByRole('radio', { name: 'Both' }));
  expect(screen.getByRole('radio', { name: 'Both' })).toBeChecked();

  fireEvent.change(screen.getByLabelText('Title *'), { target: { value: 'Algebra Practice' } });
  fireEvent.change(screen.getByLabelText('Subject *'), { target: { value: 'Mathematics' } });
  fireEvent.change(screen.getByLabelText('Assign to Class / Section *'), { target: { value: 'Class X - A' } });
  fireEvent.change(screen.getByLabelText('Type *'), { target: { value: 'Worksheet' } });
  fireEvent.change(screen.getByLabelText('Description / Instructions *'), { target: { value: 'Complete questions 1-10.' } });
  fireEvent.change(screen.getByLabelText('Assign On *'), { target: { value: '2026-11-02' } });
  fireEvent.change(screen.getByLabelText('Due Date *'), { target: { value: '2026-11-09' } });
  fireEvent.change(screen.getByLabelText('Max Marks *'), { target: { value: '20' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create Assignment', exact: true }));
  expect(screen.getByRole('status')).toHaveTextContent('Assignment created successfully.');

  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});

test('Create Assignment works from the routed Teacher schedule page', async () => {
  window.history.replaceState({}, '', '/teacher/schedule');
  render(<App />);

  fireEvent.click(await screen.findByRole('button', { name: 'Create Assignment' }));
  expect(screen.getByRole('heading', { name: 'Assignment Details' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back to schedule' }));
  expect(screen.getByRole('heading', { name: 'Timetable' })).toBeInTheDocument();
});
