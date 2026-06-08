import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { moduleNavItems } from "./constants/modules";
import { FormsPage } from "./features/forms/FormsPage";
import { FilledFormDetailsPage } from "./features/forms/FilledFormDetailsPage";
import { FrKk001CreatePage } from "./features/forms/frkk001/FrKk001CreatePage";
import { PublicFormFillPage } from "./features/forms/public/PublicFormFillPage";
import { ModulePage } from "./pages/ModulePage";
import { NotFound } from "./pages/NotFound";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/public-form/doldur/:token" element={<PublicFormFillPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/forms" element={<FormsPage />} />
        <Route path="/forms/frkk001/new" element={<FrKk001CreatePage />} />
        <Route path="/forms/filled/:id" element={<FilledFormDetailsPage />} />
        {moduleNavItems
          .filter((item) => item.path !== "/forms")
          .map((item) => (
            <Route key={item.key} path={item.path} element={<ModulePage title={item.label} />} />
          ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
