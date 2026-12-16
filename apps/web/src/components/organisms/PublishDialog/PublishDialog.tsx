import { useId, useLayoutEffect, useRef, useState, type SubmitEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Heading } from '../../atoms/Heading'
import { Icon } from '../../atoms/Icon'
import { FileField } from '../../molecules/FileField'
import { FormField } from '../../molecules/FormField'
import { TextareaField } from '../../molecules/TextareaField'

export type PublishValues = { title: string; description: string; tags: string[]; thumbnail: File | null }

type PublishDialogProps = {
  onSubmit: (values: PublishValues) => void
  onClose: () => void
  /** Why the last submit failed. */
  error?: string
  /** A submit is in progress: further ones are ignored, and the dialog stays open. */
  pending?: boolean
}

// The same limits as the API.
const imageTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxImageBytes = 5 * 1024 * 1024
const maxTags = 5
const maxTagLength = 30

function findProblem({ title, description, tags, thumbnail }: PublishValues) {
  if (!title || !description) return 'Preencha o título e a descrição.'
  if (tags.length > maxTags) return `Use no máximo ${maxTags} tags.`
  if (tags.some((tag) => tag.length > maxTagLength)) return `Cada tag pode ter até ${maxTagLength} caracteres.`
  if (thumbnail && !imageTypes.includes(thumbnail.type)) return 'Escolha uma imagem PNG, JPEG ou WebP.'
  if (thumbnail && thumbnail.size > maxImageBytes) return 'A imagem pode ter até 5 MB.'
}

/** Form for a new post. Opens when it mounts; the parent unmounts it to close. */
export function PublishDialog({ onSubmit, onClose, error, pending = false }: PublishDialogProps) {
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [problem, setProblem] = useState<string>()

  // A layout effect, so it closes while still on the page: that returns the focus to where it was.
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (pending) return
    const values: PublishValues = {
      title: title.trim(),
      description: description.trim(),
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      thumbnail,
    }
    const problem = findProblem(values)
    setProblem(problem)
    if (!problem) onSubmit(values)
  }

  const message = problem ?? error

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        if (pending) e.preventDefault()
      }}
      // Strict mode closes and reopens it at once, and the event comes after that.
      onClose={(e) => {
        if (!e.currentTarget.open) onClose()
      }}
      className="m-auto w-full max-w-150 rounded-2xl bg-surface px-4 py-8 font-sans backdrop:bg-bg/80 sm:p-14"
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div id={titleId}>
            <Heading as="h2">Publicar</Heading>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            disabled={pending}
            onClick={onClose}
            className="cursor-pointer rounded text-muted-light hover:text-offwhite focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name="close" className="size-8" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField
            label="Título"
            name="title"
            maxLength={120}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextareaField
            label="Descrição"
            name="description"
            rows={4}
            maxLength={5000}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <FormField
            label="Tags (separadas por vírgula)"
            name="tags"
            placeholder="React, Acessibilidade"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <FileField label="Imagem (opcional, até 5 MB)" name="thumbnail" accept={imageTypes.join(',')} onSelect={setThumbnail} />
          {message && <Alert>{message}</Alert>}
          <div className="mt-4">
            <Button type="submit" aria-disabled={pending}>
              {pending ? 'Publicando…' : 'Publicar'}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
