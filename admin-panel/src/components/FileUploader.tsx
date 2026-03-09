import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Typography, Paper } from '@mui/material';
import { UploadFile } from '@mui/icons-material';

interface FileUploaderProps {
  onFileUpload: (file: File) => void;
}

const FileUploader = ({ onFileUpload }: FileUploaderProps) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileUpload(acceptedFiles[0]);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
  });

  return (
    <Paper
      {...getRootProps()}
      variant="outlined"
      sx={{
        p: 4,
        textAlign: 'center',
        cursor: 'pointer',
        borderColor: isDragActive ? 'primary.main' : 'divider',
        borderStyle: 'dashed',
        borderWidth: 2,
        backgroundColor: isDragActive ? 'action.hover' : 'transparent',
      }}
    >
      <input {...getInputProps()} />
      <UploadFile sx={{ fontSize: 48, color: 'text.secondary' }} />
      <Typography color="text.secondary">
        {isDragActive
          ? 'Отпустите файл для загрузки'
          : 'Перетащите файл сюда или кликните для выбора'}
      </Typography>
    </Paper>
  );
};

export default FileUploader;