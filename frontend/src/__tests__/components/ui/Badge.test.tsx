import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '@/components/ui/Badge';

describe('Badge Component', () => {
  it('renders badge text', () => {
    render(<Badge>Organic</Badge>);
    expect(screen.getByText('Organic')).toBeInTheDocument();
  });

  it('renders Nutri-Score A with correct color style', () => {
    const { container } = render(<Badge variant="nutriA">Nutri-Score A</Badge>);
    expect(container.firstChild).toHaveClass('bg-[#15803d]');
  });

  it('renders Nutri-Score E with correct color style', () => {
    const { container } = render(<Badge variant="nutriE">Nutri-Score E</Badge>);
    expect(container.firstChild).toHaveClass('bg-[#dc2626]');
  });
});
