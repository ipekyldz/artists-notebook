import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/lora';
import '@fontsource-variable/lora/wght-italic.css';
import '@fontsource-variable/caveat';
import '@fontsource-variable/baloo-2';
import '@fontsource-variable/bricolage-grotesque';
import './index.css';
import { AppProvider, useApp } from './context/AppContext';
import App from './App';

// Dil değişince bütün arayüz yeni dille baştan çizilir
function LangRoot() {
  const { data } = useApp();
  return <App key={data.settings.lang} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <LangRoot />
    </AppProvider>
  </StrictMode>,
);
