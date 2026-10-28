// client/src/components/idcard/IDCardGenerator.tsx
import React, { useState } from 'react';
import { Button, IconButton, Tooltip } from '@mui/material';
import { Badge as BadgeIcon } from '@mui/icons-material';
import { IDCardModal } from './IDCardModal';
import { type IDCardRole } from './types';

export interface IDCardGeneratorProps {
  person: any;
  role?: IDCardRole;
  open?: boolean;
  onClose?: () => void;
  triggerButton?: boolean;
  buttonText?: string;
  variant?: 'contained' | 'outlined' | 'text' | 'icon';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'info' | 'inherit';
  sx?: any;
}

export const IDCardGenerator: React.FC<IDCardGeneratorProps> = ({
  person,
  role = 'student',
  open: controlledOpen,
  onClose: controlledOnClose,
  triggerButton = false,
  buttonText = 'Generate & Print ID Card',
  variant = 'outlined',
  size = 'small',
  color = 'primary',
  sx
}) => {
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const isModalOpen = isControlled ? controlledOpen : internalOpen;

  const handleOpen = () => {
    if (!isControlled) {
      setInternalOpen(true);
    }
  };

  const handleClose = () => {
    if (isControlled && controlledOnClose) {
      controlledOnClose();
    } else {
      setInternalOpen(false);
    }
  };

  return (
    <>
      {triggerButton && (
        variant === 'icon' ? (
          <Tooltip title={buttonText}>
            <IconButton
              size={size}
              color={color}
              onClick={handleOpen}
              sx={sx}
            >
              <BadgeIcon fontSize={size === 'small' ? 'small' : 'medium'} />
            </IconButton>
          </Tooltip>
        ) : (
          <Button
            size={size}
            variant={variant}
            color={color}
            startIcon={<BadgeIcon fontSize="small" />}
            onClick={handleOpen}
            sx={{ textTransform: 'none', fontWeight: 600, ...sx }}
          >
            {buttonText}
          </Button>
        )
      )}

      {isModalOpen && (
        <IDCardModal
          open={isModalOpen}
          onClose={handleClose}
          person={person}
          role={role}
        />
      )}
    </>
  );
};

export default IDCardGenerator;
