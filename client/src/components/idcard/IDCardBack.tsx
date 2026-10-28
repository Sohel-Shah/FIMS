// client/src/components/idcard/IDCardBack.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import type { IDCardPersonData } from './types';

interface IDCardBackProps {
  person: IDCardPersonData;
  scale?: number;
}

export const IDCardBack: React.FC<IDCardBackProps> = ({ person, scale = 1 }) => {
  return (
    <Box
      className="id-card-back id-card-page"
      sx={{
        width: '85.6mm',
        height: '53.98mm',
        borderRadius: '3mm',
        bgcolor: '#ffffff',
        overflow: 'hidden',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxShadow: scale !== 1 ? 'none' : '0 4px 20px rgba(0,0,0,0.12)',
        border: '1px solid #d1d5db',
        fontFamily: "'Arial', 'Helvetica Neue', sans-serif",
        color: '#111827',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
        transformOrigin: 'top left',
        '@media print': {
          border: 'none !important',
          boxShadow: 'none !important',
          borderRadius: '3mm !important',
          pageBreakAfter: 'always',
          breakAfter: 'page'
        }
      }}
    >
      {/* ─── TOP DETAILS BLOCK ─── */}
      <Box
        sx={{
          flexGrow: 1,
          px: '3.5mm',
          pt: '2.8mm',
          pb: '1.5mm',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '1.2mm',
          boxSizing: 'border-box'
        }}
      >
        {/* Permanent Address */}
        <Box>
          <Typography
            sx={{
              fontSize: '7.1pt',
              fontWeight: 800,
              color: '#000000',
              lineHeight: 1.15
            }}
          >
            Permanent Address :
          </Typography>
          <Typography
            sx={{
              fontSize: '6.2pt',
              fontWeight: 500,
              color: '#111827',
              lineHeight: 1.22,
              mt: '0.4mm'
            }}
          >
            {person.address || 'COEP Technological University, Shivajinagar, Pune 411005, Maharashtra.'}
          </Typography>
        </Box>

        {/* Identification Mark */}
        <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
          <Typography
            component="span"
            sx={{
              fontSize: '7.1pt',
              fontWeight: 800,
              color: '#000000',
              lineHeight: 1.15,
              mr: '1.2mm'
            }}
          >
            Identification Mark:-
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: '6.5pt',
              fontWeight: 500,
              color: '#111827',
              lineHeight: 1.15
            }}
          >
            {person.identificationMark || '-'}
          </Typography>
        </Box>

        {/* Date of Birth & Blood Group */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', pr: '3mm' }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '7.1pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.15,
                mr: '1.2mm'
              }}
            >
              Date of Birth :
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '6.8pt',
                fontWeight: 600,
                color: '#111827',
                lineHeight: 1.15
              }}
            >
              {person.dob || '—'}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '7.1pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.15,
                mr: '1.2mm'
              }}
            >
              Blood Group :
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '6.8pt',
                fontWeight: 700,
                color: '#111827',
                lineHeight: 1.15
              }}
            >
              {person.bloodGroup || '—'}
            </Typography>
          </Box>
        </Box>

        {/* Contact Number */}
        <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
          <Typography
            component="span"
            sx={{
              fontSize: '7.1pt',
              fontWeight: 800,
              color: '#000000',
              lineHeight: 1.15,
              mr: '1.2mm'
            }}
          >
            Contact Number:
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: '6.8pt',
              fontWeight: 600,
              color: '#111827',
              lineHeight: 1.15
            }}
          >
            {person.contactNo || '—'}
          </Typography>
        </Box>

        {/* Email ID */}
        <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
          <Typography
            component="span"
            sx={{
              fontSize: '7.1pt',
              fontWeight: 800,
              color: '#000000',
              lineHeight: 1.15,
              mr: '1.2mm'
            }}
          >
            Email ID :
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: '6.6pt',
              fontWeight: 600,
              color: '#111827',
              lineHeight: 1.15
            }}
          >
            {person.email || '—'}
          </Typography>
        </Box>

        {/* Emergency Contact Number */}
        <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
          <Typography
            component="span"
            sx={{
              fontSize: '7.1pt',
              fontWeight: 800,
              color: '#000000',
              lineHeight: 1.15,
              mr: '1.2mm'
            }}
          >
            Emergency Contact Number :
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: '6.8pt',
              fontWeight: 600,
              color: '#111827',
              lineHeight: 1.15
            }}
          >
            {person.emergencyContact || '—'}
          </Typography>
        </Box>
      </Box>

      {/* ─── SOLID DARK BLUE INSTRUCTIONS FOOTER BANNER ─── */}
      <Box
        sx={{
          bgcolor: '#14295e',
          color: '#ffffff',
          height: '20.2mm',
          width: '100%',
          px: '3mm',
          py: '1.5mm',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact'
        }}
      >
        <Typography
          sx={{
            fontSize: '5.8pt',
            fontWeight: 800,
            textDecoration: 'underline',
            letterSpacing: '0.25px',
            lineHeight: 1.1,
            color: '#ffffff',
            mb: '0.8mm'
          }}
        >
          INSTRUCTIONS
        </Typography>

        <Typography
          sx={{
            fontSize: '4.6pt',
            fontWeight: 500,
            lineHeight: 1.26,
            color: 'rgba(255,255,255,0.95)'
          }}
        >
          • This ID Card is the property of COEP Tech University.
        </Typography>

        <Typography
          sx={{
            fontSize: '4.6pt',
            fontWeight: 500,
            lineHeight: 1.26,
            color: 'rgba(255,255,255,0.95)'
          }}
        >
          • In case of misuse of this card, Legal action will be taken.
        </Typography>

        <Typography
          sx={{
            fontSize: '4.6pt',
            fontWeight: 500,
            lineHeight: 1.26,
            color: 'rgba(255,255,255,0.95)'
          }}
        >
          • The ID Card must be returned to the establishment section upon completion of the tenure.
        </Typography>

        <Typography
          sx={{
            fontSize: '4.5pt',
            fontWeight: 500,
            lineHeight: 1.24,
            color: 'rgba(255,255,255,0.92)'
          }}
        >
          • If this card is lost or found, please inform or return it to Establishment Office, COEP Tech University, Shivajinagar, Pune - 05 or email on poonam.office@coeptech.ac.in or contact on 020 - 2550 7009.
        </Typography>
      </Box>
    </Box>
  );
};

export default IDCardBack;
