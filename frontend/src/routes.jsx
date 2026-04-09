import { BrowserRouter, Routes, Route } from "react-router-dom"

import Login from "./pages/Login"
import Register from "./pages/Register"
import ParkingDashboard from "./pages/ParkingDashboard"
import BookingPage from "./pages/BookingPage"
import ConfirmParking from "./pages/ConfirmParking"
import ParkingHistory from "./pages/ParkingHistory"
import AdminDashboard from "./pages/AdminDashboard"
import LeaveParking from "./pages/LeaveParking"

function RoutesPage(){

return(

<BrowserRouter>

<Routes>

<Route path="/" element={<Login/>}/>
<Route path="/register" element={<Register/>}/>
<Route path="/dashboard" element={<ParkingDashboard/>}/>
<Route path="/booking/:slot" element={<BookingPage/>}/>
<Route path="/confirm" element={<ConfirmParking/>}/>
<Route path="/history" element={<ParkingHistory/>}/>
<Route path="/admin" element={<AdminDashboard/>}/>
<Route path="/leave" element={<LeaveParking/>}/>

</Routes>

</BrowserRouter>

)

}

export default RoutesPage