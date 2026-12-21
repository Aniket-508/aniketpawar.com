export const LayoutGrid = () => (
  <div
    aria-hidden
    className="pointer-events-none fixed inset-0 z-40 flex justify-center opacity-0 grid-mode:opacity-100"
  >
    <div className="relative h-full w-full max-w-screen-sm">
      <div className="absolute inset-y-0 left-0 border-l border-border" />
      <div className="absolute inset-y-0 right-0 border-r border-border" />
    </div>
  </div>
);
