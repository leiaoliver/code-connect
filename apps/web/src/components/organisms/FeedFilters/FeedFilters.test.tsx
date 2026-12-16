import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeedFilters } from './FeedFilters'

test('reports the search, the tags and the reset', async () => {
  const on = { onSearchChange: vi.fn(), onToggleTag: vi.fn(), onClear: vi.fn() }
  render(<FeedFilters search="" tags={['React', 'CSS']} selectedTags={['CSS', 'Vue']} {...on} />)

  await userEvent.type(screen.getByRole('searchbox'), 'a')
  expect(on.onSearchChange).toHaveBeenCalledWith('a')

  expect(screen.getByRole('button', { name: 'CSS', pressed: true })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Vue', pressed: true })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'React', pressed: false }))
  expect(on.onToggleTag).toHaveBeenCalledWith('React')

  await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
  expect(on.onClear).toHaveBeenCalledOnce()
})
