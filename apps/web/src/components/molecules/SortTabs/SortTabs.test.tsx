import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SortTabs } from './SortTabs'

test('shows the current order and reports another', async () => {
  const onChange = vi.fn()
  const options = [
    { value: 'new', label: 'Recentes' },
    { value: 'top', label: 'Populares' },
  ]
  render(<SortTabs label="Ordenar por" options={options} value="new" onChange={onChange} />)
  expect(screen.getByRole('button', { name: 'Recentes', pressed: true })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Populares', pressed: false }))
  expect(onChange).toHaveBeenCalledWith('top')
})
