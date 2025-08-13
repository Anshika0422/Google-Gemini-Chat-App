import socket from 'socket.io-client';

let socketInstance = null;

export const initializeSocket = (projectId) => {
  socketInstance = socket(import.meta.env.VITE_API_URL, {
    auth: {
      token: localStorage.getItem('token')
    },
    query: {
      projectId
    },
  });

  return socketInstance;
};

export const receiveMessage = (eventName, cb) => {
  if (!socketInstance) return;
  socketInstance.on(eventName, cb);
};

export const sendMessage = (eventName, data) => {
  if (!socketInstance) return;
  socketInstance.emit(eventName, data);
};

// New: Send typing event
export const sendTyping = (projectId) => {
  if (!socketInstance) return;
  socketInstance.emit("typing", { projectId });
};

// New: Listen for typing event
export const receiveTyping = (cb) => {
  if (!socketInstance) return;
  socketInstance.on("typing", cb);
};

export const sendReaction = (data) => {
  if (!socketInstance) return;
  socketInstance.emit("reaction", data);
};

export const receiveReaction = (callback) => {
  if (!socketInstance) return;
  socketInstance.on("reaction", callback);
};

// ✅ Added this function to help with removing listeners
export const getSocket = () => socketInstance;
