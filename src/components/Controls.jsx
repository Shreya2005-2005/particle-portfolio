import { useState } from 'react'

const MODES = [
    { id: 'galaxy', label: 'Galaxy' },
    { id: 'name', label: 'My Name' },
    { id: 'clusters', label: 'ML Clusters' },
    { id: 'sphere', label: 'Sphere' },
    { id: 'explode', label: 'Explode' },
]

export default function Controls({ sceneRef }) {
    const [active, setActive] = useState('galaxy')

    function handleClick(id) {
        setActive(id)
        sceneRef.current.setMode(id)  // calls function inside ParticleScene
    }

    return (
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {MODES.map(m => (
                <button
                    key={m.id}
                    onClick={() => handleClick(m.id)}
                    style={{
                        padding: '10px 24px',
                        background: active === m.id ? 'linear-gradient(135deg, #7F77DD 0%, #6A60D1 100%)' : 'rgba(255,255,255,0.05)',
                        color: active === m.id ? '#fff' : '#aaa',
                        border: `1px solid ${active === m.id ? '#7F77DD' : '#444'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: active === m.id ? '600' : '400',
                        fontFamily: 'system-ui, sans-serif',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: active === m.id ? '0 4px 15px rgba(127, 119, 221, 0.3)' : 'none',
                        outline: 'none',
                    }}
                    onMouseEnter={(e) => {
                        if (active !== m.id) {
                            e.target.style.borderColor = '#7F77DD'
                            e.target.style.color = '#fff'
                            e.target.style.background = 'rgba(255,255,255,0.1)'
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (active !== m.id) {
                            e.target.style.borderColor = '#444'
                            e.target.style.color = '#aaa'
                            e.target.style.background = 'rgba(255,255,255,0.05)'
                        }
                    }}
                >
                    {m.label}
                </button>
            ))}
        </div>
    )
}