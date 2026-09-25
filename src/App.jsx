import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from './components/layouts/AdminLayout';

// Módulos Administrativos
import { Dashboard } from './features/admin/Dashboard';
import { Agenda } from './features/admin/Agenda';
import { Clientes } from './features/admin/Clientes';
import { ClienteDetalhe } from './features/admin/ClienteDetalhe';
import { Servicos } from './features/admin/Servicos';
import { Financeiro } from './features/admin/Financeiro';
import { Configuracoes } from './features/admin/Configuracoes';

// Autenticação
import { Login } from './features/auth/Login';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="clientes/:id" element={<ClienteDetalhe />} />
          <Route path="servicos" element={<Servicos />} />
          <Route path="financeiro" element={<Financeiro />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}