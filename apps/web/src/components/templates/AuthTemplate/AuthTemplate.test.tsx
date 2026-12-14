import { render, screen } from '@testing-library/react'
import { AuthTemplate } from './AuthTemplate'

test('renders the banner and the given form', () => {
  render(
    <AuthTemplate bannerSrc="/banner.png" bannerAlt="Banner">
      <p>formulário</p>
    </AuthTemplate>,
  )
  expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute('src', '/banner.png')
  expect(screen.getByText('formulário')).toBeInTheDocument()
})
