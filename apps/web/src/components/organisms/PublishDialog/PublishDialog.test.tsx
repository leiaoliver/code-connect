import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PublishDialog } from './PublishDialog'

// userEvent.upload would drop files that `accept` excludes.
const user = userEvent.setup({ applyAccept: false })

function setup(props: { pending?: boolean; error?: string } = {}) {
  const onSubmit = vi.fn()
  const onClose = vi.fn()
  render(<PublishDialog onSubmit={onSubmit} onClose={onClose} {...props} />)
  return { onSubmit, onClose }
}

async function fill() {
  await user.type(screen.getByLabelText('Título'), ' Olá ')
  await user.type(screen.getByLabelText('Descrição'), 'Mundo')
}
const submit = () => user.click(screen.getByRole('button', { name: /^Public/ }))

test('submits the typed post', async () => {
  const { onSubmit } = setup()
  expect(screen.getByRole('dialog', { name: 'Publicar' })).toBeInTheDocument()
  const thumbnail = new File(['png'], 'a.png', { type: 'image/png' })
  await fill()
  await user.type(screen.getByLabelText(/^Tags/), 'React, , CSS ')
  await user.upload(screen.getByLabelText(/^Imagem/), thumbnail)
  await submit()
  expect(onSubmit).toHaveBeenCalledWith({ title: 'Olá', description: 'Mundo', tags: ['React', 'CSS'], thumbnail })
})

test('refuses what the API would refuse', async () => {
  const { onSubmit } = setup()
  await fill()
  await user.type(screen.getByLabelText(/^Tags/), 'a,b,c,d,e,f')
  await submit()
  expect(screen.getByRole('alert')).toHaveTextContent('no máximo 5 tags')

  await user.clear(screen.getByLabelText(/^Tags/))
  await user.upload(screen.getByLabelText(/^Imagem/), new File(['pdf'], 'a.pdf', { type: 'application/pdf' }))
  await submit()
  expect(screen.getByRole('alert')).toHaveTextContent('PNG, JPEG ou WebP')
  expect(onSubmit).not.toHaveBeenCalled()
})

test('closes', async () => {
  const { onClose } = setup()
  await user.click(screen.getByRole('button', { name: 'Fechar' }))
  expect(onClose).toHaveBeenCalledOnce()
})

test('shows the error and ignores submits while one is pending', async () => {
  const { onSubmit } = setup({ error: 'Falhou', pending: true })
  expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  await fill()
  await submit()
  expect(onSubmit).not.toHaveBeenCalled()
})
