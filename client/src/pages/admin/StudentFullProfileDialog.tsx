// client/src/pages/admin/StudentFullProfileDialog.tsx
import React from 'react';
import StudentDetailDrawer from '../../components/StudentDetailDrawer';

export interface StudentFullProfileDialogProps {
  open: boolean;
  studentId: string | null;
  onClose: () => void;
}

export const StudentFullProfileDialog: React.FC<StudentFullProfileDialogProps> = ({
  open,
  studentId,
  onClose
}) => {
  return <StudentDetailDrawer open={open} studentId={studentId} onClose={onClose} />;
};

export default StudentFullProfileDialog;
