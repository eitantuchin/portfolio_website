// Three.js Scene Setup
let scene, camera, renderer, particles, particleGeometry, particleMaterial;
let geometricShapes = [];
let mouse = { x: 0, y: 0 };
let targetRotation = { x: 0, y: 0 };

function initThreeScene() {
    // Scene setup
    scene = new THREE.Scene();

    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 50;

    // Renderer setup
    const canvas = document.getElementById('webgl-canvas');
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create particle system
    createParticles();

    // Create geometric shapes
    createGeometricShapes();

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x6366f1, 1);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    // Mouse move listener
    document.addEventListener('mousemove', onMouseMove);

    // Window resize listener
    window.addEventListener('resize', onWindowResize);

    // Start animation
    animate();
}

function createParticles() {
    const particleCount = 2000;
    particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // Define color palette
    const colorPalette = [
        new THREE.Color(0x6366f1), // Primary
        new THREE.Color(0x8b5cf6), // Secondary
        new THREE.Color(0x06b6d4), // Accent
    ];

    for (let i = 0; i < particleCount * 3; i += 3) {
        // Random positions in a sphere
        const radius = Math.random() * 100;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i + 2] = radius * Math.cos(phi);

        // Random colors from palette
        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    particleMaterial = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
}

function createGeometricShapes() {
    // Create floating geometric shapes
    const geometries = [
        new THREE.TorusGeometry(5, 1.5, 16, 100),
        new THREE.OctahedronGeometry(4, 0),
        new THREE.IcosahedronGeometry(3, 0),
        new THREE.TetrahedronGeometry(4, 0)
    ];

    const material = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        wireframe: true,
        transparent: true,
        opacity: 0.3,
        emissive: 0x6366f1,
        emissiveIntensity: 0.2
    });

    geometries.forEach((geometry, index) => {
        const mesh = new THREE.Mesh(geometry, material.clone());

        // Random positions
        mesh.position.x = (Math.random() - 0.5) * 60;
        mesh.position.y = (Math.random() - 0.5) * 60;
        mesh.position.z = (Math.random() - 0.5) * 40 - 20;

        // Random rotation speeds
        mesh.userData.rotationSpeed = {
            x: (Math.random() - 0.5) * 0.02,
            y: (Math.random() - 0.5) * 0.02,
            z: (Math.random() - 0.5) * 0.02
        };

        // Random float animation
        mesh.userData.floatSpeed = Math.random() * 0.5 + 0.5;
        mesh.userData.floatAmplitude = Math.random() * 2 + 1;
        mesh.userData.floatOffset = Math.random() * Math.PI * 2;

        geometricShapes.push(mesh);
        scene.add(mesh);
    });
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    targetRotation.x = mouse.y * 0.5;
    targetRotation.y = mouse.x * 0.5;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Rotate particle system
    if (particles) {
        particles.rotation.y += 0.0005;
        particles.rotation.x += 0.0003;

        // Smooth mouse follow
        particles.rotation.x += (targetRotation.x - particles.rotation.x) * 0.05;
        particles.rotation.y += (targetRotation.y - particles.rotation.y) * 0.05;
    }

    // Animate geometric shapes
    const time = Date.now() * 0.001;
    geometricShapes.forEach((shape, index) => {
        // Rotate shapes
        shape.rotation.x += shape.userData.rotationSpeed.x;
        shape.rotation.y += shape.userData.rotationSpeed.y;
        shape.rotation.z += shape.userData.rotationSpeed.z;

        // Float animation
        shape.position.y += Math.sin(time * shape.userData.floatSpeed + shape.userData.floatOffset) * 0.02;

        // Pulse opacity
        const pulseFactor = (Math.sin(time * 2 + index) + 1) * 0.5;
        shape.material.opacity = 0.2 + pulseFactor * 0.2;
    });

    // Scroll-based camera movement
    const scrollY = window.scrollY;
    camera.position.y = -(scrollY * 0.01);

    renderer.render(scene, camera);
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThreeScene);
} else {
    initThreeScene();
}
