import { fireEvent, render, screen } from '@testing-library/react'
import { PostThumbnail } from './PostThumbnail'

const image = () => screen.getByRole('presentation')

test('shows the image', () => {
  render(<PostThumbnail src="/foto.png" />)
  expect(image()).toHaveAttribute('src', '/foto.png')
})

test('shows a placeholder without an image', () => {
  render(<PostThumbnail src={null} />)
  expect(image()).toHaveAttribute('src', '/logo.svg')
})

test('shows the placeholder when the image fails, until there is another', () => {
  const { rerender } = render(<PostThumbnail src="/quebrada.png" />)
  fireEvent.error(image())
  expect(image()).toHaveAttribute('src', '/logo.svg')
  rerender(<PostThumbnail src="/nova.png" />)
  expect(image()).toHaveAttribute('src', '/nova.png')
})
