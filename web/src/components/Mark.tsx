/** The brand mark: violet talk bubble, white "pf", one periwinkle dot. */
export default function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 4h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H14l-6 5v-5H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#433a8e" />
      <text x="15" y="18.5" textAnchor="middle" fontFamily="Poppins, Inter, sans-serif" fontWeight="700" fontSize="11" fill="#fff">pf</text>
      <circle cx="25.5" cy="9" r="2.2" fill="#9fa1f8" />
    </svg>
  )
}
