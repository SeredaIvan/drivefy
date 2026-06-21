'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, App, Drawer } from 'antd';
import { MenuOutlined } from '@ant-design/icons';

import { WorkspaceSidebar } from '@/components/workspace/WorkspaceSidebar';
import { PermissionProvider } from '@/common/permissions';

/**
 * Client chrome for the workspace (Ant Design providers, responsive sidebar /
 * drawer). Route-level access is enforced on the server in `layout.tsx`, which
 * also passes the JWT `role` down — `PermissionProvider` exposes it so every
 * permission check inside the workspace resolves the same role on the server and
 * on the first client render (no hydration mismatch).
 */
export const WorkspaceShell: React.FC<{ role: string | null; children: React.ReactNode }> = ({
  role,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <PermissionProvider role={role}>
      <AntdRegistry>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#F97316', // brand-accent
              colorSuccess: '#10B981',
              colorWarning: '#F59E0B', // brand-accent-two
              colorError: '#EF4444', // brand-warn
              borderRadius: 12,
              fontFamily: 'inherit',
            },
            components: {
              Button: {
                borderRadius: 8,
                fontWeight: 600,
              },
              Card: {
                borderRadius: 12,
              },
              Table: {
                borderRadius: 12,
              },
              Modal: {
                borderRadiusLG: 20,
              },
            },
          }}
        >
          <App>
            <div className="h-screen bg-brand-light-gray flex overflow-hidden">
              {/* Desktop sidebar — unchanged appearance at lg+ */}
              <aside className="hidden lg:flex w-72 bg-brand-navy text-white flex-col shadow-xl z-20">
                <WorkspaceSidebar />
              </aside>

              {/* Mobile slide-in drawer */}
              <Drawer
                placement="left"
                open={mobileNavOpen}
                onClose={() => setMobileNavOpen(false)}
                size={288}
                closable={false}
                styles={{ body: { padding: 0, background: '#0B1B3F' } }}
                className="lg:hidden"
              >
                <div className="h-full bg-brand-navy text-white">
                  <WorkspaceSidebar onNavigate={() => setMobileNavOpen(false)} />
                </div>
              </Drawer>

              {/* Main Content */}
              <main className="flex-1 overflow-y-auto bg-[#F8F9FB] relative">
                {/* Mobile top bar with hamburger */}
                <div className="lg:hidden sticky top-0 z-30 flex items-center gap-3 bg-brand-navy text-white px-4 h-14 shadow-md">
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(true)}
                    aria-label="Відкрити меню"
                    className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <MenuOutlined />
                  </button>
                  <Image
                    src="/logo_accent.svg"
                    alt="Drivefy"
                    width={32}
                    height={20}
                    style={{ height: 'auto' }}
                  />
                  <span className="font-bold tracking-tight">Workspace</span>
                </div>

                <div className="p-4 lg:p-8 max-w-[1600px] mx-auto">{children}</div>
              </main>
            </div>
          </App>
        </ConfigProvider>
      </AntdRegistry>
    </PermissionProvider>
  );
};
