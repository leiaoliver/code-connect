import { render, screen } from '@testing-library/react'
import { PostAuthor } from './PostAuthor'

test('shows the username', () => {
  render(<PostAuthor username="julio" />)
  expect(screen.getByText('@julio')).toBeInTheDocument()
})
