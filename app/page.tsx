import { Navbar } from "./components/navbar";
import { BoardWrapper } from "./components/kanban/board-wrapper";

export default function Home() {
  return (
    <main className="h-full">
      <Navbar />
      <section className="pt-14 h-full bg-blue-600 overflow-x-hidden">
         <BoardWrapper />
      </section>
    </main>
  );
}