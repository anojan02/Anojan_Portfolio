import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Public Portfolio', () => {
  it('renders Anojan Rasalingam portfolio and hides empty Experience/Certificates sections', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: /Anojan/i })).toBeInTheDocument();
    expect(screen.getByText(/Embedded Systems \| IoT \| Hardware Design/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /^Experience$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Certificates & Awards/i })).not.toBeInTheDocument();
  });

  it('validates contact form fields before submission', async () => {
    render(<App />);
    const submitBtn = await screen.findByRole('button', { name: /Send Message/i });
    fireEvent.click(submitBtn);
    expect(await screen.findByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();
  });
});
