import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NavTabs from './NavTabs';

const tabs = [['a', 'Satu'], ['b', 'Dua']];

describe('NavTabs', () => {
  it('menandai tab aktif', () => {
    render(<NavTabs tabs={tabs} active="b" onChange={() => {}} />);
    expect(screen.getByRole('tab', { name: 'Dua' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Satu' })).toHaveAttribute('aria-selected', 'false');
  });
  it('memanggil onChange dengan id tab', () => {
    const onChange = vi.fn();
    render(<NavTabs tabs={tabs} active="a" onChange={onChange} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Dua' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
