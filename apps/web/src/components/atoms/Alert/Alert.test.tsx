import { render, screen } from '@testing-library/react'
import { Alert } from './Alert'

test('announces its message', () => {
  render(<Alert>Email ou senha incorretos.</Alert>)
  expect(screen.getByRole('alert')).toHaveTextContent('Email ou senha incorretos.')
})
