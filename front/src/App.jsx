import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicLayout } from './components/layouts/PublicLayout';
import { AdminLayout } from './components/layouts/AdminLayout';

// Páginas Administrativas
import { Dashboard } from './features/admin/Dashboard';
import { Agenda } from './features/admin/Agenda';
import { Agendamentos } from './features/admin/Agendamentos';
import { Clientes } from './features/admin/Clientes';
import { ClienteDetalhe } from './features/admin/ClienteDetalhe';
import { Servicos } from './features/admin/Servicos';
import { Financeiro } from './features/admin/Financeiro';
import { Configuracoes } from './features/admin/Configuracoes';

// Páginas Públicas
import { LandingPage } from './features/public/LandingPage';
import { Agendamento } from './features/public/Agendamento';

// Autenticação
import { Login } from './features/auth/Login'; // Importação adicionada

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas Públicas */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="agendamento" element={<Agendamento />} />
        </Route>

        {/* Tela de Login */}
        <Route path="/login" element={<Login />} />

        {/* Área Administrativa */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="agendamentos" element={<Agendamentos />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="clientes/:id" element={<ClienteDetalhe />} />
          <Route path="servicos" element={<Servicos />} />
          <Route path="financeiro" element={<Financeiro />} />
          <Route path="configuracoes" element={<Configuracoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
