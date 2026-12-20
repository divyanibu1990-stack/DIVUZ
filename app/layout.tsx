import './globals.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'DIVUZ — Wear Your Story',description:'Independent fashion, expressive essentials and accessories. Discover your next favourite.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
