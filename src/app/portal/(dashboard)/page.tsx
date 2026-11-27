import React from 'react';
import { getCustomerSession } from '@/lib/auth';
import { getCustomerById } from '@/lib/data/recolteData';
import { redirect } from 'next/navigation';
import { PortalClient } from './PortalClient';

export default async function CustomerPortalPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect('/portal/login');
  }

  const dossier = await getCustomerById(Number(session.id));
  if (!dossier) {
    redirect('/portal/login');
  }

  return (
    <PortalClient
      customer={dossier.customer}
      purchases={dossier.purchases}
    />
  );
}
