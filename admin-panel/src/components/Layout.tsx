import * as React from 'react';
import { NavLink as RouterLink } from 'react-router-dom';
import {
  AppBar, Box, CssBaseline, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Toolbar, Typography
} from '@mui/material';
import { Article, Backup, AddCircleOutline } from '@mui/icons-material';
import { useUser } from '../context/UserContext';

const drawerWidth = 240;

const navItems = [
  { text: 'Шаблоны', icon: <Article />, path: '/templates' },
  { text: 'Новый отчет', icon: <AddCircleOutline />, path: '/new-report' },
  { text: 'Запуски', icon: <Backup />, path: '/generations' },
];

interface Props {
  children: React.ReactNode;
}

export default function Layout({ children }: Props) {
  const { username } = useUser();
  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div">
            Генератор Отчетов
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography>{username}</Typography>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={item.path}
                  sx={{
                    '&.active': {
                      backgroundColor: 'rgba(144, 202, 249, 0.16)',
                    },
                  }}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}