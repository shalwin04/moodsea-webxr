import React from 'react';
import { useOceanStore } from '../store/oceanStore';

export default function UI() {
  const { purity, clearedPollution, restoredCoral } = useOceanStore();

  return (
    <div style={{
      position: 'absolute',
      top: '80px',
      left: '20px',
      background: 'rgba(0, 0, 0, 0.7)',
      color: 'white',
      padding: '15px 20px',
      borderRadius: '12px',
      fontSize: '14px',
      lineHeight: '1.8',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      zIndex: 50
    }}>
      <div style={{ color: '#00CED1', fontWeight: 'bold', marginBottom: '8px' }}>
        🌊 Ocean Sanctuary
      </div>
      <div>💧 Water Purity: {Math.round(purity)}%</div>
      <div>🪸 Coral Restored: {restoredCoral}</div>
      <div>✨ Interactions: {clearedPollution}</div>
      <div style={{ marginTop: '12px', fontSize: '12px', color: '#aaa' }}>
        Touch water to create ripples<br />
        Touch gray coral to restore it
      </div>
    </div>
  );
}
