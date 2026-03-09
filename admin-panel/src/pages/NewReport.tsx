import { useState, useEffect } from 'react';
import {
  Typography, Box, Paper, Button, FormGroup, FormControlLabel,
  Checkbox, TextField, Alert, CircularProgress, Pagination
} from '@mui/material';
import { getTemplates, createReport } from '../api';
import { useUser } from '../context/UserContext';
import type { Template } from '../api'

const NewReport = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [jsonData, setJsonData] = useState('{}');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const templatesPerPage = 10;
  const { username } = useUser();

  useEffect(() => {
    const fetchTemplates = async (currentPage = 1) => {
      setLoading(true);
      try {
        const response = await getTemplates(templatesPerPage, (currentPage - 1) * templatesPerPage);
        setTemplates(response.data.data);
        setPageCount(Math.ceil(response.data.total / templatesPerPage));
      } catch (err) {
        setError('Не удалось загрузить список шаблонов.');
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates(page);
  }, [page]);

  const handleCheckboxChange = (uuid: string) => {
    setSelectedTemplates(prev =>
      prev.includes(uuid) ? prev.filter(id => id !== uuid) : [...prev, uuid]
    );
  };

  const handleGenerate = async () => {
    setError('');
    setSuccess('');
    if (selectedTemplates.length === 0) {
      setError('Выберите хотя бы один шаблон.');
      return;
    }
    let data;
    try {
      data = JSON.parse(jsonData);
    } catch (e) {
      setError('Некорректный формат JSON данных.');
      return;
    }

    try {
      const response = await createReport(selectedTemplates, data, username!);
      setSuccess(`Генерация отчета запущена! UUID запуска: ${response.data.uuid}`);
      setSelectedTemplates([]);
    } catch (err) {
      setError('Ошибка при запуске генерации отчета.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Запуск нового отчета</Typography>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">1. Выберите шаблоны</Typography>
        {loading ? <CircularProgress /> : (
          <FormGroup sx={{ mb: 2 }}>
            {!templates.length && <Typography>Нет доступных шаблонов.</Typography>}
            {templates.map(template => (
              <FormControlLabel
                key={template.uuid}
                control={
                  <Checkbox
                    checked={selectedTemplates.includes(template.uuid)}
                    onChange={() => handleCheckboxChange(template.uuid)}
                  />
                }
                label={`${template.name} ${template.description ? `(${template.description})` : ''}`}
              />
            ))}
          </FormGroup>
        )}
        {pageCount > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 2 }}>
            <Pagination count={pageCount} page={page} onChange={(_, value) => setPage(value)} />
          </Box>
        )}

        <Typography variant="h6">2. Введите данные (JSON)</Typography>
        <TextField
          multiline
          rows={10}
          fullWidth
          variant="outlined"
          value={jsonData}
          onChange={(e) => setJsonData(e.target.value)}
          sx={{ mb: 2, fontFamily: 'monospace' }}
        />

        <Button variant="contained" onClick={handleGenerate} disabled={selectedTemplates.length === 0}>
          Запустить генерацию
        </Button>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}
      </Paper>
    </Box>
  );
};

export default NewReport;