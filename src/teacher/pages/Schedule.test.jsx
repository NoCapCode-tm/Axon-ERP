import { render, screen, within } from '@testing-library/react';
import Schedule from './Schedule';

jest.mock('react-router-dom', () => ({
  useOutletContext: () => null,
}));

test('shows eight mobile schedule cards using the class card details for empty periods', () => {
  render(<Schedule />);

  const scheduleList = screen.getByLabelText('Schedule periods for Mon');
  const cards = within(scheduleList).getAllByRole('button');

  expect(cards).toHaveLength(8);
  expect(within(scheduleList).queryByText('Free period')).not.toBeInTheDocument();
  cards.slice(5).forEach((card) => {
    expect(card).toHaveTextContent('Class X - A');
    expect(card).toHaveTextContent(/Subject\s*:\s*Mathematics/);
    expect(card).toHaveTextContent(/Room\s*:\s*201/);
    expect(card).toHaveTextContent(/Students\s*:\s*38/);
  });
});
