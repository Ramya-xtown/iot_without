// import axios from 'axios';

// const API_BASE_URL = 'http://192.168.0.112:5002';



// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });


// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.token = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );


// export default api;

import axios from 'axios';

const API_BASE_URL = 'http://150.242.201.153:8000';


const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use(
  (config) => {
  
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
