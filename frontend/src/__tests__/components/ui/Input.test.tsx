import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '@/components/ui/Input';

describe('Input Component', () => {
  it('renders input with label and helper text', () => {
    render(<Input label="Barcode" helperText="13-digit code" placeholder="3017620422003" />);
    expect(screen.getByLabelText('Barcode')).toBeInTheDocument();
    expect(screen.getByText('13-digit code')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handleChange = vi.fn();
    render(<Input label="Barcode" onChange={handleChange} />);
    const input = screen.getByLabelText('Barcode');
    fireEvent.change(input, { target: { value: '123456789' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('renders error message and aria-invalid attribute', () => {
    render(<Input label="Barcode" error="Invalid barcode length" />);
    expect(screen.getByText('Invalid barcode length')).toBeInTheDocument();
    expect(screen.getByLabelText('Barcode')).toHaveAttribute('aria-invalid', 'true');
  });
});
