import { createRoot } from 'react-dom/client';
import Game from './game';
import './style.css';

const decisions = JSON.parse(document.getElementById('decisions').textContent);
createRoot(document.getElementById('root')).render(<Game decisions={decisions} initialLevel={1} />);
