import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormField } from './FormField'

test('links the label to the input', async () => {
  render(<FormField label="Senha" type="password" />)
  await userEvent.type(screen.getByLabelText('Senha'), 'abc')
  expect(screen.getByLabelText('Senha')).toHaveValue('abc')
})
