import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DataTable from '../src/components/DataTable';

describe('DataTable', () => {
  const columns = [
    { key: 'name', header: 'Nombre' },
    { key: 'age', header: 'Edad' },
  ];

  it('should render table headers', () => {
    const data = [{ id: '1', name: 'TEST', age: 25 }];
    render(<DataTable columns={columns} data={data} />);

    expect(screen.getByText('Nombre')).toBeInTheDocument();
    expect(screen.getByText('Edad')).toBeInTheDocument();
  });

  it('should show empty message when no data', () => {
    render(<DataTable columns={columns} data={[]} />);

    expect(screen.getByText('No se encontraron resultados')).toBeInTheDocument();
  });

  it('should render data rows', () => {
    const data = [
      { id: '1', name: 'JOSE RUIZ', age: 30 },
      { id: '2', name: 'MARIA ULCUE', age: 15 },
    ];

    render(<DataTable columns={columns} data={data} />);

    expect(screen.getByText('JOSE RUIZ')).toBeInTheDocument();
    expect(screen.getByText('MARIA ULCUE')).toBeInTheDocument();
  });

  it('should show loading spinner', () => {
    const { container } = render(<DataTable columns={columns} data={[]} isLoading />);

    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('should render custom column renderer', () => {
    const customColumns = [
      {
        key: 'status',
        header: 'Estado',
        render: (item: { id: string; active: boolean }) => (
          <span>{item.active ? 'Activo' : 'Inactivo'}</span>
        ),
      },
    ];

    const data = [{ id: '1', active: true }];

    render(<DataTable columns={customColumns} data={data} />);

    expect(screen.getByText('Activo')).toBeInTheDocument();
  });
});
