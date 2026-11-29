import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Ranked from './pages/Ranked'
import Companies from './pages/Companies'
import Industry from './pages/Industry'
import NotFound from './pages/NotFound'

/** HashRouter keeps deep links working on GitHub Pages, where there is no
 *  server-side rewrite. */
export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ranked" element={<Ranked />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/industry/:slug" element={<Industry />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </HashRouter>
  )
}
