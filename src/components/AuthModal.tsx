import { FormEvent, useState } from 'react';
import { Briefcase, Compass, Database, Lock, Shield, User, X } from 'lucide-react';
import { ServerStatus } from '../data/api';
import { useLanguage } from '../data/LanguageContext';
import { UserAccount, UserRole } from '../data/store';

interface AuthModalProps {
  open: boolean;
  users: UserAccount[];
  serverStatus: ServerStatus;
  onClose: () => void;
  onLogin: (user: UserAccount) => void;
  onRegister: (input: {
    name: string;
    email: string;
    phone: string;
    role: 'guest' | 'partner';
    organization?: string;
  }) => UserAccount;
  onRemoteLogin: (identifier: string, password: string) => Promise<UserAccount>;
  onRemoteRegister: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'guest' | 'partner';
    organization?: string;
  }) => Promise<UserAccount>;
  onSetupMysql: (input: {
    dbHost: string;
    dbPort: string;
    dbName: string;
    dbUser: string;
    dbPass: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
  }) => Promise<UserAccount>;
  onClaimAdmin: (input: {
    adminName: string;
    adminEmail: string;
    adminPassword: string;
  }) => Promise<UserAccount>;
}

export function AuthModal({
  open,
  users,
  serverStatus,
  onClose,
  onLogin,
  onRegister,
  onRemoteLogin,
  onRemoteRegister,
  onSetupMysql,
  onClaimAdmin,
}: AuthModalProps) {
  const { ui } = useLanguage();
  const isMysql = serverStatus.mode === 'mysql';
  const needsInstall = isMysql && !serverStatus.configured;
  const needsClaimAdmin = isMysql && serverStatus.configured && !serverStatus.hasAdminPassword;

  const [mode, setMode] = useState<'login' | 'register' | 'claim'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'guest' | 'partner'>('guest');
  const [regOrg, setRegOrg] = useState('');

  // cPanel MySQL first-run setup fields
  const [dbHost, setDbHost] = useState('localhost');
  const [dbName, setDbName] = useState('');
  const [dbUser, setDbUser] = useState('');
  const [dbPass, setDbPass] = useState('');
  const [adminName, setAdminName] = useState('Admin Travelerspapua');
  const [adminEmail, setAdminEmail] = useState('admin@travelerspapua.com');
  const [adminPassword, setAdminPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!dbName.trim() || !dbUser.trim() || !adminEmail.trim() || adminPassword.length < 6) {
      setErrorMsg(ui.authModal.errPassword);
      return;
    }
    setSubmitting(true);
    try {
      const user = await onSetupMysql({
        dbHost: dbHost.trim() || 'localhost',
        dbPort: '3306',
        dbName: dbName.trim(),
        dbUser: dbUser.trim(),
        dbPass,
        adminName: adminName.trim() || 'Admin Travelerspapua',
        adminEmail: adminEmail.trim(),
        adminPassword,
      });
      setAdminPassword('');
      setDbPass('');
      onLogin(user);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Setup MySQL gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!adminEmail.trim() || adminPassword.length < 6) {
      setErrorMsg(ui.authModal.errPassword);
      return;
    }
    setSubmitting(true);
    try {
      const user = await onClaimAdmin({
        adminName: adminName.trim() || 'Admin Travelerspapua',
        adminEmail: adminEmail.trim(),
        adminPassword,
      });
      setAdminPassword('');
      onLogin(user);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Aktivasi admin gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const q = identifier.trim().toLowerCase();
    if (!q) {
      setErrorMsg(ui.authModal.errIdentifier);
      return;
    }

    if (isMysql) {
      if (!password) {
        setErrorMsg(ui.authModal.errPassword);
        return;
      }
      setSubmitting(true);
      try {
        const user = await onRemoteLogin(identifier.trim(), password);
        setPassword('');
        onLogin(user);
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : ui.authModal.errNotFound);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const found = users.find(
      (u) =>
        u.email.toLowerCase() === q ||
        u.phone.replace(/\D/g, '') === q.replace(/\D/g, '')
    );
    if (!found) {
      setErrorMsg(ui.authModal.errNotFound);
      return;
    }
    onLogin(found);
    onClose();
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!regName.trim() || (!regEmail.trim() && !regPhone.trim())) {
      setErrorMsg(ui.authModal.errRegisterFields);
      return;
    }

    if (isMysql) {
      if (regPassword.length < 6) {
        setErrorMsg(ui.authModal.errPassword);
        return;
      }
      setSubmitting(true);
      try {
        const created = await onRemoteRegister({
          name: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          password: regPassword,
          role: regRole,
          organization: regRole === 'partner' ? regOrg.trim() || ui.authModal.partnerType : undefined,
        });
        setRegPassword('');
        onLogin(created);
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : ui.authModal.errRegisterFields);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const created = onRegister({
      name: regName.trim(),
      email: regEmail.trim() || `${regPhone.replace(/\D/g, '')}@tamu.travelerspapua.com`,
      phone: regPhone.trim() || '+62 812 0000 0000',
      role: regRole,
      organization: regRole === 'partner' ? regOrg.trim() || ui.authModal.partnerType : undefined,
    });
    onLogin(created);
    onClose();
  };

  const demoRoles: { role: UserRole; label: string; desc: string; icon: typeof User }[] = [
    { role: 'admin', label: ui.authModal.roles.admin.label, desc: ui.authModal.roles.admin.desc, icon: Shield },
    { role: 'guest', label: ui.authModal.roles.guest.label, desc: ui.authModal.roles.guest.desc, icon: User },
    { role: 'partner', label: ui.authModal.roles.partner.label, desc: ui.authModal.roles.partner.desc, icon: Briefcase },
    { role: 'operator', label: ui.authModal.roles.operator.label, desc: ui.authModal.roles.operator.desc, icon: Compass },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-gutter-md bg-dark-surface/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl bg-dark-surface-container border border-dark-outline-variant/70 p-4 sm:p-gutter-lg flex flex-col gap-4">
        <button
          type="button"
          onClick={onClose}
          aria-label={ui.authModal.closeLabel}
          className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex flex-col gap-1 pr-8">
          {isMysql && (
            <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-primary font-mono text-label-sm mb-1">
              <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {needsInstall ? ui.authModal.mysqlSetupBadge : ui.authModal.mysqlConnectedBadge}
              </span>
            </div>
          )}
          <h2 id="auth-modal-title" className="font-headline text-headline-sm text-dark-on-surface">
            {needsInstall ? ui.authModal.mysqlSetupTitle : ui.authModal.title}
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            {needsInstall ? ui.authModal.mysqlSetupDesc : ui.authModal.subtitle}
          </p>
          {serverStatus.dbError && (
            <p className="font-body text-body-sm text-dark-error pt-1">{serverStatus.dbError}</p>
          )}
        </div>

        {/* ONE-TIME CPANEL MYSQL SETUP WIZARD */}
        {needsInstall ? (
          <form onSubmit={handleSetupSubmit} className="flex flex-col gap-gutter-sm" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.dbHostLabel}
                </span>
                <input
                  type="text"
                  value={dbHost}
                  onChange={(e) => setDbHost(e.target.value)}
                  placeholder="localhost"
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.dbNameLabel}
                </span>
                <input
                  type="text"
                  value={dbName}
                  onChange={(e) => setDbName(e.target.value)}
                  placeholder="cpaneluser_travelerspapua"
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-body-sm text-dark-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.dbUserLabel}
                </span>
                <input
                  type="text"
                  value={dbUser}
                  onChange={(e) => setDbUser(e.target.value)}
                  placeholder="cpaneluser_db"
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.dbPassLabel}
                </span>
                <input
                  type="password"
                  value={dbPass}
                  onChange={(e) => setDbPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface"
                />
              </label>
            </div>

            <div className="border-t border-dark-outline-variant/40 pt-gutter-sm grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.adminEmailLabel}
                </span>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.adminPassLabel}
                </span>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder={ui.authModal.passwordPlaceholder}
                  className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-dark-on-surface"
                />
              </label>
            </div>

            {errorMsg && <p className="font-body text-body-sm text-dark-error">{errorMsg}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer disabled:opacity-50"
            >
              {ui.authModal.setupSubmitBtn}
            </button>
          </form>
        ) : (
          <>
            {/* Mode Tabs */}
            <div className="flex items-center gap-2 p-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant/60">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`flex-1 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-accent text-on-accent'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {ui.authModal.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                }}
                className={`flex-1 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-accent text-on-accent'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {ui.authModal.registerTab}
              </button>
              {needsClaimAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('claim');
                    setErrorMsg(null);
                  }}
                  className={`flex-1 py-2 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                    mode === 'claim'
                      ? 'bg-dark-primary text-dark-on-primary'
                      : 'text-dark-primary hover:bg-dark-surface-container'
                  }`}
                >
                  Admin Setup
                </button>
              )}
            </div>

            {needsClaimAdmin && mode === 'claim' ? (
              <form onSubmit={handleClaimSubmit} className="flex flex-col gap-gutter-sm" noValidate>
                <p className="font-body text-body-sm text-dark-primary">
                  {ui.authModal.claimAdminDesc}
                </p>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.authModal.fullNameLabel}
                  </span>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.authModal.adminEmailLabel}
                  </span>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.authModal.adminPassLabel}
                  </span>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder={ui.authModal.passwordPlaceholder}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface"
                  />
                </label>
                {errorMsg && <p className="font-body text-body-sm text-dark-error">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-full bg-dark-primary text-dark-on-primary font-label text-label-lg cursor-pointer disabled:opacity-50"
                >
                  {ui.authModal.claimAdminBtn}
                </button>
              </form>
            ) : mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-sm" noValidate>
                {needsClaimAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('claim');
                      setErrorMsg(null);
                    }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-dark-surface-container-low border border-dark-primary/50 text-left text-body-sm text-dark-primary cursor-pointer"
                  >
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ui.authModal.claimAdminTitle}</span>
                  </button>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.authModal.identifierLabel}
                  </span>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={ui.authModal.identifierPlaceholder}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                  />
                </label>

                {isMysql && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.authModal.passwordLabel}
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={ui.authModal.passwordPlaceholder}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                )}

                {errorMsg && <p className="font-body text-body-sm text-dark-error">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer disabled:opacity-50"
                >
                  {ui.authModal.loginBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-gutter-sm" noValidate>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('guest')}
                    className={`flex-1 py-2 px-3 rounded-full border font-label text-label-sm cursor-pointer ${
                      regRole === 'guest'
                        ? 'bg-dark-primary text-dark-on-primary border-dark-primary'
                        : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface-variant'
                    }`}
                  >
                    {ui.authModal.guestType}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('partner')}
                    className={`flex-1 py-2 px-3 rounded-full border font-label text-label-sm cursor-pointer ${
                      regRole === 'partner'
                        ? 'bg-dark-primary text-dark-on-primary border-dark-primary'
                        : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface-variant'
                    }`}
                  >
                    {ui.authModal.partnerType}
                  </button>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-dark-on-surface-variant">
                    {ui.authModal.fullNameLabel}
                  </span>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={ui.authModal.fullNamePlaceholder}
                    className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.authModal.emailLabel}
                    </span>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.authModal.phoneLabel}
                    </span>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+62 812-xxxx-xxxx"
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                </div>

                {isMysql && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.authModal.passwordLabel}
                    </span>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={ui.authModal.passwordPlaceholder}
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                )}

                {regRole === 'partner' && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {ui.authModal.agencyLabel}
                    </span>
                    <input
                      type="text"
                      value={regOrg}
                      onChange={(e) => setRegOrg(e.target.value)}
                      placeholder="PT Wisata Papua Nusantara"
                      className="w-full rounded-full bg-dark-surface-container-low border border-dark-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-dark-on-surface focus:outline-none focus:border-dark-primary"
                    />
                  </label>
                )}

                {errorMsg && <p className="font-body text-body-sm text-dark-error">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-full bg-accent text-on-accent font-label text-label-lg hover:bg-dark-secondary transition-colors cursor-pointer disabled:opacity-50"
                >
                  {ui.authModal.registerBtn}
                </button>
              </form>
            )}

            {/* Quick Role Switcher ONLY in local offline preview mode */}
            {!isMysql && (
              <div className="border-t border-dark-outline-variant/40 pt-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {ui.authModal.quickAccessTitle}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {demoRoles.map((item) => {
                    const Icon = item.icon;
                    const matchedUser = users.find((u) => u.role === item.role);
                    if (!matchedUser) return null;
                    return (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => {
                          onLogin(matchedUser);
                          onClose();
                        }}
                        className="flex items-start gap-3 p-3 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant/60 hover:border-dark-primary text-left transition-colors cursor-pointer"
                      >
                        <Icon className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="flex flex-col">
                          <span className="font-label text-label-sm text-dark-on-surface">
                            {item.label}
                          </span>
                          <span className="font-body text-body-sm text-dark-on-surface-variant">
                            {item.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
