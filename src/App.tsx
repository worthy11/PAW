import { useState } from "react";
import "./App.css";
import PatientView from "./components/PatientView";
import DoctorView from "./components/DoctorView";

function App() {
  const [view, setView] = useState<"patient" | "doctor">("patient");

  return (
    <div className="app">
      <nav className="navigation">
        <button
          onClick={() => setView("patient")}
          className={view === "patient" ? "active" : ""}
        >
          Widok Pacjenta
        </button>
        <button
          onClick={() => setView("doctor")}
          className={view === "doctor" ? "active" : ""}
        >
          Widok Lekarza
        </button>
      </nav>
      <main className="content">
        {view === "patient" ? <PatientView /> : <DoctorView />}
      </main>
    </div>
  );
}

export default App;
