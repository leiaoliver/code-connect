type SocialLoginButtonProps = { label: string; iconSrc: string; onClick: () => void }

/** The icon image already contains the visible provider name, so it doubles as the accessible name. */
export function SocialLoginButton({ label, iconSrc, onClick }: SocialLoginButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-primary"
    >
      <img src={iconSrc} alt={label} />
    </button>
  )
}
