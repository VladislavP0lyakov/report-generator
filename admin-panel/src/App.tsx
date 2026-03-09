import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import UsernameModal from './components/UsernameModal';
import Templates from './pages/Templates';
import NewReport from './pages/NewReport';
import Generations from './pages/Generations';
import { useUser } from './context/UserContext';

function App() {
  const { username, loading } = useUser();

  if (loading) {
    return null;
  }

  return (
    <Layout>
      {!username && <UsernameModal />}
      <Routes>
        <Route path="/" element={<Navigate to="/templates" replace />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/new-report" element={<NewReport />} />
        <Route path="/generations" element={<Generations />} />
      </Routes>
    </Layout>
  );
}

export default App;