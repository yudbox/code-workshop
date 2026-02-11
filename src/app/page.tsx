import Header from "@/components/shared/Header";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />

      {/* Main Content */}
      <main
        className="flex items-center justify-center"
        style={{ minHeight: "calc(100vh - 73px)" }}
      >
        <h2 className="text-6xl md:text-8xl font-bold text-gray-900 text-center">
          HOME PAGE
        </h2>
      </main>
    </div>
  );
}
