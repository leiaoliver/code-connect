import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TextareaField } from './TextareaField'

test('links the label to the field', async () => {
  render(<TextareaField label="Descrição" />)
  await userEvent.type(screen.getByLabelText('Descrição'), 'abc')
  expect(screen.getByLabelText('Descrição')).toHaveValue('abc')
})
