import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CartSummary from '../CartSummary';

describe('CartSummary', () => {
  it('calculates total price correctly', () => {
    render(<CartSummary items={[{ price: 10, quantity: 2 }, { price: 5, quantity: 1 }]} />);
    expect(screen.getByText(/Сумма: 25.00 ₽/)).toBeInTheDocument();
  });
});

