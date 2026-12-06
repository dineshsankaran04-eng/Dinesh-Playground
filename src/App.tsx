import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './components/Layout/Layout';
import { ExperimentPage } from './pages/ExperimentPage';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

// On GitHub Pages the site lives under /<repo>/; BASE_URL carries that prefix ("/" locally).
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'explorations/:slug', element: <ExperimentPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename });

export function App() {
  return <RouterProvider router={router} />;
}
