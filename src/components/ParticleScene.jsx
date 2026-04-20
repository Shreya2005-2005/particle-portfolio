import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import * as THREE from 'three'
import { SKILLS, COLORS, CLUSTER_CENTERS, CLUSTER_COLORS } from '../data/skills'

const COUNT = 2500

const ParticleScene = forwardRef(({ setTooltip }, ref) => {
    const canvasRef = useRef(null)
    const stateRef = useRef({})  // holds Three.js objects between renders

    // expose setMode() to parent
    useImperativeHandle(ref, () => ({
        setMode: (mode) => applyMode(mode)
    }))

    useEffect(() => {
        const canvas = canvasRef.current
        const W = 700, H = 440

        // 1. RENDERER
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
        renderer.setSize(W, H)
        renderer.setClearColor(0x0a0a0f, 0) // Transparent background if needed, but 0x0a0a0f matches the UI

        // 2. SCENE
        const scene = new THREE.Scene()

        // 3. CAMERA
        const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000)
        camera.position.set(0, 0, 30)

        // 4. PARTICLES — BufferGeometry = all data in flat arrays (fast for GPU)
        const geometry = new THREE.BufferGeometry()
        const positions = new Float32Array(COUNT * 3)
        const colors = new Float32Array(COUNT * 3)
        const targets = new Float32Array(COUNT * 3)

        for (let i = 0; i < COUNT; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 40
            positions[i * 3 + 1] = (Math.random() - 0.5) * 40
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10
            const c = COLORS[i % COLORS.length]
            colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

        const material = new THREE.PointsMaterial({ 
            size: 0.28, 
            vertexColors: true, 
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.8
        })
        const points = new THREE.Points(geometry, material)
        scene.add(points)

        // 5. ORBIT CONTROLS (drag to rotate)
        let dragging = false
        let prev = { x: 0, y: 0 }
        let orbit = { theta: 0, phi: Math.PI / 2, r: 32 }

        canvas.addEventListener('mousedown', e => { dragging = true; prev = { x: e.clientX, y: e.clientY } })
        window.addEventListener('mouseup', () => { dragging = false })
        window.addEventListener('mousemove', e => {
            if (!dragging) return
            orbit.theta -= (e.clientX - prev.x) * 0.01
            orbit.phi = Math.max(0.3, Math.min(Math.PI - 0.3, orbit.phi + (e.clientY - prev.y) * 0.01))
            prev = { x: e.clientX, y: e.clientY }
        })
        canvas.addEventListener('wheel', e => {
            orbit.r = Math.max(10, Math.min(60, orbit.r + e.deltaY * 0.05))
            e.preventDefault()
        }, { passive: false })

        // 6. RAYCASTER — detects which particle is under mouse
        const raycaster = new THREE.Raycaster()
        raycaster.params.Points.threshold = 0.4
        const mouse2D = new THREE.Vector2()

        canvas.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect()
            mouse2D.x = ((e.clientX - rect.left) / W) * 2 - 1
            mouse2D.y = -((e.clientY - rect.top) / H) * 2 + 1
            raycaster.setFromCamera(mouse2D, camera)
            const hits = raycaster.intersectObject(points)
            if (hits.length > 0) {
                setTooltip({ visible: true, x: e.clientX - rect.left + 14, y: e.clientY - rect.top - 10, text: SKILLS[hits[0].index % SKILLS.length] })
            } else {
                setTooltip(t => ({ ...t, visible: false }))
            }
        })

        stateRef.current = { positions, colors, targets, geometry, orbit, points }
        applyMode('galaxy')

        // 7. ANIMATION LOOP
        let animId
        let currentMode = 'galaxy'
        function animate() {
            animId = requestAnimationFrame(animate)

            // update camera position from orbit angles
            camera.position.x = orbit.r * Math.sin(orbit.phi) * Math.sin(orbit.theta)
            camera.position.y = orbit.r * Math.cos(orbit.phi)
            camera.position.z = orbit.r * Math.sin(orbit.phi) * Math.cos(orbit.theta)
            camera.lookAt(0, 0, 0)

            // lerp: move 5% closer to target each frame → smooth animation
            for (let i = 0; i < COUNT; i++) {
                positions[i * 3] += (targets[i * 3] - positions[i * 3]) * 0.06
                positions[i * 3 + 1] += (targets[i * 3 + 1] - positions[i * 3 + 1]) * 0.06
                positions[i * 3 + 2] += (targets[i * 3 + 2] - positions[i * 3 + 2]) * 0.06
            }
            geometry.attributes.position.needsUpdate = true

            // Stop rotation for name mode to keep it readable
            if (stateRef.current.currentMode !== 'name') {
                points.rotation.y += 0.003
            } else {
                points.rotation.y *= 0.95 // smoothly slow down
            }
            
            renderer.render(scene, camera)
        }
        animate()

        return () => { cancelAnimationFrame(animId); renderer.dispose() }
    }, [])

    function applyMode(mode) {
        stateRef.current.currentMode = mode
        const { colors, targets, geometry, orbit } = stateRef.current
        if (!targets) return

        if (mode === 'galaxy') {
            for (let i = 0; i < COUNT; i++) {
                const angle = (i / COUNT) * Math.PI * 12
                const radius = 2 + (i / COUNT) * 14
                targets[i * 3] = Math.cos(angle) * radius; targets[i * 3 + 1] = (Math.random() - 0.5) * 2; targets[i * 3 + 2] = Math.sin(angle) * radius
                const c = COLORS[i % COLORS.length]; colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
            }
        }

        if (mode === 'name') {
            const off = document.createElement('canvas')
            off.width = 1024; off.height = 256
            const ctx = off.getContext('2d')
            ctx.fillStyle = '#fff'
            ctx.font = 'bold 120px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText('SHREYA BHAKAT', 512, 128)
            
            const px = ctx.getImageData(0, 0, 1024, 256).data
            const pts = []
            // Denser sampling for name
            for (let y = 0; y < 256; y += 2) {
                for (let x = 0; x < 1024; x += 2) {
                    if (px[(y * 1024 + x) * 4 + 3] > 128) {
                        pts.push({ 
                            x: (x - 512) / 25, 
                            y: -(y - 128) / 25 
                        })
                    }
                }
            }

            // Shuffle pts to distribute particles evenly if pts.length != COUNT
            for (let i = pts.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pts[i], pts[j]] = [pts[j], pts[i]];
            }

            for (let i = 0; i < COUNT; i++) {
                const pt = pts[i % pts.length]
                targets[i * 3] = pt.x + (Math.random() - 0.5) * 0.1
                targets[i * 3 + 1] = pt.y + (Math.random() - 0.5) * 0.1
                targets[i * 3 + 2] = (Math.random() - 0.5) * 0.2
                
                // Beautiful gradient for the name
                const ratio = i / COUNT
                colors[i * 3] = 0.7 + ratio * 0.3     // R
                colors[i * 3 + 1] = 0.5 + ratio * 0.2 // G
                colors[i * 3 + 2] = 1.0               // B
            }
            // Reset orbit to front view
            orbit.theta = 0
            orbit.phi = Math.PI / 2
        }

        if (mode === 'clusters') {
            for (let i = 0; i < COUNT; i++) {
                const ci = i % 3; const cen = CLUSTER_CENTERS[ci]
                const angle = Math.random() * Math.PI * 2; const r = Math.random() * 5
                targets[i * 3] = cen.x + Math.cos(angle) * r; targets[i * 3 + 1] = cen.y + (Math.random() - 0.5) * 3; targets[i * 3 + 2] = cen.z + Math.sin(angle) * r
                const c = CLUSTER_COLORS[ci]; colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
            }
        }

        if (mode === 'sphere') {
            for (let i = 0; i < COUNT; i++) {
                const phi = Math.acos(-1 + (2 * i) / COUNT); const theta = Math.sqrt(COUNT * Math.PI) * phi; const r = 10
                targets[i * 3] = r * Math.sin(phi) * Math.cos(theta); targets[i * 3 + 1] = r * Math.cos(phi); targets[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
                const c = COLORS[i % COLORS.length]; colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
            }
        }

        if (mode === 'explode') {
            for (let i = 0; i < COUNT; i++) {
                const phi = Math.random() * Math.PI * 2; const theta = Math.random() * Math.PI; const r = 10 + Math.random() * 15
                targets[i * 3] = r * Math.sin(theta) * Math.cos(phi); targets[i * 3 + 1] = r * Math.cos(theta); targets[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi)
                const c = COLORS[i % COLORS.length]; colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
            }
        }

        geometry.attributes.color.needsUpdate = true
    }

    return <canvas ref={canvasRef} style={{ display: 'block', cursor: 'grab', borderRadius: '12px' }} />
})

export default ParticleScene