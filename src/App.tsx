import React from 'react';
import HistoricalTimeline from './components/HistoricalTimeline';
import { timelineData } from './data/timelineData';
import './styles/App.css';

const App: React.FC = () => {
  return (
    <div className="app">
      <div className="app__container">
        <div className="timeline-section">
          <HistoricalTimeline data={timelineData} />
        </div>
      </div>
    </div>
  );
};

export default App; 