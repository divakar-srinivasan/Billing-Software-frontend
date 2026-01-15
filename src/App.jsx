import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Billing from './pages/Billing'
import Bill from './pages/Bill'
import BillHistory from './pages/BillHistory'
import SalesReport from './pages/SalesReport'
import ProductManagement from './pages/ProductManagement'
import Customers from './pages/Customers'

function App() {

  return (
    <>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/bill" element={<Bill />} />
        <Route path="/bills" element={<BillHistory />} />
        <Route path="/sales-report" element={<SalesReport />} />
        <Route path="/product-management" element={<ProductManagement />} />
        <Route path="/customers" element={<Customers />} />
      </Routes>
    </>
  )
}

export default App
