'use client';

import EntityManager from '@/components/admin/EntityManager';

export default function AdminTeachersPage() {
  return (
    <EntityManager
      table="teachers"
      title="Faculty"
      description="Principal, Vice Principal, teachers and staff — shown on the Faculty page. Naam ke saamne wale handle ko drag karke sequence badlein."
      orderBy="sort_order"
      defaults={{ is_active: true, sort_order: 0 }}
      fields={[
        { key: 'name', label: 'Name', type: 'text' },
        { key: 'role', label: 'Role', type: 'text', placeholder: 'Principal / PGT Hindi / TGT Maths', hindiKey: 'role_hi', hindiLabel: 'Role (Hindi)' },
        { key: 'subject', label: 'Subject', type: 'text', hindiKey: 'subject_hi', hindiLabel: 'Subject (Hindi)' },
        { key: 'qualification', label: 'Qualification', type: 'text', placeholder: 'M.A., B.Ed.', hindiKey: 'qualification_hi', hindiLabel: 'Qualification (Hindi)' },
        { key: 'email', label: 'Email (optional)', type: 'text' },
        { key: 'sort_order', label: 'Order (1 = sabse pehle)', type: 'number' },
        { key: 'is_active', label: 'Show on website (Active)', type: 'checkbox' },
        { key: 'photo_url', label: 'Photo', type: 'image' },
      ]}
      listLabel={(r) => String(r.name || 'Unnamed')}
      listSub={(r) =>
        [r.role, r.subject].filter(Boolean).join(' • ')
      }
    />
  );
}
