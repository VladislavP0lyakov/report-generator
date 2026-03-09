import { useState } from 'react';
import { Modal, Box, Typography, TextField, Button } from '@mui/material';
import { useUser } from '../context/UserContext';

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const UsernameModal = () => {
  const { username, setUsername } = useUser();
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = () => {
    if (inputValue.trim()) {
      setUsername(inputValue.trim());
    }
  };

  return (
    <Modal
      open={!username}
      aria-labelledby="username-modal-title"
    >
      <Box sx={style}>
        <Typography id="username-modal-title" variant="h6" component="h2">
          Введите ваше имя пользователя
        </Typography>
        <TextField
          autoFocus margin="dense" id="name" label="Имя пользователя" type="text"
          fullWidth variant="standard" value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <Button onClick={handleSubmit} sx={{ mt: 2 }} variant="contained" disabled={!inputValue.trim()}>Сохранить</Button>
      </Box>
    </Modal>
  );
};

export default UsernameModal;