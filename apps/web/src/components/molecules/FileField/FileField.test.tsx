import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FileField } from './FileField'

test('reports the chosen file', async () => {
  const onSelect = vi.fn()
  const file = new File(['png'], 'foto.png', { type: 'image/png' })
  render(<FileField label="Imagem" accept="image/png" onSelect={onSelect} />)
  await userEvent.upload(screen.getByLabelText('Imagem'), file)
  expect(onSelect).toHaveBeenCalledWith(file)
})
