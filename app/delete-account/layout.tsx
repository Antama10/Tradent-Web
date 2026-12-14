import { ClerkProvider } from "@clerk/nextjs";

export default function DeleteAccountLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
