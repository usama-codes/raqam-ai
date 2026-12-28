export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      dir="ltr"
      className="flex min-h-screen items-center justify-center bg-[#F7F4EC] py-8"
    >
      {children}
    </div>
  );
}
