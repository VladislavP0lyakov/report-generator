import { useState, useEffect } from 'react';
import {
  Typography, Box, Paper, TextField, Button, List, ListItem,
  ListItemText, Divider, Alert, CircularProgress, Pagination
} from '@mui/material';
import FileUploader from '../components/FileUploader';
import { getTemplates, uploadTemplate } from '../api';
import { useUser } from '../context/UserContext';
import type { Template } from '../api';

const Templates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const templatesPerPage = 10;
  const { username } = useUser();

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
  useEffect(() => {
    fetchTemplates(page);
  }, [page]);

  const handleUpload = async () => {
    if (!file || !name) {
      setError('Необходимо выбрать файл и указать имя шаблона.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await uploadTemplate(file, name, description, username!);
      setSuccess(`Шаблон "${name}" успешно загружен.`);
      // Reset form
      setFile(null);
      setName('');
      setDescription('');
      // Refresh list
      if (page === 1) {
        fetchTemplates(1);
      } else {
        setPage(1);
      }
    } catch (err) {
      setError('Ошибка при загрузке шаблона.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Управление шаблонами</Typography>

      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>Загрузить новый шаблон</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FileUploader onFileUpload={setFile} />
          {file && <Typography>Выбранный файл: {file.name}</Typography>}
          <TextField label="Имя шаблона" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Описание" value={description} onChange={(e) => setDescription(e.target.value)} />
          <Button variant="contained" onClick={handleUpload} disabled={!file || !name}>Загрузить</Button>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>Доступные шаблоны</Typography>
        {loading ? <CircularProgress /> : (
          <List>
            {!templates.length && <Typography>Нет доступных шаблонов.</Typography>}
            {templates.map((template, index) => (
              <div key={template.uuid}>
                <ListItem>
                  <ListItemText
                    primary={template.name}
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="text.primary">
                          {template.description}
                        </Typography>
                        <br />
                        <Typography component="span" variant="caption" color="text.secondary">
                          UUID: {template.uuid}
                        </Typography>
                        <br />
                        <Typography component="span" variant="caption" color="text.secondary">
                          {new Date(template.createdAt).toLocaleString()}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
                {index < templates.length - 1 && <Divider />}
              </div>
            ))}
            {pageCount > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Pagination count={pageCount} page={page} onChange={(_, value) => setPage(value)} />
              </Box>
            )}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export default Templates;