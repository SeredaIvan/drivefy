import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NavLink } from './NavLink';
import { navState } from '../../../vitest.setup';

describe('NavLink', () => {
  it('is active on an exact path match', () => {
    navState.pathname = '/cars';
    render(
      <NavLink href="/cars" activeClassName="active-x">
        Авто
      </NavLink>,
    );
    expect(screen.getByRole('link')).toHaveClass('active-x');
  });

  it('is not active when paths differ in exact mode', () => {
    navState.pathname = '/cars/1';
    render(
      <NavLink href="/cars" activeClassName="active-x">
        Авто
      </NavLink>,
    );
    expect(screen.getByRole('link')).not.toHaveClass('active-x');
  });

  it('matches via startsWith when exact is false', () => {
    navState.pathname = '/cars/1';
    render(
      <NavLink href="/cars" exact={false} activeClassName="active-x">
        Авто
      </NavLink>,
    );
    expect(screen.getByRole('link')).toHaveClass('active-x');
  });

  it('passes isActive to a render-prop child', () => {
    navState.pathname = '/cars';
    render(<NavLink href="/cars">{(active) => <span>{active ? 'ON' : 'OFF'}</span>}</NavLink>);
    expect(screen.getByText('ON')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(
      <NavLink href="/cars" onClick={onClick}>
        Авто
      </NavLink>,
    );
    fireEvent.click(screen.getByRole('link'));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
