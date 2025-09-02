import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
// import Login from './components/login/Login ';
import Dashboard from './components/dashboard/Dashboard';
import Layout from './components/common/Layout';
import Report from './components/report/Report';
import Settings from './components/settings/Setting';
import Support from './components/Support/Support';
import MachineSensorLabelEditor from './components/template/Template';
import User from './components/user/User';

function App() {

  return (
    <>
      <BrowserRouter>
      <Routes>
        {/* <Route path="/" element={<Login />} /> */}
        <Route element={<Layout />}>
        <Route path='/' element={<Dashboard />} />
        <Route path='/dashboard' element={<Dashboard />} /> 
        <Route path='/template' element={<MachineSensorLabelEditor />} />
        <Route path='/report' element={<Report />} />
        <Route path='/setting' element={<Settings />} />
        <Route path='/support' element={<Support />} />
        <Route path='/user' element={<User />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
