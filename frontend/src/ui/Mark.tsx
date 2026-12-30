/** Logonun sade hali: iki parçaya ayrılmış pusula iğnesi. Küçük boyda da okunur. */
export default function Mark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M12 0.5 L16.2 13.1 L7.8 9.7 Z" fill="currentColor" />
      <path d="M12 23.5 L7.8 10.9 L16.2 14.3 Z" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
