import { describe, it, expect } from 'vitest';
import { groupCertificatesByProvider } from '@/components/CertificatesShowcase';
import type { Certificate } from '@/lib/neon/db';

describe('groupCertificatesByProvider', () => {
  it('groups multiple certificates from the same provider while keeping single issuers separate', () => {
    const certs: Certificate[] = [
      {
        id: 1,
        credential_id: 'INF-1',
        title: 'Programming using Java',
        provider: 'Infosys Springboard',
        issue_date: 'June 2025',
        url: 'https://example.com/1',
      },
      {
        id: 2,
        credential_id: 'INF-2',
        title: 'Data Structures and Algorithms using Java',
        provider: ' infosys springboard ',
        issue_date: 'June 2025',
        url: 'https://example.com/2',
      },
      {
        id: 3,
        credential_id: 'ORA-1',
        title: 'OCI Data Science Professional',
        provider: 'Oracle University',
        issue_date: '2025',
        url: 'https://example.com/3',
      },
    ];

    const groups = groupCertificatesByProvider(certs);
    expect(groups).toHaveLength(2);
    expect(groups[0].provider).toBe('Infosys Springboard');
    expect(groups[0].certificates).toHaveLength(2);
    expect(groups[1].provider).toBe('Oracle University');
    expect(groups[1].certificates).toHaveLength(1);
  });
});
