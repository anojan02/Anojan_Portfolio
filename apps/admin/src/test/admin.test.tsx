import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Admin Dashboard Auth & Routing', () => {
  it('redirects unauthenticated visitors to the login page', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(await screen.findByText(/Portfolio Admin CMS/i)).toBeInTheDocument();
    expect(screen.getByText(/Authorized administrator access only/i)).toBeInTheDocument();
  });

  it('toggles forgot password mode on login page', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    const forgotBtn = await screen.findByRole('button', { name: /Forgot password\?/i });
    fireEvent.click(forgotBtn);
    expect(screen.getByRole('button', { name: /Send Reset Link/i })).toBeInTheDocument();
  });
});
