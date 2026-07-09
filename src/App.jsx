import NextNode from "./Components/NextNode";
import Signup from "./Components/Signup";
import Login from "./Components/Login";
import Navbar from "./Components/Navbar";
import ProfileSettings from "./Components/Profile.jsx";
import { Routes, Route, Link } from "react-router-dom";
function App() {
  return (

    
    <Routes>
      <Route path="/" element={<NextNode />} />
        <Route path="/Signup" element={<Signup />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Home" element={<Navbar   />} />
        <Route path="/Profile" element={<ProfileSettings />} />

    </Routes>
    
    
    
  )
}

export default App;