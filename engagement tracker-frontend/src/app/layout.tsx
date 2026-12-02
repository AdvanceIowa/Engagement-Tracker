import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { getMe } from "@/lib/api/user";
import { UserProvider } from "@/context/user-context";
import type { User } from "@/interfaces/user";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Milestone",
  description: "Advance Iowa's engagement tracker.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await cookies();
  let user: User = null;

  try {
    user = await getMe();
  } catch (error) {
    console.error("Failed to load current user", error);
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <UserProvider user={user}>{children}</UserProvider>
      </body>
    </html>
  );
}
