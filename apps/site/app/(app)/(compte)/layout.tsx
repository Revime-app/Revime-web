/**
 * The personal pages, full width in both modes (mockups of 29 and 30/11/2026): the top bar, the
 * account menu and the Profil page's shortcuts and mode switch lead everywhere the old column did.
 */
export default function CompteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ap-account">
      <div className="ap-account__main">{children}</div>
    </div>
  );
}
