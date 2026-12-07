import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/cyrillic-500.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { App } from './App';
import './global.css';

createRoot(document.getElementById('root')!).render(<HashRouter><App /></HashRouter>);
