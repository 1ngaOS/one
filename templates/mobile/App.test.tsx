import { render, screen } from '@testing-library/react-native';
import App from './App';
import { APP_TITLE } from './src/app-info';

describe('App', () => {
  it('renders the project mobile app', async () => {
    await render(<App />);
    expect(screen.getByText(APP_TITLE)).toBeOnTheScreen();
  });
});
