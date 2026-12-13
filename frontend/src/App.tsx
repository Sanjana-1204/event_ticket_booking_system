import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './app/AppRoutes';

/**
 * Root application component configuring client-side routing.
 */
export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
