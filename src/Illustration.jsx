// Real illustrations (unDraw) shown on onboarding-style screens.
// Files live in /public/illustrations/<name>.svg — swap a file there to
// change the picture without touching any screen.
export default function Illustration({ name, className = '' }) {
  return (
    <div className={`illus${className ? ` ${className}` : ''}`}>
      <img
        src={`/illustrations/${name}.svg`}
        alt=""
        className="illus-img"
        loading="eager"
      />
    </div>
  )
}
