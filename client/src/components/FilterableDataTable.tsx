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
  Paper,
  InputAdornment,
  Stack
} from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterListIcon from '@mui/icons-material/FilterList';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

export interface FilterableColumn<T = any> {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'left' | 'center' | 'right';
  disableFilter?: boolean;
  filterDisabled?: boolean;
  disableSort?: boolean;
  sortable?: boolean;
  getValue?: (row: T) => any;
  format?: (value: any, row: T, index: number) => React.ReactNode;
  renderCell?: (row: T, index?: number) => React.ReactNode;
}

export interface FilterableDataTableProps<T = any> {
  columns: FilterableColumn<T>[];
  data: T[];
  title?: string;
  loading?: boolean;
  emptyMessage?: string;
  topAction?: React.ReactNode;
  rowActions?: (row: T, index: number) => React.ReactNode;
  actionColumnWidth?: number;
  actionColumnAlign?: 'left' | 'center' | 'right';
  actionColumnLabel?: string;
  getRowKey?: (row: T, index: number) => string | number;
  rowKey?: string | ((row: T, index: number) => string | number);
  defaultRowsPerPage?: number;
}

export function FilterableDataTable<T extends Record<string, any>>({
  columns,
  data,
  title,
  loading = false,
  emptyMessage = 'No records found.',
  topAction,
  rowActions,
  actionColumnWidth = 100,
  actionColumnAlign = 'center',
  actionColumnLabel = 'Action',
  getRowKey,
  rowKey,
  defaultRowsPerPage = 25
}: FilterableDataTableProps<T>) {
  // Global search query
  const [globalSearch, setGlobalSearch] = useState('');

  // Column filter state: map of colId -> string[]
  const [columnFilters, setColumnFilters] = useState<Record<string, string[]>>({});

  // Sorting state
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);

  // Popover state
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [activeFilterCol, setActiveFilterCol] = useState<string | null>(null);
  const [filterSearch, setFilterSearch] = useState('');
  const [draftSelection, setDraftSelection] = useState<string[]>([]);

  // Helper to extract string value for a column from a row
  const getCellString = (row: T, col: FilterableColumn<T>): string => {
    const raw = col.getValue ? col.getValue(row) : row[col.id];
    if (raw === null || raw === undefined || String(raw).trim() === '') return '—';
    return String(raw).trim();
  };

  // Distinct values and counts for each column from the full source data
  const distinctValuesMap = useMemo(() => {
    const map: Record<string, { value: string; count: number }[]> = {};
    columns.forEach(col => {
      if (col.disableFilter || col.filterDisabled) return;
      const counts: Record<string, number> = {};
      data.forEach(r => {
        const val = getCellString(r, col);
        counts[val] = (counts[val] || 0) + 1;
      });
      map[col.id] = Object.entries(counts)
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => a.value.localeCompare(b.value, undefined, { numeric: true, sensitivity: 'base' }));
    });
    return map;
  }, [columns, data]);

  // Open Popover and initialize draft selection with currently applied filter
  const handleOpenFilter = (event: React.MouseEvent<HTMLElement>, colId: string) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setActiveFilterCol(colId);
    setFilterSearch('');
    const active = columnFilters[colId];
    if (active && active.length > 0) {
      setDraftSelection([...active]);
    } else {
      // Default: all distinct values selected in draft
      const allVals = (distinctValuesMap[colId] || []).map(d => d.value);
      setDraftSelection(allVals);
    }
  };

  const handleCloseFilter = () => {
    setAnchorEl(null);
    setActiveFilterCol(null);
    setFilterSearch('');
    setDraftSelection([]);
  };

  // Apply filter from popover
  const handleApplyFilter = () => {
    if (!activeFilterCol) return;
    const allVals = (distinctValuesMap[activeFilterCol] || []).map(d => d.value);
    const newFilters = { ...columnFilters };

    // If draft has all values or is empty, treat as no filter
    if (draftSelection.length === allVals.length || draftSelection.length === 0) {
      delete newFilters[activeFilterCol];
    } else {
      newFilters[activeFilterCol] = draftSelection;
    }

    setColumnFilters(newFilters);
    handleCloseFilter();
  };

  // Clear filter for active popover column
  const handleClearInPopover = () => {
    if (!activeFilterCol) return;
    const newFilters = { ...columnFilters };
    delete newFilters[activeFilterCol];
    setColumnFilters(newFilters);
    handleCloseFilter();
  };

  // Select all or deselect all in popover
  const handleToggleSelectAllInPopover = (selectAll: boolean) => {
    if (!activeFilterCol) return;
    const currentList = distinctValuesMap[activeFilterCol] || [];
    const visibleVals = filterSearch.trim()
      ? currentList.filter(d => d.value.toLowerCase().includes(filterSearch.toLowerCase())).map(d => d.value)
      : currentList.map(d => d.value);

    if (selectAll) {
      const merged = Array.from(new Set([...draftSelection, ...visibleVals]));
      setDraftSelection(merged);
    } else {
      setDraftSelection(draftSelection.filter(v => !visibleVals.includes(v)));
    }
  };

  // Toggle single value in draft
  const handleToggleDraftValue = (val: string) => {
    if (draftSelection.includes(val)) {
      setDraftSelection(draftSelection.filter(v => v !== val));
    } else {
      setDraftSelection([...draftSelection, val]);
    }
  };

  // Clear single filter chip
  const handleClearSingleFilter = (colId: string) => {
    const newFilters = { ...columnFilters };
    delete newFilters[colId];
    setColumnFilters(newFilters);
  };

  // Reset all filters
  const handleResetAll = () => {
    setColumnFilters({});
    setGlobalSearch('');
    setSortColumn(null);
  };

  // Sort toggle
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

  // Multi-column filtering & global text search
  const filteredData = useMemo(() => {
    let result = data;

    // Apply global text search
    if (globalSearch.trim()) {
      const query = globalSearch.toLowerCase().trim();
      result = result.filter(row => {
        return columns.some(col => {
          const str = getCellString(row, col).toLowerCase();
          return str.includes(query);
        });
      });
    }

    // Apply column filters (logical AND)
    const activeFilterEntries = Object.entries(columnFilters).filter(
      ([, selectedValues]) => Array.isArray(selectedValues) && selectedValues.length > 0
    );

    if (activeFilterEntries.length > 0) {
      result = result.filter(row => {
        return activeFilterEntries.every(([colId, selectedValues]) => {
          const col = columns.find(c => c.id === colId);
          if (!col) return true;
          const cellStr = getCellString(row, col);
          return selectedValues.includes(cellStr);
        });
      });
    }

    // Apply sorting
    if (sortColumn) {
      const col = columns.find(c => c.id === sortColumn);
      if (col) {
        result = [...result].sort((a, b) => {
          const rawA = col.getValue ? col.getValue(a) : a[sortColumn];
          const rawB = col.getValue ? col.getValue(b) : b[sortColumn];

          // Numeric sort
          const numA = Number(rawA);
          const numB = Number(rawB);
          if (!isNaN(numA) && !isNaN(numB) && typeof rawA !== 'boolean' && typeof rawB !== 'boolean') {
            return sortDirection === 'asc' ? numA - numB : numB - numA;
          }

          // Date sort
          const dateA = rawA ? new Date(rawA).getTime() : NaN;
          const dateB = rawB ? new Date(rawB).getTime() : NaN;
          if (!isNaN(dateA) && !isNaN(dateB)) {
            return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
          }

          // Fallback string sort
          const strA = rawA === null || rawA === undefined ? '' : String(rawA);
          const strB = rawB === null || rawB === undefined ? '' : String(rawB);
          const comp = strA.localeCompare(strB, undefined, { numeric: true, sensitivity: 'base' });
          return sortDirection === 'asc' ? comp : -comp;
        });
      }
    }

    return result;
  }, [data, columns, globalSearch, columnFilters, sortColumn, sortDirection]);

  // Reset page when filtering or sorting changes
  useEffect(() => {
    setPage(0);
  }, [columnFilters, globalSearch, sortColumn, sortDirection]);

  // Paginated records
  const paginatedData = useMemo(() => {
    if (rowsPerPage === -1) return filteredData;
    return filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  const activeFiltersCount = Object.keys(columnFilters).length;
  const isFiltered = activeFiltersCount > 0 || Boolean(globalSearch.trim());

  // Values matching search in current popover
  const currentPopoverValues = useMemo(() => {
    if (!activeFilterCol) return [];
    const list = distinctValuesMap[activeFilterCol] || [];
    if (!filterSearch.trim()) return list;
    const term = filterSearch.toLowerCase();
    return list.filter(item => item.value.toLowerCase().includes(term));
  }, [activeFilterCol, distinctValuesMap, filterSearch]);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Top Header & Search Bar */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 1.5,
          mb: 2
        }}
      >
        {/* Left: Title & Dynamic Record Count */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {title && (
            <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
              {title}
            </Typography>
          )}
          <Chip
            label={
              isFiltered
                ? `Showing ${filteredData.length} of ${data.length} records (Filtered)`
                : `${data.length} record${data.length === 1 ? '' : 's'}`
            }
            size="small"
            color={isFiltered ? 'primary' : 'default'}
            sx={{ fontWeight: 600, fontSize: '0.75rem' }}
          />
          {isFiltered && (
            <Button
              size="small"
              variant="text"
              color="secondary"
              startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
              onClick={handleResetAll}
              sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.75rem', p: 0.5 }}
            >
              Reset Filters
            </Button>
          )}
        </Box>

        {/* Right: Inline Quick Search & Top Action Button */}
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: '100%', md: 'auto' } }}>
          <TextField
            size="small"
            placeholder="Search records..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: globalSearch ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setGlobalSearch('')}>
                      <ClearIcon sx={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }
            }}
            sx={{
              minWidth: { xs: '100%', sm: 220 },
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                fontSize: '0.8rem',
                bgcolor: '#ffffff'
              }
            }}
          />

          {topAction && <Box sx={{ flexShrink: 0 }}>{topAction}</Box>}
        </Stack>
      </Box>

      {/* Active Filter Chips Banner */}
      {activeFiltersCount > 0 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            p: 1,
            mb: 1.5,
            bgcolor: '#eff6ff',
            borderRadius: 1.5,
            border: '1px solid #bfdbfe'
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1e40af' }}>
            Active Column Filters:
          </Typography>
          {Object.entries(columnFilters).map(([colId, vals]) => {
            const col = columns.find(c => c.id === colId);
            const colLabel = col ? col.label : colId;
            return (
              <Chip
                key={colId}
                label={`${colLabel}: ${vals.length} selected`}
                size="small"
                color="primary"
                onDelete={() => handleClearSingleFilter(colId)}
                sx={{ fontSize: '0.72rem', height: 22, fontWeight: 600 }}
              />
            );
          })}
        </Box>
      )}

      {/* Table Container */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small" stickyHeader>
          <TableHead sx={{ bgcolor: '#f8fafc' }}>
            <TableRow>
              {columns.map(col => {
                const isColumnFiltered = Boolean(columnFilters[col.id] && columnFilters[col.id].length > 0);
                const isSorted = sortColumn === col.id;

                return (
                  <TableCell
                    key={col.id}
                    align={col.align || 'left'}
                    sx={{
                      fontWeight: 700,
                      bgcolor: isColumnFiltered ? '#e0f2fe' : '#f8fafc',
                      color: isColumnFiltered ? '#0369a1' : '#334155',
                      fontSize: '0.8rem',
                      py: 1.2,
                      px: 1.5,
                      borderBottom: isColumnFiltered ? '2px solid #0284c7' : '2px solid #cbd5e1',
                      minWidth: col.minWidth || 110,
                      userSelect: 'none',
                      whiteSpace: 'nowrap'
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
                      {/* Sortable Header Label */}
                      <Box
                        onClick={() => !(col.disableSort || col.sortable === false) && handleToggleSort(col.id)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          cursor: (col.disableSort || col.sortable === false) ? 'default' : 'pointer',
                          flexGrow: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.78rem', color: 'inherit' }}>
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

                      {/* Excel-Style Filter Trigger */}
                      {!(col.disableFilter || col.filterDisabled) && (
                        <Tooltip title={isColumnFiltered ? `Active Filter (${columnFilters[col.id].length} values). Click to edit.` : `Filter by ${col.label}`}>
                          <IconButton
                            size="small"
                            onClick={(e) => handleOpenFilter(e, col.id)}
                            sx={{
                              p: 0.4,
                              color: isColumnFiltered ? '#0284c7' : '#94a3b8',
                              bgcolor: isColumnFiltered ? 'rgba(2, 132, 199, 0.12)' : 'transparent',
                              borderRadius: 1,
                              '&:hover': {
                                bgcolor: isColumnFiltered ? 'rgba(2, 132, 199, 0.22)' : 'rgba(0,0,0,0.05)',
                                color: isColumnFiltered ? '#0369a1' : '#475569'
                              }
                            }}
                          >
                            {isColumnFiltered ? (
                              <FilterAltIcon sx={{ fontSize: 16 }} />
                            ) : (
                              <FilterListIcon sx={{ fontSize: 16 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                );
              })}

              {/* Action Column */}
              {rowActions && (
                <TableCell
                  align={actionColumnAlign}
                  sx={{
                    fontWeight: 700,
                    bgcolor: '#f8fafc',
                    color: '#334155',
                    fontSize: '0.8rem',
                    py: 1.2,
                    px: 1.5,
                    borderBottom: '2px solid #cbd5e1',
                    width: actionColumnWidth,
                    minWidth: actionColumnWidth,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {actionColumnLabel}
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length + (rowActions ? 1 : 0)} align="center" sx={{ py: 5 }}>
                  <CircularProgress size={28} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Loading data...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (rowActions ? 1 : 0)} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    {isFiltered ? 'No records match the current filter criteria.' : emptyMessage}
                  </Typography>
                  {isFiltered && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<RestartAltIcon />}
                      onClick={handleResetAll}
                      sx={{ mt: 1.5, textTransform: 'none', borderRadius: 1.5 }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, idx) => {
                const key = getRowKey
                  ? getRowKey(row, idx)
                  : typeof rowKey === 'function'
                  ? rowKey(row, idx)
                  : typeof rowKey === 'string'
                  ? (row as any)[rowKey]
                  : (row.id || idx);

                return (
                  <TableRow
                    key={key}
                    hover
                    sx={{
                      bgcolor: idx % 2 === 0 ? '#ffffff' : '#fcfcfd',
                      '&:hover': { bgcolor: '#f1f5f9' }
                    }}
                  >
                    {columns.map(col => {
                      const rawValue = col.getValue ? col.getValue(row) : row[col.id];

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
                            wordBreak: 'break-word'
                          }}
                        >
                          {col.renderCell
                            ? col.renderCell(row, idx)
                            : col.format
                            ? col.format(rawValue, row, idx)
                            : (rawValue !== null && rawValue !== undefined && String(rawValue).trim() !== '' ? String(rawValue) : '—')}
                        </TableCell>
                      );
                    })}

                    {rowActions && (
                      <TableCell
                        align={actionColumnAlign}
                        sx={{
                          py: 0.8,
                          px: 1,
                          borderBottom: '1px solid #e2e8f0',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {rowActions(row, idx)}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Bar */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, { label: 'All', value: -1 }]}
        component="div"
        count={filteredData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        sx={{
          borderTop: '1px solid #e2e8f0',
          bgcolor: '#f8fafc'
        }}
      />

      {/* Excel-Style Dropdown Filter Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleCloseFilter}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              width: 290,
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

            {/* Quick Search in Popover */}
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

            {/* Master Select All / Deselect All */}
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <Button
                size="small"
                variant="outlined"
                fullWidth
                onClick={() => handleToggleSelectAllInPopover(true)}
                sx={{ textTransform: 'none', py: 0.3, fontSize: '0.72rem', borderRadius: 1 }}
              >
                Select All
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => handleToggleSelectAllInPopover(false)}
                sx={{ textTransform: 'none', py: 0.3, fontSize: '0.72rem', borderRadius: 1 }}
              >
                Deselect All
              </Button>
            </Box>

            <Divider sx={{ my: 1 }} />

            {/* Checklist of unique distinct values */}
            <Box sx={{ maxHeight: 200, overflowY: 'auto', pr: 0.5 }}>
              {currentPopoverValues.length === 0 ? (
                <Typography variant="caption" color="text.secondary" sx={{ py: 1.5, display: 'block', textAlign: 'center' }}>
                  No matching values
                </Typography>
              ) : (
                <FormGroup>
                  {currentPopoverValues.map(item => {
                    const isChecked = draftSelection.includes(item.value);

                    return (
                      <FormControlLabel
                        key={item.value}
                        control={
                          <Checkbox
                            size="small"
                            checked={isChecked}
                            onChange={() => handleToggleDraftValue(item.value)}
                            sx={{ p: 0.5 }}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', pr: 1 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontSize: '0.75rem',
                                maxWidth: 175,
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

            <Divider sx={{ my: 1 }} />

            {/* Action Footer: Apply & Clear */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1 }}>
              <Button
                size="small"
                variant="text"
                color="secondary"
                onClick={handleClearInPopover}
                sx={{ textTransform: 'none', fontSize: '0.75rem' }}
              >
                Clear
              </Button>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={handleApplyFilter}
                sx={{ textTransform: 'none', fontSize: '0.75rem', px: 2, borderRadius: 1 }}
              >
                Apply Filter
              </Button>
            </Box>
          </Box>
        )}
      </Popover>
    </Box>
  );
}

export default FilterableDataTable;
