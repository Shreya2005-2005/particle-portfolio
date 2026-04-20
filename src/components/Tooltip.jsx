export default function Tooltip({ tooltip }) {
    if (!tooltip.visible) return null

    return (
        <div style={{
            position: 'absolute',
            left: tooltip.x,
            top: tooltip.y,
            background: '#1a1a2e',
            color: '#fff',
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            border: '1px solid #7F77DD',
            pointerEvents: 'none',  // tooltip never blocks mouse
        }}>
            {tooltip.text}
        </div>
    )
}