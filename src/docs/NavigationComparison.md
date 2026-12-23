> **Outdated.** This guide describes the old role-level model. Access in the admin app now comes from permission codes (`GET /v1/auth/me/permissions`, ADR-002): see `src/permissions/permissions.ts`, `usePermissions()` and `<Can>`.

# 🎯 Порівняння систем навігації

## 📋 Поточна система vs Нова система

### 🔍 Аналіз поточної системи

#### **Поточний DashboardNav.tsx:**
```tsx
const getAvailablePages = (roleLevel: number) => {
    const pages = [
        { label: 'menu.dashboard', path: '/', roleLevel: 10 },
        { label: 'menu.scrapper', path: 'scrapper', roleLevel: 60 },
        { label: 'menu.users', path: 'users', roleLevel: 100 },
        { label: 'menu.profile', path: 'profile', roleLevel: 10 },
        { label: 'menu.settings', path: 'settings', roleLevel: 10 },
        { label: 'menu.announcements', path: 'announcements', roleLevel: 20 },
    ];
    return pages.filter(page => page.roleLevel <= roleLevel);
};
```

#### **Поточні роути (CoreRoutes.tsx):**
```tsx
export const CoreRoutes = (
  <Route path={ROUTES.DASHBOARD} element={<PrivateRoute><PAGES.Dashboard /></PrivateRoute>}>
    <Route path={ROUTES.PROFILE} element={<PAGES.Profile />} />
    <Route path={ROUTES.SCRAPPER} element={<LAYOUTS.Scrapper />}>
      <Route index element={<PAGES.DashboardScrapper />} />
      <Route path={ROUTES.SCRAPPER_TASK} element={<PAGES.ScrapperTask />} />
    </Route>
    <Route path={ROUTES.USERS} element={<PAGES.Users />} />
  </Route>
)
```

### ⚠️ Проблеми поточної системи:

1. **Жорсткі рівні** - `roleLevel: 100` для Users (занадто високо)
2. **Немає захисту роутів** - тільки фільтрація в UI
3. **Простий фільтр** - тільки за числовим рівнем
4. **Немає гранулярності** - немає перевірки конкретних прав
5. **Немає fallback** - немає повідомлень про заборонений доступ

---

## 🚀 Нова система

### ✅ Переваги нової системи:

#### **1. Гнучкість обмежень:**
```tsx
// За рівнем
{ requiredLevel: 60 }

// За конкретною роллю  
{ requiredRole: 'SUPER_ADMIN' }

// За конкретними правами
{ requiredPermission: { action: 'read', resource: 'audit_logs' } }

// Комбіновані
{ roles: ['ADMIN'], level: 80 }
```

#### **2. Захист на рівні роутів:**
```tsx
<Route 
  path={ROUTES.USERS} 
  element={
    <LevelProtectedRoute level={80}>
      <PAGES.Users />
    </LevelProtectedRoute>
  } 
/>
```

#### **3. Візуальні покращення:**
```tsx
// Бейджі для важливих розділів
{ badge: 'ADMIN' }

// Tooltip для пояснень
{ tooltip: 'Управління користувачами' }

// Fallback для заборонених розділів
fallback={<div>Доступ заборонено</div>}
```

#### **4. Компоненти для захисту:**
```tsx
// Простий захист
<RoleGuard level={60}>
  <ManagerContent />
</RoleGuard>

// З fallback
<RoleGuard roles={['ADMIN']} fallback={<AccessDenied />}>
  <AdminContent />
</RoleGuard>

// Комбінований
<RoleGuard roles={['ADMIN']} level={80}>
  <HighSecurityContent />
</RoleGuard>
```

---

## 📊 Порівняльна таблиця

| Характеристика | Поточна система | Нова система |
|---|---|---|
| **Тип обмежень** | Тільки числовий рівень | Роль, рівень, права, комбінації |
| **Захист роутів** | Немає | ✅ На рівні роутингу |
| **Захист UI** | Базова фільтрація | ✅ Компоненти RoleGuard |
| **Fallback** | Немає | ✅ Кастомні повідомлення |
| **Візуальні індикатори** | Немає | ✅ Бейджі, іконки, tooltips |
| **Гранулярність** | Низька | ✅ Висока |
| **Типобезпека** | Слабка | ✅ TypeScript |
| **Масштабованість** | Слабка | ✅ Висока |
| **Дебагінг** | Складний | ✅ Легкий |

---

## 🎯 Рекомендовані зміни

### **1. Оновити рівні доступу:**
```tsx
// Поточні (занадто високі)
{ label: 'menu.users', path: 'users', roleLevel: 100 }

// Рекомендовані
{ label: 'menu.users', path: 'users', requiredLevel: 80 } // ADMIN
```

### **2. Додати захист роутів:**
```tsx
// Замінити CoreRoutes на ProtectedCoreRoutes
import { ProtectedCoreRoutes } from './ProtectedRoutes';
```

### **3. Оновити навігацію:**
```tsx
// Замінити DashboardNav на EnhancedDashboardNav
import { EnhancedDashboardNav } from '../components/EnhancedDashboardNav';
```

---

## 🔄 План міграції

### **Крок 1: Підготовка**
- ✅ Створено `EnhancedDashboardNav.tsx`
- ✅ Створено `ProtectedRoutes.tsx`
- ✅ Оновлено `constants.ts`

### **Крок 2: Тестування**
- [ ] Тестувати нову навігацію
- [ ] Перевірити захист роутів
- [ ] Тестувати різні рівні доступу

### **Крок 3: Міграція**
```tsx
// 1. Оновити AppRoutes.tsx
import { ProtectedCoreRoutes } from './ProtectedRoutes';

export const AppRoutes: React.FC = () => (
  <Routes>
    <Route path={ROUTES.LOGIN} element={<PAGES.Login />} />
    <Route path={ROUTES.REGISTER} element={<PAGES.Register />} />
    
    {/* Замінити CoreRoutes на ProtectedCoreRoutes */}
    {ProtectedCoreRoutes}
    
    <Route path="/" element={<Navigate to={ROUTES.MAIN} />} />
  </Routes>
)
```

```tsx
// 2. Оновити Dashboard.tsx
import { EnhancedDashboardNav } from '../components/EnhancedDashboardNav';

const DashboardPage: React.FC = () => {
  // ...
  <Navbar width={{ base: 300 }} p="xs">
    <EnhancedDashboardNav />
  </Navbar>
  // ...
};
```

### **Крок 4: Оптимізація**
- [ ] Додати кешування прав доступу
- [ ] Оптимізувати завантаження компонентів
- [ ] Додати анімації переходів

---

## 🎨 Приклади використання

### **1. Проста заміна:**
```tsx
// Було:
<DashboardNav />

// Стало:
<EnhancedDashboardNav />
```

### **2. Додаткові можливості:**
```tsx
// Динамічне меню
<DynamicDashboardNav />

// Компактне для мобільних
<CompactDashboardNav />
```

### **3. Захист нових сторінок:**
```tsx
// Додати новий захищений роут
<Route 
  path="reports" 
  element={
    <LevelProtectedRoute level={60}>
      <ReportsPage />
    </LevelProtectedRoute>
  } 
/>
```

---

## 📈 Результати після міграції:

### **✅ Переваги:**
- **Безпека:** Захист на рівні роутингу та UI
- **Гнучкість:** Різні типи обмежень
- **UX:** Візуальні індикатори та fallback
- **Масштабованість:** Легко додавати нові ролі
- **Типобезпека:** TypeScript підтримка

### **🎯 Візуальні покращення:**
- Бейджі для важливих розділів
- Tooltips для пояснень
- Інформація про поточну роль
- Зрозумілі повідомлення про заборонений доступ

**Нова система готова до міграції!** 🚀
