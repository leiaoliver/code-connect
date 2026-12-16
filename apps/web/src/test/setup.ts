import '@testing-library/jest-dom/vitest'

// jsdom has no modal dialogs yet. These open and close it, without the focus trap or the top layer.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
}
