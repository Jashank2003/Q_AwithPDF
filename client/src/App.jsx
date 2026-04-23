import Sidebar from "./components/Sidebar";
import Chat from "./components/Chat";

function App() {
  return (
    <div className="h-screen flex bg-black text-white">
      <Sidebar />
      <Chat />
    </div>
  );
}

export default App;