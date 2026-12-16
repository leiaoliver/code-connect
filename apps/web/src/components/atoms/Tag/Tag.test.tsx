import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tag } from './Tag'

test('is plain text without an action', () => {
  render(<Tag>React</Tag>)
  expect(screen.getByText('React')).toBeInTheDocument()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test('toggles', async () => {
  const onClick = vi.fn()
  render(
    <Tag selected onClick={onClick}>
      React
    </Tag>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'React', pressed: true }))
  expect(onClick).toHaveBeenCalledOnce()
})
