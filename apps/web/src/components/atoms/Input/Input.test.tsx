import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input'

test('accepts typing', async () => {
  render(<Input aria-label="Nome" />)
  await userEvent.type(screen.getByRole('textbox', { name: 'Nome' }), 'Ana')
  expect(screen.getByRole('textbox')).toHaveValue('Ana')
})
