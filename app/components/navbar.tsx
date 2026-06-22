// components/navbar.tsx
export const Navbar = () => {
  return (
    <nav className="fixed top-0 px-4 w-full h-14 border-b shadow-sm bg-white flex items-center z-100">
      <div className="flex items-center gap-x-4">
        {/* Logo Section */}
        <div className="flex items-center gap-x-2 cursor-pointer hover:opacity-75 transition">
          <div className="bg-blue-600 p-1.5 rounded-lg">
             <div className="w-5 h-5 border-2 border-white rounded-sm" />
          </div>
          <span className="font-bold text-xl tracking-tight text-[#172b4d]">
            TrelloClone
          </span>
        </div>

        {/* Action Button */}
        <button className="bg-blue-700 text-white px-3 py-1.5 rounded-sm text-sm font-semibold hover:bg-blue-800 transition">
          Create
        </button>
      </div>

      <div className="ml-auto flex items-center gap-x-2">
        <div className="w-8 h-8 rounded-full bg-slate-200" /> {/* Placeholder for Avatar */}
      </div>
    </nav>
  );
};