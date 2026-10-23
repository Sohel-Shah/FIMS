import React, { useMemo } from 'react';
import { Box, Paper, Typography, Chip, Stack } from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Lightbulb as LightbulbIcon,
  MenuBook as MenuBookIcon,
  AccountBalance as AccountBalanceIcon,
  BusinessCenter as BusinessCenterIcon,
  EventNote as EventNoteIcon,
  School as SchoolIcon,
  WorkHistory as WorkHistoryIcon,
  CardMembership as CardMembershipIcon,
  EmojiEvents as EmojiEventsIcon,
  Computer as ComputerIcon,
  Handshake as HandshakeIcon,
  AssignmentTurnedIn as AssignmentTurnedInIcon,
  TrendingUp as TrendingUpIcon,
  CurrencyRupee as CurrencyRupeeIcon,
  Public as PublicIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  HourglassEmpty as HourglassEmptyIcon,
  VerifiedUser as VerifiedUserIcon
} from '@mui/icons-material';

interface MetricItem {
  label: string;
  value: string | number;
  subValue?: string;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
  chips?: { label: string; color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error' }[];
}

interface ReportSummaryMetricsProps {
  reportType: string;
  filteredRows: any[];
  academicYear?: string;
}

export const ReportSummaryMetrics: React.FC<ReportSummaryMetricsProps> = ({
  reportType,
  filteredRows,
  academicYear = 'All Years'
}) => {
  const metrics = useMemo<MetricItem[]>(() => {
    const total = filteredRows.length;

    switch (reportType) {
      case 'patents': {
        const granted = filteredRows.filter(r => /grant/i.test(String(r.status || ''))).length;
        const published = filteredRows.filter(r => /publish/i.test(String(r.status || ''))).length;
        const filed = filteredRows.filter(r => /file|pend/i.test(String(r.status || ''))).length;
        const national = filteredRows.filter(r => /nation|indian/i.test(String(r.patentType || ''))).length;
        const international = filteredRows.filter(r => /inter|uspto|pct|wipo/i.test(String(r.patentType || ''))).length;
        const design = filteredRows.filter(r => /design/i.test(String(r.patentType || ''))).length;
        const utility = filteredRows.filter(r => /util/i.test(String(r.patentType || ''))).length;

        return [
          {
            label: 'Total Patents & IPR',
            value: total,
            subValue: `${total} registered dossier items`,
            icon: <LightbulbIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [
              { label: `${national} National`, color: 'primary' },
              { label: `${international} Intl`, color: 'secondary' }
            ]
          },
          {
            label: 'Patents Granted',
            value: granted,
            subValue: total > 0 ? `${((granted / total) * 100).toFixed(0)}% Grant rate` : '0%',
            icon: <CheckCircleOutlineIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: `${granted} Awarded`, color: 'success' }]
          },
          {
            label: 'Published & Under Review',
            value: published,
            subValue: `${published} Official Gazettes`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: `${published} Published`, color: 'info' }]
          },
          {
            label: 'Filed / Pending Review',
            value: filed,
            subValue: `${filed} Active Applications`,
            icon: <HourglassEmptyIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [
              { label: `${design} Design`, color: 'default' },
              { label: `${utility} Utility`, color: 'default' }
            ]
          }
        ];
      }

      case 'publications': {
        const journals = filteredRows.filter(r => /journal/i.test(String(r.type || ''))).length;
        const conferences = filteredRows.filter(r => /conf/i.test(String(r.type || ''))).length;
        const indexed = filteredRows.filter(r => /sci|scopus|wos|web of science/i.test(String(r.indexing || ''))).length;
        const q1q2 = filteredRows.filter(r => /q1|q2/i.test(String(r.quartile || ''))).length;

        return [
          {
            label: 'Total Publications',
            value: total,
            subValue: `${total} peer-reviewed works`,
            icon: <MenuBookIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [
              { label: `${journals} Journals`, color: 'primary' },
              { label: `${conferences} Conferences`, color: 'secondary' }
            ]
          },
          {
            label: 'SCI / Scopus Indexed',
            value: indexed,
            subValue: total > 0 ? `${((indexed / total) * 100).toFixed(0)}% Indexed` : '0%',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'High Impact', color: 'success' }]
          },
          {
            label: 'Top Quartile (Q1 / Q2)',
            value: q1q2,
            subValue: `${q1q2} Leading tier papers`,
            icon: <TrendingUpIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Q1/Q2 Quartiles', color: 'info' }]
          },
          {
            label: 'Journal vs Conference',
            value: `${journals} : ${conferences}`,
            subValue: `${((journals / (total || 1)) * 100).toFixed(0)}% Journal share`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: `AY: ${academicYear}`, color: 'default' }]
          }
        ];
      }

      case 'projects': {
        const ongoing = filteredRows.filter(r => /ongoing/i.test(String(r.status || ''))).length;
        const completed = filteredRows.filter(r => /complete/i.test(String(r.status || ''))).length;

        // Sum amount
        let sumAmt = 0;
        filteredRows.forEach(r => {
          const raw = r.amountRaw !== undefined ? r.amountRaw : parseFloat(String(r.amount || '').replace(/[^0-9.]/g, ''));
          if (!isNaN(raw)) sumAmt += raw;
        });

        const agencies = new Set(filteredRows.map(r => r.fundingAgency).filter(a => a && a !== '—')).size;

        return [
          {
            label: 'Total Sponsored Projects',
            value: total,
            subValue: `${total} Research grants`,
            icon: <AccountBalanceIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [
              { label: `${ongoing} Ongoing`, color: 'warning' },
              { label: `${completed} Completed`, color: 'success' }
            ]
          },
          {
            label: 'Total Sanctioned Grants',
            value: sumAmt >= 10000000 ? `₹ ${(sumAmt / 10000000).toFixed(2)} Cr` : (sumAmt >= 100000 ? `₹ ${(sumAmt / 100000).toFixed(2)} Lakhs` : `₹ ${sumAmt.toLocaleString('en-IN')}`),
            subValue: `Exact: ₹ ${sumAmt.toLocaleString('en-IN')}`,
            icon: <CurrencyRupeeIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: 'Approved Funding', color: 'primary' }]
          },
          {
            label: 'Funding / Sponsoring Agencies',
            value: agencies,
            subValue: `${agencies} Distinct Organizations`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Extramural Sponsors', color: 'info' }]
          },
          {
            label: 'Completion Ratio',
            value: total > 0 ? `${((completed / total) * 100).toFixed(0)}%` : '0%',
            subValue: `${completed} of ${total} delivered`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: `${ongoing} Active`, color: 'warning' }]
          }
        ];
      }

      case 'consultancy': {
        let sumAmt = 0;
        filteredRows.forEach(r => {
          const raw = r.amountRaw !== undefined ? r.amountRaw : parseFloat(String(r.amount || '').replace(/[^0-9.]/g, ''));
          if (!isNaN(raw)) sumAmt += raw;
        });

        const active = filteredRows.filter(r => /ongoing|active/i.test(String(r.status || ''))).length;
        const completed = filteredRows.filter(r => /complete/i.test(String(r.status || ''))).length;
        const clients = new Set(filteredRows.map(r => r.client).filter(c => c && c !== '—')).size;

        return [
          {
            label: 'Consultancy Assignments',
            value: total,
            subValue: `${total} Industry projects`,
            icon: <BusinessCenterIcon sx={{ fontSize: 26, color: '#0284c7' }} />,
            color: '#0369a1',
            bgGradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
            chips: [
              { label: `${active} Active`, color: 'warning' },
              { label: `${completed} Completed`, color: 'success' }
            ]
          },
          {
            label: 'Total Revenue Generated',
            value: sumAmt >= 10000000 ? `₹ ${(sumAmt / 10000000).toFixed(2)} Cr` : (sumAmt >= 100000 ? `₹ ${(sumAmt / 100000).toFixed(2)} Lakhs` : `₹ ${sumAmt.toLocaleString('en-IN')}`),
            subValue: `Exact: ₹ ${sumAmt.toLocaleString('en-IN')}`,
            icon: <CurrencyRupeeIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Institutional IRG', color: 'success' }]
          },
          {
            label: 'Client Organizations',
            value: clients,
            subValue: `${clients} Corporate sponsors`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Industry Linkages', color: 'info' }]
          },
          {
            label: 'Active Engagement',
            value: `${active} Live`,
            subValue: `${completed} Historical contracts`,
            icon: <TrendingUpIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Industry Advisory', color: 'default' }]
          }
        ];
      }

      case 'events': {
        const attended = filteredRows.filter(r => /attended|participant/i.test(String(r.role || ''))).length;
        const organized = filteredRows.filter(r => /organi|coord|resource/i.test(String(r.role || ''))).length;
        let totalDays = 0;
        filteredRows.forEach(r => {
          const days = r.durationDaysRaw !== undefined ? r.durationDaysRaw : parseInt(String(r.duration || '').replace(/[^0-9]/g, ''), 10);
          if (!isNaN(days)) totalDays += days;
        });

        const organizers = new Set(filteredRows.map(r => r.organizer).filter(o => o && o !== '—')).size;

        return [
          {
            label: 'Training & FDP Programs',
            value: total,
            subValue: `${total} Professional development units`,
            icon: <EventNoteIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [
              { label: `${attended} Attended`, color: 'primary' },
              { label: `${organized} Organized`, color: 'secondary' }
            ]
          },
          {
            label: 'Cumulative Duration',
            value: `${totalDays} Days`,
            subValue: `Approx. ${(totalDays / 7).toFixed(1)} Weeks of training`,
            icon: <TrendingUpIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Contact Days', color: 'success' }]
          },
          {
            label: 'Organized / Coordinated',
            value: organized,
            subValue: `${organized} Led by faculty`,
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Organizer / Resource Person', color: 'info' }]
          },
          {
            label: 'Partner Host Bodies',
            value: organizers,
            subValue: `${organizers} Sponsoring institutes`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Academic & Industry', color: 'default' }]
          }
        ];
      }

      case 'thesis': {
        const phd = filteredRows.filter(r => /ph\.?d/i.test(String(r.level || ''))).length;
        const mtech = filteredRows.filter(r => /m\.?tech|pg|postgraduate/i.test(String(r.level || ''))).length;
        const btech = filteredRows.filter(r => /b\.?tech|ug|undergraduate/i.test(String(r.level || ''))).length;
        const completed = filteredRows.filter(r => /complete|award/i.test(String(r.status || ''))).length;
        const ongoing = filteredRows.filter(r => /ongoing/i.test(String(r.status || ''))).length;

        return [
          {
            label: 'Total Student Guidance',
            value: total,
            subValue: `${total} Supervised students`,
            icon: <SchoolIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [
              { label: `${phd} Ph.D.`, color: 'secondary' },
              { label: `${mtech} M.Tech`, color: 'primary' },
              { label: `${btech} B.Tech`, color: 'default' }
            ]
          },
          {
            label: 'Ph.D. Scholars',
            value: phd,
            subValue: `${phd} Doctoral candidates`,
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Doctoral Level', color: 'success' }]
          },
          {
            label: 'Degrees Awarded / Completed',
            value: completed,
            subValue: `${completed} Completed theses`,
            icon: <CheckCircleOutlineIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: `${ongoing} Ongoing`, color: 'warning' }]
          },
          {
            label: 'PG Supervision (M.Tech)',
            value: mtech,
            subValue: `${mtech} Master dissertations`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Postgraduate', color: 'default' }]
          }
        ];
      }

      case 'experience': {
        const academic = filteredRows.filter(r => /acad/i.test(String(r.roleType || ''))).length;
        const industry = filteredRows.filter(r => /ind/i.test(String(r.roleType || ''))).length;
        const current = filteredRows.filter(r => /present/i.test(String(r.endDate || ''))).length;
        const orgs = new Set(filteredRows.map(r => r.organization).filter(o => o && o !== '—')).size;

        return [
          {
            label: 'Total Appointments',
            value: total,
            subValue: `${total} Career appointments`,
            icon: <WorkHistoryIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [
              { label: `${academic} Academic`, color: 'primary' },
              { label: `${industry} Industry`, color: 'secondary' }
            ]
          },
          {
            label: 'Current Association',
            value: `${current} Active`,
            subValue: 'Currently held appointments',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Active Service', color: 'success' }]
          },
          {
            label: 'Institutions & Companies',
            value: orgs,
            subValue: `${orgs} Distinct organizations`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Experience Breadth', color: 'info' }]
          },
          {
            label: 'Industry Linkage',
            value: industry,
            subValue: `${industry} Industrial positions`,
            icon: <BusinessCenterIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Corporate Exposure', color: 'default' }]
          }
        ];
      }

      case 'memberships': {
        const life = filteredRows.filter(r => /life/i.test(String(r.grade || ''))).length;
        const intl = filteredRows.filter(r => /inter|intl|ieee|acm|asme/i.test(String(r.society || '') + String(r.membershipType || ''))).length;
        const societies = new Set(filteredRows.map(r => r.society).filter(s => s && s !== '—')).size;

        return [
          {
            label: 'Total Memberships',
            value: total,
            subValue: `${total} Technical memberships`,
            icon: <CardMembershipIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [
              { label: `${life} Life Members`, color: 'success' },
              { label: `${intl} International`, color: 'info' }
            ]
          },
          {
            label: 'Life Memberships',
            value: life,
            subValue: `${life} Permanent affiliations`,
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: 'Lifetime Standing', color: 'primary' }]
          },
          {
            label: 'International Societies',
            value: intl,
            subValue: 'IEEE, ASME, ACM, etc.',
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Global Bodies', color: 'secondary' }]
          },
          {
            label: 'Distinct Technical Bodies',
            value: societies,
            subValue: `${societies} Recognized societies`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Professional Bodies', color: 'default' }]
          }
        ];
      }

      case 'awards': {
        const intl = filteredRows.filter(r => /inter|intl/i.test(String(r.level || ''))).length;
        const national = filteredRows.filter(r => /nat/i.test(String(r.level || ''))).length;
        const stateLevel = filteredRows.filter(r => /state|univ/i.test(String(r.level || ''))).length;
        const agencies = new Set(filteredRows.map(r => r.agency).filter(a => a && a !== '—')).size;

        return [
          {
            label: 'Total Awards & Honors',
            value: total,
            subValue: `${total} Accolades received`,
            icon: <EmojiEventsIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [
              { label: `${intl} International`, color: 'secondary' },
              { label: `${national} National`, color: 'primary' }
            ]
          },
          {
            label: 'International Honors',
            value: intl,
            subValue: 'Global academic distinctions',
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'International Tier', color: 'info' }]
          },
          {
            label: 'National Recognitions',
            value: national,
            subValue: 'Government & National bodies',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'National Tier', color: 'success' }]
          },
          {
            label: 'Awarding Bodies',
            value: agencies,
            subValue: `${agencies} Distinct conferrers`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: `${stateLevel} State/Univ`, color: 'default' }]
          }
        ];
      }

      case 'moocs': {
        const developed = filteredRows.filter(r => /develop/i.test(String(r.type || ''))).length;
        const certified = filteredRows.filter(r => /certif/i.test(String(r.type || ''))).length;
        const platforms = new Set(filteredRows.map(r => r.platform).filter(p => p && p !== '—')).size;

        return [
          {
            label: 'Total MOOCs Records',
            value: total,
            subValue: `${total} Digital courses`,
            icon: <ComputerIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [
              { label: `${developed} Developed`, color: 'primary' },
              { label: `${certified} Certified`, color: 'success' }
            ]
          },
          {
            label: 'Courses Developed',
            value: developed,
            subValue: 'SWAYAM / NPTEL course creation',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Course Creator', color: 'success' }]
          },
          {
            label: 'Faculty Certifications',
            value: certified,
            subValue: 'Professional certifications earned',
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Certified Learner', color: 'info' }]
          },
          {
            label: 'E-Learning Platforms',
            value: platforms,
            subValue: 'SWAYAM, NPTEL, Coursera, etc.',
            icon: <PublicIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Platforms', color: 'default' }]
          }
        ];
      }

      case 'industry_collab': {
        const companies = new Set(filteredRows.map(r => r.companyName).filter(c => c && c !== '—')).size;

        return [
          {
            label: 'Industry Collaborations',
            value: total,
            subValue: `${total} Corporate linkages`,
            icon: <HandshakeIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: `${companies} Partners`, color: 'primary' }]
          },
          {
            label: 'Corporate Partners',
            value: companies,
            subValue: 'Industrial companies connected',
            icon: <BusinessCenterIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Industry Ties', color: 'success' }]
          },
          {
            label: 'Internships & Projects',
            value: total,
            subValue: 'Joint initiatives delivered',
            icon: <TrendingUpIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Collaborative Labs', color: 'info' }]
          },
          {
            label: 'Accreditation Status',
            value: 'NBA 6.1.7',
            subValue: 'Criterion Compliant',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Accredited', color: 'default' }]
          }
        ];
      }

      case 'mous': {
        const active = filteredRows.filter(r => /active/i.test(String(r.status || ''))).length;
        const orgs = new Set(filteredRows.map(r => r.collaboratingOrg).filter(o => o && o !== '—')).size;

        let sumCommitment = 0;
        filteredRows.forEach(r => {
          const raw = parseFloat(String(r.financialCommitment || '').replace(/[^0-9.]/g, ''));
          if (!isNaN(raw)) sumCommitment += raw;
        });

        return [
          {
            label: 'Total Signed MoUs',
            value: total,
            subValue: `${total} Formal institutional MoUs`,
            icon: <HandshakeIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: `${active} Active`, color: 'success' }]
          },
          {
            label: 'Active Agreements',
            value: active,
            subValue: `${total > 0 ? ((active / total) * 100).toFixed(0) : 0}% Active status`,
            icon: <CheckCircleOutlineIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'In Force', color: 'success' }]
          },
          {
            label: 'Partner Organizations',
            value: orgs,
            subValue: `${orgs} Collaborating bodies`,
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'National & Global', color: 'info' }]
          },
          {
            label: 'Financial Commitment',
            value: sumCommitment > 0 ? `₹ ${sumCommitment.toLocaleString('en-IN')}` : 'Nil',
            subValue: 'Pledged or realized funds',
            icon: <CurrencyRupeeIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Funded', color: 'default' }]
          }
        ];
      }

      default: {
        // comprehensive & fallback
        return [
          {
            label: 'Dossier Categories',
            value: total,
            subValue: `${total} Performance sections`,
            icon: <AssignmentTurnedInIcon sx={{ fontSize: 26, color: '#2563eb' }} />,
            color: '#1d4ed8',
            bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            chips: [{ label: '14 Modules', color: 'primary' }]
          },
          {
            label: 'Data Isolation',
            value: 'Active',
            subValue: 'Strict Faculty Scope',
            icon: <VerifiedUserIcon sx={{ fontSize: 26, color: '#16a34a' }} />,
            color: '#15803d',
            bgGradient: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            chips: [{ label: 'Zero Leakage', color: 'success' }]
          },
          {
            label: 'Academic Scope',
            value: academicYear,
            subValue: 'Filter criteria applied',
            icon: <PublicIcon sx={{ fontSize: 26, color: '#8b5cf6' }} />,
            color: '#6d28d9',
            bgGradient: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
            chips: [{ label: 'Configured', color: 'info' }]
          },
          {
            label: 'Compliance Engine',
            value: 'NAAC / NBA',
            subValue: 'Accreditation Ready',
            icon: <EmojiEventsIcon sx={{ fontSize: 26, color: '#f59e0b' }} />,
            color: '#b45309',
            bgGradient: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
            chips: [{ label: 'Accredited', color: 'default' }]
          }
        ];
      }
    }
  }, [reportType, filteredRows, academicYear]);

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={2}>
        {metrics.map((m, idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: '1px solid #e2e8f0',
                background: m.bgGradient,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 16px -4px rgba(0,0,0,0.08)'
                },
                '@media print': {
                  background: '#ffffff !important',
                  border: '1px solid #cbd5e1 !important',
                  p: 1.5
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: '#64748b',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.7rem'
                  }}
                >
                  {m.label}
                </Typography>
                <Box sx={{ p: 0.8, borderRadius: 1.5, bgcolor: 'rgba(255,255,255,0.7)', display: 'flex' }}>
                  {m.icon}
                </Box>
              </Box>

              <Box sx={{ mb: 1.2 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: m.color,
                    letterSpacing: '-0.5px',
                    lineHeight: 1.1
                  }}
                >
                  {m.value}
                </Typography>
                {m.subValue && (
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#64748b',
                      fontWeight: 500,
                      display: 'block',
                      mt: 0.4
                    }}
                  >
                    {m.subValue}
                  </Typography>
                )}
              </Box>

              {m.chips && m.chips.length > 0 && (
                <Stack direction="row" spacing={0.6} flexWrap="wrap" sx={{ gap: 0.5, mt: 'auto' }}>
                  {m.chips.map((chip, cIdx) => (
                    <Chip
                      key={cIdx}
                      label={chip.label}
                      size="small"
                      color={chip.color || 'default'}
                      variant="filled"
                      sx={{
                        fontSize: '0.68rem',
                        height: 20,
                        fontWeight: 600,
                        bgcolor: chip.color === 'default' ? 'rgba(255,255,255,0.85)' : undefined
                      }}
                    />
                  ))}
                </Stack>
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ReportSummaryMetrics;
