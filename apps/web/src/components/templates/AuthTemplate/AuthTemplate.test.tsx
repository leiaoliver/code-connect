import { render, screen } from '@testing-library/react'
import { AuthTemplate } from './AuthTemplate'

test('renders the banner and the given form', () => {
  render(
    <AuthTemplate
      banner={{
        mobile: { src: '/mobile.webp', width: 296, height: 360 },
        tablet: { src: '/tablet.webp', width: 481, height: 415 },
        desktop: { src: '/desktop.webp', width: 407, height: 628 },
        alt: 'Banner',
      }}
    >
      <p>formulário</p>
    </AuthTemplate>,
  )
  expect(screen.getByRole('img', { name: 'Banner' })).toHaveAttribute('src', '/mobile.webp')
  expect(screen.getByText('formulário')).toBeInTheDocument()
})
