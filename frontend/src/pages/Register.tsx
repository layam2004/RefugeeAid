import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const Register: React.FC = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    organization: "",
    groupSize: "",
    adults: "",
    children: "",
    elderly: "",
    whatsappNumber: "",
    whatsappOptIn: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, type } = e.target as HTMLInputElement;
    const value = type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.role, form.organization, {
        groupSize: form.groupSize || undefined,
        adults: form.adults || undefined,
        children: form.children || undefined,
        elderly: form.elderly || undefined,
        whatsappNumber: form.whatsappNumber || undefined,
        whatsappOptIn: form.whatsappOptIn,
      });
      const home = user.role === 'admin' ? '/admin' : user.role === 'ngo' ? '/ngo' : user.role === 'ngo_volunteer' ? '/volunteer' : '/dashboard';
      navigate(home);
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Registration failed",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="bg-cream-dark border-b-2 border-primary py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs uppercase tracking-widest text-gray-500">
            {t('brand.subtitle')}
          </span>
          <span className="text-2xl md:text-3xl font-bold font-serif text-charcoal">
            {t('brand.name')}
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="h-24 bg-gradient-to-r from-primary via-primary-light to-charcoal mb-6 flex items-center justify-center">
            <p className="text-white font-serif text-xl italic">
              {t('authExtra.joinCampaignQuote')}
            </p>
          </div>

          <div className="card p-8">
            <h2 className="section-title mb-1">{t('auth.createAccount')}</h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">
              {t('auth.joinNetwork')}
            </p>

            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 px-3 py-2 text-sm mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('auth.fullName')}
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder={t('authExtra.namePlaceholder')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('auth.emailAddress')}
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder={t('authExtra.emailPlaceholder')}
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('auth.password')}
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-field"
                  placeholder={t('auth.minChars')}
                  minLength={6}
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('auth.accountType')}
                </label>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="user">{t('auth.refugeeUser')}</option>
                  <option value="ngo">{t('auth.ngoRole')}</option>
                  <option value="ngo_volunteer">{t('auth.ngoVolunteerRole')}</option>
                  <option value="admin">{t('auth.administrator')}</option>
                </select>
              </div>
              {(form.role === "ngo" || form.role === "ngo_volunteer") && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                    {t('auth.organizationName')}
                  </label>
                  <input
                    name="organization"
                    value={form.organization}
                    onChange={handleChange}
                    className="input-field"
                    placeholder={t('auth.organizationPlaceholder')}
                  />
                </div>
              )}
              {form.role === "user" && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                    {t('authExtra.familyGroupSize')}
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    <input name="groupSize" type="number" min={1} value={form.groupSize} onChange={handleChange} className="input-field" placeholder={t('authExtra.total')} />
                    <input name="adults" type="number" min={0} value={form.adults} onChange={handleChange} className="input-field" placeholder={t('authExtra.adults')} />
                    <input name="children" type="number" min={0} value={form.children} onChange={handleChange} className="input-field" placeholder={t('authExtra.children')} />
                    <input name="elderly" type="number" min={0} value={form.elderly} onChange={handleChange} className="input-field" placeholder={t('authExtra.elderly')} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{t('authExtra.familyNote')}</p>
                </div>
              )}
              {(form.role === "ngo" || form.role === "ngo_volunteer") && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                    {t('authExtra.whatsappLabel')}
                  </label>
                  <input
                    name="whatsappNumber"
                    value={form.whatsappNumber}
                    onChange={handleChange}
                    className="input-field mb-2"
                    placeholder="+91XXXXXXXXXX"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                    <input type="checkbox" name="whatsappOptIn" checked={form.whatsappOptIn} onChange={handleChange} />
                    {t('authExtra.whatsappOptIn')}
                  </label>
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>{" "}
                    {t('auth.creatingAccount')}
                  </>
                ) : (
                  t('auth.joinCampaign')
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                {t('auth.alreadyRegistered')}{" "}
                <Link
                  to="/login"
                  className="text-primary font-bold hover:underline uppercase"
                >
                  {t('auth.signInLink')}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-charcoal text-gray-400 text-xs py-4 text-center">
        <p>
          {t('brand.name')} © 2026 |{" "}
          <span className="hover:text-white cursor-pointer">
            {t('brand.privacyPolicy')}
          </span>
        </p>
      </footer>
    </div>
  );
};

export default Register;
