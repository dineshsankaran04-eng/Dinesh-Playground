import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout/Layout';
import { About } from './pages/About';
import { ExperimentPage } from './pages/ExperimentPage';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'explorations/:slug', element: <ExperimentPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
