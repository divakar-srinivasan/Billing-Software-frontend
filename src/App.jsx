import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Billing from './pages/Billing'
import Bill from './pages/Bill'
import ProductManagement from './pages/ProductManagement'

function App() {

  return (
    <>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/bill" element={<Bill />} />
        <Route path="/product-management" element={<ProductManagement/>} />
      </Routes>
    </>
  )
}

export default App
