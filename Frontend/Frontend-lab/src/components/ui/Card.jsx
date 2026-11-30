export default function Card({
  children,
  className = "",
  ...props
}) {
  return (
    <div
      className={`rounded-card border border-line bg-surface p-6 text-fg shadow-sm ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}