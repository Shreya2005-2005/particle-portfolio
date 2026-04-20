import { useRef, useState } from 'react'
import ParticleScene from './components/ParticleScene'
import Controls from './components/Controls'
import Tooltip from './components/Tooltip'

export default function App() {
  const sceneRef = useRef(null)
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, text: '' })

  return (
    <div style={{
      background: '#0a0a0f', minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'monospace',
    }}>
      <h1 style={{ 
        color: '#fff', 
        fontSize: '22px', 
        letterSpacing: '8px', 
        opacity: 0.9, 
        marginBottom: '24px',
        fontWeight: '300',
        textTransform: 'uppercase'
      }}>
        SHREYA BHAKAT
      </h1>

      <div style={{ position: 'relative' }}>
        <ParticleScene ref={sceneRef} setTooltip={setTooltip} />
        <Tooltip tooltip={tooltip} />
      </div>

      <Controls sceneRef={sceneRef} />

      <p style={{ color: '#555', fontSize: '11px', marginTop: '14px', letterSpacing: '1px' }}>
        drag to orbit · scroll to zoom · hover particles
      </p>
    </div>
  )
}