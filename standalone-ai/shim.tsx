export function Link({ children, className }: { children: React.ReactNode; className?: string; to?: string }) {
  return <span className={className}>{children}</span>;
}
