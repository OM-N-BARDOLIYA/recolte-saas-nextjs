import React from 'react';
import { getAdmins } from '@/lib/data/recolteData';
import { getAdminSession } from '@/lib/auth';
import { SettingsClient } from './SettingsClient';

export default async function AdminSettingsPage() {
  const [adminList, session] = await Promise.all([
    getAdmins(),
    getAdminSession(),
  ]);

  const currentAdmin = session
    ? adminList.find((a) => String(a.id) === String(session.id)) || adminList[0]
    : adminList[0];

  return (
    <SettingsClient
      currentAdmin={currentAdmin}
      adminList={adminList}
    />
  );
}
