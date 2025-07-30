import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Chip, Fade, Slide } from '@mui/material';
import { useAppSelector } from '../store/hooks';

interface Notification {
  id: string;
  message: string;
  type: 'order' | 'delivery' | 'kitchen';
  timestamp: Date;
}

const RealtimeNotification: React.FC = () => {
  const { lastUpdate } = useAppSelector(state => state.realtime);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (lastUpdate) {
      const newNotification: Notification = {
        id: Date.now().toString(),
        message: 'Mise à jour en temps réel reçue',
        type: 'order',
        timestamp: new Date(lastUpdate)
      };
      
      setNotifications(prev => [...prev.slice(-2), newNotification]);
      setShow(true);
      
      setTimeout(() => setShow(false), 3000);
    }
  }, [lastUpdate]);

  if (!show || notifications.length === 0) return null;

  return (
    <Box
      position="fixed"
      top={20}
      right={20}
      zIndex={9999}
      maxWidth={300}
    >
      <Slide direction="left" in={show} mountOnEnter unmountOnExit>
        <Paper
          elevation={3}
          sx={{
            p: 2,
            backgroundColor: 'primary.main',
            color: 'white',
            borderRadius: 2
          }}
        >
          <Typography variant="subtitle2" gutterBottom>
            Mise à jour en temps réel
          </Typography>
          <Typography variant="body2">
            {notifications[notifications.length - 1]?.message}
          </Typography>
          <Chip
            label="LIVE"
            size="small"
            sx={{
              mt: 1,
              backgroundColor: 'error.main',
              color: 'white',
              fontSize: '0.7rem'
            }}
          />
        </Paper>
      </Slide>
    </Box>
  );
};

export default RealtimeNotification; 