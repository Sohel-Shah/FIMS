// client/src/components/idcard/IDCardFront.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import type { IDCardPersonData } from './types';

interface IDCardFrontProps {
  person: IDCardPersonData;
  scale?: number;
}

export const IDCardFront: React.FC<IDCardFrontProps> = ({ person, scale = 1 }) => {
  const cleanPhotoUrl = (url?: string) => {
    if (!url) return undefined;
    const clean = url.replace(/\\/g, '/');
    if (clean.startsWith('http') || clean.startsWith('data:')) return clean;
    return clean.startsWith('/') ? clean : `/${clean}`;
  };

  const photoSrc = cleanPhotoUrl(person.photoUrl);

  return (
    <Box
      className="id-card-front id-card-page"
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
      {/* ─── SOLID DARK BLUE HEADER BANNER ─── */}
      <Box
        sx={{
          bgcolor: '#14295e',
          color: '#ffffff',
          height: '18.2mm',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          px: '2mm',
          py: '1.2mm',
          boxSizing: 'border-box',
          borderBottom: '1.4px solid #ffffff',
          position: 'relative',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact'
        }}
      >
        {/* Left Crest Logo Badge */}
        <Box
          sx={{
            width: '13.2mm',
            height: '15.4mm',
            bgcolor: '#ffffff',
            borderRadius: '1.2mm',
            border: '1px solid rgba(255,255,255,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: '0.4mm',
            boxSizing: 'border-box',
            flexShrink: 0
          }}
        >
          <Box
            component="img"
            src="/coep-logo-official.png"
            alt="COEP Crest"
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              display: 'block',
              imageRendering: 'high-quality'
            }}
          />
        </Box>

        {/* Center Institutional Typography */}
        <Box
          sx={{
            flexGrow: 1,
            textAlign: 'center',
            pl: '1.2mm',
            pr: '0.5mm',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <Typography
            sx={{
              fontSize: '7.4pt',
              fontWeight: 900,
              letterSpacing: '0.1px',
              lineHeight: 1.15,
              textTransform: 'uppercase',
              color: '#ffffff'
            }}
          >
            COEP TECHNOLOGICAL UNIVERSITY
          </Typography>

          <Typography
            sx={{
              fontSize: '5.1pt',
              fontWeight: 600,
              lineHeight: 1.15,
              color: 'rgba(255,255,255,0.95)',
              mt: '0.2mm'
            }}
          >
            A Unitary Public University of Government of Maharashtra
          </Typography>

          <Typography
            sx={{
              fontSize: '4.8pt',
              fontWeight: 500,
              lineHeight: 1.15,
              color: 'rgba(255,255,255,0.9)'
            }}
          >
            (Formerly College of Engineering Pune)
          </Typography>

          <Typography
            sx={{
              fontSize: '4.7pt',
              fontWeight: 500,
              lineHeight: 1.15,
              color: 'rgba(255,255,255,0.88)'
            }}
          >
            Shivajinagar, Pune 411005
          </Typography>
        </Box>
      </Box>

      {/* ─── BODY CONTENT AREA ─── */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          px: '3mm',
          pt: '2.5mm',
          pb: '1.5mm',
          position: 'relative',
          boxSizing: 'border-box'
        }}
      >
        {/* Left Side: Photo Frame */}
        <Box
          sx={{
            width: '21.5mm',
            height: '27.5mm',
            border: '1.2px solid #111827',
            bgcolor: '#f1f5f9',
            flexShrink: 0,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mr: '3mm',
            boxSizing: 'border-box'
          }}
        >
          {photoSrc ? (
            <Box
              component="img"
              src={photoSrc}
              alt={person.name}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block'
              }}
            />
          ) : (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#e2e8f0',
                color: '#64748b'
              }}
            >
              <Typography sx={{ fontSize: '11pt', fontWeight: 800 }}>
                {person.name ? person.name.charAt(0).toUpperCase() : 'U'}
              </Typography>
              <Typography sx={{ fontSize: '4.5pt', fontWeight: 600 }}>PHOTO</Typography>
            </Box>
          )}
        </Box>

        {/* Right Side: Details Block */}
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            gap: '1.4mm',
            pt: '0.4mm'
          }}
        >
          {/* Name */}
          <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '8.4pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.18,
                mr: '1.2mm'
              }}
            >
              Name:
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '8.4pt',
                fontWeight: 700,
                color: '#111827',
                lineHeight: 1.18
              }}
            >
              {person.name}
            </Typography>
          </Box>

          {/* MIS No. */}
          <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '8.2pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.18,
                mr: '1.2mm'
              }}
            >
              MIS No.:
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '8.2pt',
                fontWeight: 700,
                color: '#111827',
                lineHeight: 1.18
              }}
            >
              {person.idNumber}
            </Typography>
          </Box>

          {/* Post / Role */}
          <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '7.8pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.18,
                mr: '1.2mm'
              }}
            >
              Post :
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '7.8pt',
                fontWeight: 600,
                color: '#111827',
                lineHeight: 1.18
              }}
            >
              {person.roleLabel}
            </Typography>
          </Box>

          {/* Department */}
          <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
            <Typography
              component="span"
              sx={{
                fontSize: '7.8pt',
                fontWeight: 800,
                color: '#000000',
                lineHeight: 1.18,
                mr: '1.2mm'
              }}
            >
              Department :
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: '7.8pt',
                fontWeight: 600,
                color: '#111827',
                lineHeight: 1.18
              }}
            >
              {person.department}
            </Typography>
          </Box>
        </Box>

        {/* Bottom Right: Digital Signature & Authorised Signatory */}
        <Box
          sx={{
            position: 'absolute',
            bottom: '1.2mm',
            right: '3.5mm',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            width: '24mm'
          }}
        >
          <Box
            component="img"
            src="/authorised-signatory.svg"
            alt="Signature"
            sx={{
              width: '20mm',
              height: '6.5mm',
              objectFit: 'contain',
              display: 'block',
              mb: '-0.3mm'
            }}
          />
          <Typography
            sx={{
              fontSize: '4.6pt',
              fontWeight: 700,
              color: '#111827',
              lineHeight: 1,
              letterSpacing: '0.1px',
              textAlign: 'center',
              whiteSpace: 'nowrap'
            }}
          >
            Authorised Signatory
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default IDCardFront;
