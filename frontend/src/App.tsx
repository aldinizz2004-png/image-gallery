import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToastProvider } from './hooks/useToast';
import { AlbumsPage } from './pages/AlbumsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ImageDetailsPage } from './pages/ImageDetailsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { UploadPage } from './pages/UploadPage';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<GalleryPage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="albums" element={<AlbumsPage />} />
          <Route path="images/:id" element={<ImageDetailsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}
