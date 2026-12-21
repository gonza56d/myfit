import { createBrowserRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '../data'
import { DayPage } from '../pages/DayPage'
import { FoodEditPage } from '../pages/FoodEditPage'
import { FoodsPage } from '../pages/FoodsPage'
import { LoginPage } from '../pages/LoginPage'
import { ReportsPage } from '../pages/ReportsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { Layout, RequireAuth } from './Layout'

const router = createBrowserRouter([
  { path: '/login', Component: LoginPage },
  {
    Component: RequireAuth,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, Component: DayPage },
          { path: 'day/:dayId', Component: DayPage },
          { path: 'foods', Component: FoodsPage },
          { path: 'foods/new', Component: FoodEditPage },
          { path: 'foods/:foodId', Component: FoodEditPage },
          { path: 'reports', Component: ReportsPage },
          { path: 'settings', Component: SettingsPage },
        ],
      },
    ],
  },
])

export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
