import { useState, useEffect } from 'react';
import {
  Typography, Box, Paper, Alert, CircularProgress, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Button, Pagination,
  FormControlLabel, Checkbox, Select, MenuItem, FormControl, InputLabel, Collapse, IconButton
} from '@mui/material';
import type { SelectChangeEvent} from '@mui/material';
import { KeyboardArrowDown, KeyboardArrowUp } from '@mui/icons-material';
import { getReportFile, getReports } from '../api';
import { io } from 'socket.io-client';
import type { ReportsWithLaunch } from '../api'
import { useUser } from '../context/UserContext';

const Generations = () => {
  const [reports, setReports] = useState<ReportsWithLaunch[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [onlyMyLaunches, setOnlyMyLaunches] = useState(false);
  const [sort, setSort] = useState<'desc' | 'asc'>('desc');
  const [downloading, setDownloading] = useState<string | null>(null);

  const { username } = useUser();
  const reportsPerPage = 10;

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError('');
      try {
        const userToFilter = onlyMyLaunches ? username : null;
        const response = await getReports(reportsPerPage, (page - 1) * reportsPerPage, sort, userToFilter);
        setReports(response.data.data);
        setPageCount(Math.ceil(response.data.total / reportsPerPage));
      } catch (err) {
        setError('Не удалось загрузить список запусков.');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [page, onlyMyLaunches, sort, username]);

  useEffect(() => {
    const socket = io('http://localhost:3000/reports');

    socket.on('reportStatusUpdate', (data: { report: ReportsWithLaunch['report'], reportTemplates: ReportsWithLaunch['reportTemplates'] }) => {
      setReports(prevReports =>
        prevReports.map(r => {
          if (r.report.uuid === data.report.uuid) {
            return {
              ...r,
              report: data.report,
              reportTemplates: data.reportTemplates,
            };
          }
          return r;
        })
      );
    });

    return () => { socket.disconnect(); };
  }, []);

  const handleDownload = async (uuid: string) => {
    setDownloading(uuid);
    setError('');
    try {
      await getReportFile(uuid);
    } catch (err) {
      setError('Не удалось скачать файл. Проверьте UUID и статус генерации.');
    } finally {
      setDownloading(null);
    }
  };

  const handleSortChange = (event: SelectChangeEvent<'desc' | 'asc'>) => {
    setSort(event.target.value as 'desc' | 'asc');
    setPage(1);
  };

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOnlyMyLaunches(event.target.checked);
    setPage(1);
  };

  const Row = (props: { row: ReportsWithLaunch }) => {
    const { row } = props;
    const [open, setOpen] = useState(false);

    return (
      <>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton aria-label="expand row" size="small" onClick={() => setOpen(!open)}>
              {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
            </IconButton>
          </TableCell>
          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{row.report.uuid}</TableCell>
          <TableCell>{row.report.createdBy}</TableCell>
          <TableCell>{translateStatus(row.report.stateId)}</TableCell>
          <TableCell>{new Date(row.report.createdAt).toLocaleString()}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Typography variant="h6" gutterBottom component="div">
                  Сгенерированные файлы
                </Typography>
                <Table size="small" aria-label="purchases">
                  <TableBody>
                    {row.reportTemplates.map((template) => (
                      <TableRow key={template.uuid}>
                        <TableCell component="th" scope="row">{template.uuid}</TableCell>
                        <TableCell>{template.generated ? 'Сгенерирован' : 'В процессе'}</TableCell>
                        <TableCell align="right">
                          <Button size="small" onClick={() => handleDownload(template.uuid)} disabled={downloading === template.uuid || !template.generated}>
                            {downloading === template.uuid ? 'Скачивание...' : 'Скачать'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </>
    );
  }

  const translateStatus = (statusId: number) => {
    switch (statusId) {
      case 1:
        return 'IN_PROGRESS';
      case 2:
        return 'CREATED';
      case 3:
        return 'FAILED';
      default:
        return 'UNKNOWN';
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Запуски генерации отчетов</Typography>
      <Paper sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <FormControlLabel
            control={<Checkbox checked={onlyMyLaunches} onChange={handleFilterChange} />}
            label="Показывать только мои запуски"
          />
          <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
            <InputLabel id="sort-select-label">Сортировка</InputLabel>
            <Select
              labelId="sort-select-label"
              id="sort-select"
              value={sort}
              label="Сортировка"
              onChange={handleSortChange}
            >
              <MenuItem value="desc">Сначала новые</MenuItem>
              <MenuItem value="asc">Сначала старые</MenuItem>
            </Select>
          </FormControl>
        </Box>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? <CircularProgress /> : (
          <>
          {!reports.length ? <Typography>Нет доступных запусков.</Typography> :
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>UUID</TableCell>
                    <TableCell>Пользователь</TableCell>
                    <TableCell>Статус</TableCell>
                    <TableCell>Создан</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reports.map((report) => (
                    <Row key={report.report.uuid} row={report} />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            {pageCount > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Pagination count={pageCount} page={page} onChange={(_, value) => setPage(value)} />
              </Box>
            )}
            </>
            }
          </>
        )}
      </Paper>
    </Box>
  );
};

export default Generations;