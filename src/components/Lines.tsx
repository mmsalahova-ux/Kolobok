/** A short description where every sentence sits on its own line. */
export function Lines({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <p className={className}>
      {lines.map((l) => (
        <span className="line-block" key={l}>{l}</span>
      ))}
    </p>
  );
}
