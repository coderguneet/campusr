export default function Page() {
  return (
    <main className="p-12 md:p-16 flex flex-col items-center justify-center flex-1 text-center">
      <div className="bg-white/[0.04] backdrop-blur-[30px] border border-white/10 rounded-[32px] p-10 md:p-16 max-w-2xl w-full flex flex-col items-center gap-6 shadow-2xl">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-center gap-4">
            <div className="w-2.5 h-2.5 bg-[#ff4e00] rounded-full shadow-[0_0_10px_#ff4e00]"></div>
            <span className="text-[11px] uppercase tracking-[0.4em] opacity-60 font-semibold">
              System: Uplink Active
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif glow-text font-light tracking-[0.05em]" style={{ textShadow: '0 0 30px rgba(255, 255, 255, 0.3)' }}>
            College Discovery Platform
          </h1>
        </div>
        <p className="text-lg font-serif italic max-w-md opacity-40 font-light">
          The backend API is running successfully.
        </p>
      </div>
    </main>
  );
}
