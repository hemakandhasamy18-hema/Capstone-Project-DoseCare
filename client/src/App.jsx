import { Navigate, Route, Routes } from "react-router-dom";
import { DoseCareProvider } from "./context/DoseCareContext";
import AddMedicine from "./pages/AddMedicine";
import Dashboard from "./pages/Dashboard";
import EditMedicine from "./pages/EditMedicine";
import FamilyCare from "./pages/FamilyCare";
import HealthCalendar from "./pages/HealthCalendar";
import Login from "./pages/Login";
import Medicines from "./pages/Medicines";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Reminders from "./pages/Reminders";

function App() {
  return (
    <DoseCareProvider>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/medicines" element={<Medicines />} />
        <Route path="/add-medicine" element={<AddMedicine />} />
        <Route path="/edit-medicine" element={<EditMedicine />} />
        <Route path="/edit-medicine/:id" element={<EditMedicine />} />
        <Route path="/reminders" element={<Reminders />} />

        <Route path="/calendar" element={<HealthCalendar />} />
        <Route path="/family" element={<FamilyCare />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </DoseCareProvider>
  );
}

export default App;
