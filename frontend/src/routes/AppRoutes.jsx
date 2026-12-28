import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ReaderLayout from '../layouts/ReaderLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import HomePage from '../pages/reader/HomePage';
import BookDetailPage from '../pages/reader/BookDetailPage';
import MyLoansPage from '../pages/reader/MyLoansPage';
import MyReservationsPage from '../pages/reader/MyReservationsPage';
import DashboardPage from '../pages/admin/DashboardPage';
import ManageBooksPage from '../pages/admin/ManageBooksPage';
import ManageLoansPage from '../pages/admin/ManageLoansPage';
import ManageFinesPage from '../pages/admin/ManageFinesPage';
import ManageReviewsPage from '../pages/admin/ManageReviewsPage';
import ManageUsersPage from '../pages/admin/ManageUsersPage';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ReaderLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route
            path="/my-loans"
            element={
              <ProtectedRoute>
                <MyLoansPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reservations"
            element={
              <ProtectedRoute>
                <MyReservationsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="books" element={<ManageBooksPage />} />
          <Route path="loans" element={<ManageLoansPage />} />
          <Route path="fines" element={<ManageFinesPage />} />
          <Route path="reviews" element={<ManageReviewsPage />} />
          <Route path="users" element={<ManageUsersPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
