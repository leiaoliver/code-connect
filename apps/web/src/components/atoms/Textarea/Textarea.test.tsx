import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Textarea } from './Textarea'

test('accepts several lines', async () => {
  render(<Textarea aria-label="Descrição" />)
  await userEvent.type(screen.getByRole('textbox', { name: 'Descrição' }), 'a{Enter}b')
  expect(screen.getByRole('textbox')).toHaveValue('a\nb')
})
