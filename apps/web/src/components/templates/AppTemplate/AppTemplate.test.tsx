import { render, screen } from '@testing-library/react'
import { AppTemplate } from './AppTemplate'

test('renders the title, the menu and the content', () => {
  render(
    <AppTemplate title="Feed" menu={<nav>menu</nav>}>
      <p>conteúdo</p>
    </AppTemplate>,
  )
  expect(screen.getByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
  expect(screen.getByRole('navigation')).toHaveTextContent('menu')
  expect(screen.getByRole('main')).toHaveTextContent('conteúdo')
})
