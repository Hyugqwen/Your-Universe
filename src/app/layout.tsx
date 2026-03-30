import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Your Universe',
  description: 'A beautiful rendering of your universe',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
