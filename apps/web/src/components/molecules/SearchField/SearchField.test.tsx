import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchField } from './SearchField'

test('reports what is typed', async () => {
  const onChange = vi.fn()
  render(<SearchField label="Buscar" value="" onChange={onChange} />)
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'a')
  expect(onChange).toHaveBeenCalledWith('a')
})
