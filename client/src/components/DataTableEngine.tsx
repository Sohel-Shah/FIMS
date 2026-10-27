import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Popover,
  TextField,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Button,
  Typography,
  Chip,
  Tooltip,
  CircularProgress,
  Divider,
  InputAdornment
} from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterListIcon from '@mui/icons-material/FilterList';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export interface ColumnEngineDef {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: any) => React.ReactNode;
  disableFilter?: boolean;
  disableSort?: boolean;
}

export interface DataTableEngineProps {
  columns: ColumnEngineDef[];
  rows: any[];
  visibleColumns?: Record<string, boolean>;
  columnFilters: Record<string, string[]>;
  onColumnFiltersChange: (filters: Record<string, string[]>) => void;
  onResetAllFilters: () => void;
  loading?: boolean;
  emptyMessage?: string;
  renderCustomCell?: (columnId: string, value: any, row: any) => React.ReactNode;
  onFilteredRowsChange?: (filtered: any[]) => void;
  headerSlot?: React.ReactNode;
}

export const DataTableEngine: React.FC<DataTableEngineProps> = ({
  columns,
  rows,
  visibleColumns,
  columnFilters,
  onColumnFiltersChange,
  onResetAllFilters,
  loading = false,
  emptyMessage = 'No records found matching the current criteria.',
  renderCustomCell,
  onFilteredRowsChange,
  headerSlot
}) => {
  // Sorting state
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Filter Popover state
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [activeFilterCol, setActiveFilterCol] = useState<string | null>(null);
  const [filterSearch, setFilterSearch] = useState('');

  // Active columns based on visibleColumns map
  const activeColumns = useMemo(() => {
    return columns.filter(col => {
      if (!visibleColumns) return true;
      return visibleColumns[col.id] !== false;
    });
  }, [columns, visibleColumns]);

  // Extract distinct values & counts for each column from the full source rows
  const distinctValuesMap = useMemo(() => {
    const map: Record<string, { value: string; count: number }[]> = {};
    columns.forEach(col => {
      const counts: Record<string, number> = {};
      rows.forEach(r => {
        const raw = r[col.id];
        const strVal = raw === null || raw === undefined || String(raw).trim() === '' ? '—' : String(raw);
        counts[strVal] = (counts[strVal] || 0) + 1;
      });
      map[col.id] = Object.entries(counts)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true, sensitivity: 'base' }));
    });
    return map;
  }, [columns, rows]);

  // Apply multi-column filtering
  const filteredRows = useMemo(() => {
    const activeFilterEntries = Object.entries(columnFilters).filter(
      ([, selectedValues]) => Array.isArray(selectedValues) && selectedValues.length > 0
    );

    let result = rows;

    if (activeFilterEntries.length > 0) {
      result = result.filter(row => {
        return activeFilterEntries.every(([colId, selectedValues]) => {
          const raw = row[colId];
          const strVal = raw === null || raw === undefined || String(raw).trim() === '' ? '—' : String(raw);
          return selectedValues.includes(strVal);
        });
      });
    }

    // Apply sorting
    if (sortColumn) {
      result = [...result].sort((a, b) => {
        const valA = a[sortColumn] ?? '';
        const valB = b[sortColumn] ?? '';
        const comp = String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
        return sortDirection === 'asc' ? comp : -comp;
      });
    }

    return result;
  }, [rows, columnFilters, sortColumn, sortDirection]);

  // Notify parent of filtered row changes for metrics sync
  React.useEffect(() => {
    if (onFilteredRowsChange) {
      onFilteredRowsChange(filteredRows);
    }
  }, [filteredRows, onFilteredRowsChange]);

  // Reset page when filters change
  React.useEffect(() => {
    setPage(0);
  }, [columnFilters, sortColumn, sortDirection]);

  // Total active filters count across all columns
  const activeFiltersCount = useMemo(() => {
    return Object.values(columnFilters).filter(arr => Array.isArray(arr) && arr.length > 0).length;
  }, [columnFilters]);

  // Handle opening column filter popover
  const handleOpenFilter = (event: React.MouseEvent<HTMLElement>, colId: string) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setActiveFilterCol(colId);
    setFilterSearch('');
  };

  const handleCloseFilter = () => {
    setAnchorEl(null);
    setActiveFilterCol(null);
    setFilterSearch('');
  };

  // Handle Sort Toggle
  const handleToggleSort = (colId: string) => {
    if (sortColumn === colId) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('asc');
      }
    } else {
      setSortColumn(colId);
      setSortDirection('asc');
    }
  };

  // Distinct values for current open popover
  const currentDistinctValues = useMemo(() => {
    if (!activeFilterCol) return [];
    const list = distinctValuesMap[activeFilterCol] || [];
    if (!filterSearch.trim()) return list;
    const term = filterSearch.toLowerCase();
    return list.filter(item => item.value.toLowerCase().includes(term));
  }, [activeFilterCol, distinctValuesMap, filterSearch]);

  // Selected values for the active column filter
  const currentSelectedValues = useMemo(() => {
    if (!activeFilterCol) return [];
    return columnFilters[activeFilterCol] || [];
  }, [activeFilterCol, columnFilters]);

  // Toggle single value in current filter
  const handleToggleFilterValue = (val: string) => {
    if (!activeFilterCol) return;
    const current = columnFilters[activeFilterCol] || [];
    let updated: string[];
    if (current.includes(val)) {
      updated = current.filter(v => v !== val);
    } else {
      updated = [...current, val];
    }
    const newFilters = { ...columnFilters };
    if (updated.length === 0) {
      delete newFilters[activeFilterCol];
    } else {
      newFilters[activeFilterCol] = updated;
    }
    onColumnFiltersChange(newFilters);
  };

  // Select All distinct values matching current search in popover
  const handleSelectAllInPopover = () => {
    if (!activeFilterCol) return;
    const allVals = currentDistinctValues.map(d => d.value);
    const existing = columnFilters[activeFilterCol] || [];
    const merged = Array.from(new Set([...existing, ...allVals]));
    onColumnFiltersChange({
      ...columnFilters,
      [activeFilterCol]: merged
    });
  };

  // Clear all selections for current column filter
  const handleClearInPopover = () => {
    if (!activeFilterCol) return;
    const newFilters = { ...columnFilters };
    delete newFilters[activeFilterCol];
    onColumnFiltersChange(newFilters);
  };

  // Clear single column filter directly
  const handleClearColumnFilter = (colId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFilters = { ...columnFilters };
    delete newFilters[colId];
    onColumnFiltersChange(newFilters);
  };

  // Print detection so all filtered rows render across print pages instead of only current pagination page
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    const handleBeforePrint = () => setIsPrinting(true);
    const handleAfterPrint = () => setIsPrinting(false);

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Proportional print width calculation so all active columns fit strictly within 100% of printable landscape page
  const getColPrintWeight = (colId: string): number => {
    switch (colId) {
      case 'srNo': return 32;
      case 'title':
      case 'projectTitle':
      case 'paperTitle':
      case 'assignmentTitle':
      case 'programTitle':
      case 'courseTitle':
      case 'thesisTitle':
      case 'awardName':
      case 'details': return 160;
      case 'journal':
      case 'client':
      case 'organizer':
      case 'companyName':
      case 'organization':
      case 'studentName':
      case 'collaboratingOrg': return 120;
      case 'publisher':
      case 'office':
      case 'fundingAgency':
      case 'awardingBody':
      case 'platform':
      case 'partnerInstitute': return 95;
      case 'type':
      case 'status':
      case 'currentStatus':
      case 'stage':
      case 'level':
      case 'quartile':
      case 'role':
      case 'guideRole':
      case 'category':
      case 'membershipGrade': return 65;
      case 'date':
      case 'fileDate':
      case 'grantedDate':
      case 'startDate':
      case 'endDate':
      case 'durationFrom':
      case 'durationTo':
      case 'fromDate':
      case 'toDate':
      case 'completionDate':
      case 'signingDate':
      case 'validTill':
      case 'year':
      case 'academicYear':
      case 'sinceYear':
      case 'recentYear': return 70;
      case 'amount':
      case 'revenue':
      case 'financialCommitment':
      case 'impactFactor':
      case 'credits':
      case 'score': return 65;
      case 'doi':
      case 'issn':
      case 'patentNumber':
      case 'sanctionOrderNo':
      case 'membershipNo': return 80;
      case 'proof': return 50;
      default: return 75;
    }
  };

  const totalPrintWeight = useMemo(() => {
    return activeColumns.reduce((sum, c) => sum + getColPrintWeight(c.id), 0);
  }, [activeColumns]);

  const printFontSize = useMemo(() => {
    const count = activeColumns.length;
    if (count <= 6) return '8.5pt';
    if (count <= 9) return '7.5pt';
    if (count <= 12) return '6.8pt';
    return '6.2pt';
  }, [activeColumns.length]);

  const printCellPadding = useMemo(() => {
    const count = activeColumns.length;
    if (count <= 6) return '4px 6px';
    if (count <= 9) return '3px 4px';
    return '2px 3px';
  }, [activeColumns.length]);

  // Paginated Rows or All Filtered Rows during print
  const paginatedRows = useMemo(() => {
    if (rowsPerPage === -1 || isPrinting) return filteredRows;
    return filteredRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredRows, page, rowsPerPage, isPrinting]);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Top Engine Header Slot (Actions, metrics, query info) */}
      {headerSlot}

      {/* Active Filters Summary Bar */}
      {activeFiltersCount > 0 && (
        <Box
          sx={{
            px: 2,
            py: 1,
            bgcolor: '#eff6ff',
            borderBottom: '1px solid #bfdbfe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            '@media print': { display: 'none !important' }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#1e40af' }}>
              Active Column Filters ({activeFiltersCount}):
            </Typography>
            {Object.entries(columnFilters).map(([colId, vals]) => {
              const colDef = columns.find(c => c.id === colId);
              const colName = colDef ? colDef.label : colId;
              return (
                <Chip
                  key={colId}
                  label={`${colName}: ${vals.length} selected`}
                  size="small"
                  color="primary"
                  variant="filled"
                  onDelete={(e) => handleClearColumnFilter(colId, e)}
                  sx={{ fontSize: '0.72rem', height: 22, fontWeight: 600 }}
                />
              );
            })}
          </Box>
          <Button
            size="small"
            variant="text"
            color="primary"
            startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
            onClick={onResetAllFilters}
            sx={{ textTransform: 'none', fontSize: '0.75rem', fontWeight: 600, py: 0.2 }}
          >
            Clear All Table Filters
          </Button>
        </Box>
      )}

      {/* Main Table */}
      <TableContainer
        className="report-table-container"
        sx={{
          maxHeight: 650,
          border: '1px solid #e2e8f0',
          '@media print': {
            maxHeight: 'none !important',
            overflow: 'visible !important',
            width: '100% !important',
            minWidth: '0 !important',
            maxWidth: '100% !important',
            border: 'none !important',
            boxShadow: 'none !important'
          }
        }}
      >
        <Table
          stickyHeader
          size="small"
          sx={{
            minWidth: 650,
            '@media print': {
              minWidth: '0 !important',
              width: '100% !important',
              maxWidth: '100% !important',
              tableLayout: 'fixed !important',
              borderCollapse: 'collapse !important'
            }
          }}
        >
          <TableHead>
            <TableRow>
              {activeColumns.map(col => {
                const isFiltered = Boolean(columnFilters[col.id] && columnFilters[col.id].length > 0);
                const isSorted = sortColumn === col.id;
                const colPrintWidth = `${((getColPrintWeight(col.id) / totalPrintWeight) * 100).toFixed(2)}%`;

                return (
                  <TableCell
                    key={col.id}
                    align={col.align || 'left'}
                    sx={{
                      fontWeight: 700,
                      bgcolor: isFiltered ? '#e0f2fe' : '#f8fafc',
                      color: isFiltered ? '#0369a1' : '#334155',
                      fontSize: '0.8rem',
                      py: 1.2,
                      px: 1.5,
                      borderBottom: isFiltered ? '2px solid #0284c7' : '2px solid #cbd5e1',
                      minWidth: col.minWidth || 120,
                      userSelect: 'none',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: isFiltered ? '#bae6fd' : '#f1f5f9'
                      },
                      '@media print': {
                        bgcolor: '#f1f5f9 !important',
                        color: '#0f172a !important',
                        fontSize: `${printFontSize} !important`,
                        py: `${printCellPadding.split(' ')[0]} !important`,
                        px: `${printCellPadding.split(' ')[1]} !important`,
                        whiteSpace: 'normal !important',
                        width: `${colPrintWidth} !important`,
                        minWidth: '0 !important',
                        maxWidth: `${colPrintWidth} !important`,
                        border: '1px solid #cbd5e1 !important',
                        boxSizing: 'border-box !important',
                        overflow: 'hidden !important',
                        wordBreak: 'break-word !important',
                        hyphens: 'auto !important'
                      }
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: col.align === 'right' ? 'flex-end' : (col.align === 'center' ? 'center' : 'space-between'),
                        gap: 0.5
                      }}
                    >
                      {/* Column Title with Sort click */}
                      <Box
                        onClick={() => !col.disableSort && handleToggleSort(col.id)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          cursor: col.disableSort ? 'default' : 'pointer',
                          flexGrow: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            color: 'inherit',
                            display: 'inline'
                          }}
                        >
                          {col.label}
                        </Typography>

                        {isSorted && (
                          <Box component="span" sx={{ display: 'inline-flex', color: 'primary.main' }}>
                            {sortDirection === 'asc' ? (
                              <ArrowUpwardIcon sx={{ fontSize: 14 }} />
                            ) : (
                              <ArrowDownwardIcon sx={{ fontSize: 14 }} />
                            )}
                          </Box>
                        )}
                      </Box>

                      {/* Excel-style Column Filter Trigger */}
                      {!col.disableFilter && (
                        <Box
                          className="no-print"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            '@media print': { display: 'none !important' }
                          }}
                        >
                          <Tooltip title={isFiltered ? `Active Filter (${columnFilters[col.id].length} values). Click to edit.` : `Filter by ${col.label}`}>
                            <IconButton
                              size="small"
                              onClick={(e) => handleOpenFilter(e, col.id)}
                              sx={{
                                p: 0.4,
                                color: isFiltered ? '#0284c7' : '#94a3b8',
                                bgcolor: isFiltered ? 'rgba(2, 132, 199, 0.12)' : 'transparent',
                                borderRadius: 1,
                                '&:hover': {
                                  bgcolor: isFiltered ? 'rgba(2, 132, 199, 0.22)' : 'rgba(0, 0, 0, 0.05)',
                                  color: isFiltered ? '#0369a1' : '#475569'
                                }
                              }}
                            >
                              {isFiltered ? (
                                <FilterAltIcon sx={{ fontSize: 16 }} />
                              ) : (
                                <FilterListIcon sx={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </Box>
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={activeColumns.length} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Loading isolated faculty records...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={activeColumns.length} align="center" sx={{ py: 6 }}>
                  <Typography variant="subtitle1" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {emptyMessage}
                  </Typography>
                  {activeFiltersCount > 0 && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<RestartAltIcon />}
                      onClick={onResetAllFilters}
                      sx={{ mt: 2, textTransform: 'none' }}
                    >
                      Reset All Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row, idx) => {
                const rowKey = row.id || row.srNo || idx;
                return (
                  <TableRow
                    key={rowKey}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                      '&:hover': { bgcolor: '#f1f5f9' },
                      '@media print': {
                        pageBreakInside: 'avoid !important',
                        breakInside: 'avoid !important',
                        bgcolor: idx % 2 === 0 ? '#ffffff !important' : '#f8fafc !important'
                      }
                    }}
                  >
                    {activeColumns.map(col => {
                      const cellValue = row[col.id];
                      const colPrintWidth = `${((getColPrintWeight(col.id) / totalPrintWeight) * 100).toFixed(2)}%`;

                      return (
                        <TableCell
                          key={col.id}
                          align={col.align || 'left'}
                          sx={{
                            fontSize: '0.8rem',
                            py: 1,
                            px: 1.5,
                            borderBottom: '1px solid #e2e8f0',
                            maxWidth: 320,
                            wordBreak: 'break-word',
                            '@media print': {
                              fontSize: `${printFontSize} !important`,
                              py: `${printCellPadding.split(' ')[0]} !important`,
                              px: `${printCellPadding.split(' ')[1]} !important`,
                              width: `${colPrintWidth} !important`,
                              minWidth: '0 !important',
                              maxWidth: `${colPrintWidth} !important`,
                              border: '1px solid #cbd5e1 !important',
                              boxSizing: 'border-box !important',
                              overflow: 'hidden !important',
                              whiteSpace: 'normal !important',
                              wordBreak: 'break-word !important',
                              overflowWrap: 'anywhere !important',
                              lineHeight: 1.25,
                              color: '#1e293b !important'
                            }
                          }}
                        >
                          {renderCustomCell ? (
                            renderCustomCell(col.id, cellValue, row)
                          ) : col.format ? (
                            col.format(cellValue, row)
                          ) : (
                            cellValue !== null && cellValue !== undefined && String(cellValue).trim() !== '' ? String(cellValue) : '—'
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Bar */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100, { label: 'All', value: -1 }]}
        component="div"
        count={filteredRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        sx={{
          borderTop: '1px solid #e2e8f0',
          bgcolor: '#f8fafc',
          '@media print': { display: 'none !important' }
        }}
      />

      {/* Excel-Style Column Header Dropdown Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleCloseFilter}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              width: 280,
              p: 1.5,
              borderRadius: 2,
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.1)',
              border: '1px solid #e2e8f0'
            }
          }
        }}
      >
        {activeFilterCol && (
          <Box>
            {/* Popover Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#334155' }}>
                Filter: {columns.find(c => c.id === activeFilterCol)?.label}
              </Typography>
              <IconButton size="small" onClick={handleCloseFilter}>
                <ClearIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>

            {/* Inline Search Input */}
            <TextField
              size="small"
              fullWidth
              autoFocus
              placeholder="Search distinct values..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: filterSearch ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setFilterSearch('')}>
                        <ClearIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null
                }
              }}
              sx={{
                mb: 1,
                '& .MuiOutlinedInput-root': {
                  fontSize: '0.78rem',
                  borderRadius: 1.5,
                  bgcolor: '#f8fafc'
                }
              }}
            />

            {/* Action Buttons: Select All & Clear */}
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <Button
                size="small"
                variant="outlined"
                fullWidth
                onClick={handleSelectAllInPopover}
                sx={{ textTransform: 'none', py: 0.3, fontSize: '0.72rem', borderRadius: 1 }}
              >
                Select All
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={handleClearInPopover}
                sx={{ textTransform: 'none', py: 0.3, fontSize: '0.72rem', borderRadius: 1 }}
              >
                Clear
              </Button>
            </Box>

            <Divider sx={{ my: 1 }} />

            {/* Checkbox list of distinct values */}
            <Box sx={{ maxHeight: 200, overflowY: 'auto', pr: 0.5 }}>
              {currentDistinctValues.length === 0 ? (
                <Typography variant="caption" color="text.secondary" sx={{ py: 1.5, display: 'block', textAlign: 'center' }}>
                  No matching values
                </Typography>
              ) : (
                <FormGroup>
                  {currentDistinctValues.map(item => {
                    const isChecked = currentSelectedValues.includes(item.value);

                    return (
                      <FormControlLabel
                        key={item.value}
                        control={
                          <Checkbox
                            size="small"
                            checked={isChecked}
                            onChange={() => handleToggleFilterValue(item.value)}
                            sx={{ p: 0.5 }}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', pr: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontSize: '0.75rem',
                                maxWidth: 170,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                              title={item.value}
                            >
                              {item.value}
                            </Typography>
                            <Chip
                              label={item.count}
                              size="small"
                              sx={{
                                height: 16,
                                fontSize: '0.65rem',
                                ml: 0.5,
                                bgcolor: '#f1f5f9',
                                color: '#475569'
                              }}
                            />
                          </Box>
                        }
                        sx={{
                          m: 0,
                          py: 0.2,
                          width: '100%',
                          '&:hover': { bgcolor: '#f8fafc', borderRadius: 1 }
                        }}
                      />
                    );
                  })}
                </FormGroup>
              )}
            </Box>
          </Box>
        )}
      </Popover>
    </Box>
  );
};

export default DataTableEngine;
