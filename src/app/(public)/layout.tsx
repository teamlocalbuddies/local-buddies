// Layout for public pages: anyone can see them, logged in or not.
// Put marketing/info pages here (home, about, contact…). No session check needed.
export default function PublicLayout({ children }: LayoutProps<'/'>) {
  return <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-8">{children}</div>
}
