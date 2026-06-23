import "./index.css";

export const metadata = {
  title: "College Discovery Platform",
  description: "Find your ideal college",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full m-0 flex flex-col overflow-hidden bg-[#0a0502] text-white relative font-sans">
        <div 
          className="absolute inset-0 z-0 opacity-50 blur-[80px] pointer-events-none" 
          style={{ background: 'radial-gradient(circle at 70% 30%, #3a1510 0%, transparent 60%), radial-gradient(circle at 20% 75%, #ff4e00 0%, transparent 45%)' }}
        ></div>
        <div className="relative z-10 flex-1 flex flex-col overflow-auto">
          {children}
        </div>
      </body>
    </html>
  );
}
