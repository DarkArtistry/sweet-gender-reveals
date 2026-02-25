// ========================================
// 3D Cupcake - Three.js rendering
// ========================================

function initCupcake3D(container, initialColor = null) {
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded');
    return null;
  }

  // Scene setup
  const scene = new THREE.Scene();
  scene.background = null; // Transparent

  // Get container size
  const width = container.offsetWidth;
  const height = container.offsetHeight;

  // Camera
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 0.5, 3);
  camera.lookAt(0, 0, 0);

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(2, 4, 2);
  scene.add(directionalLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
  fillLight.position.set(-2, 2, -2);
  scene.add(fillLight);

  // Model
  let cupcakeModel = null;
  let frostingMaterial = null;
  let currentColor = initialColor;

  // Load the GLB model
  const loader = new THREE.GLTFLoader();

  loader.load(
    '/assets/cupcake-butter.glb',
    (gltf) => {
      cupcakeModel = gltf.scene;

      // Scale and position
      cupcakeModel.scale.set(1.5, 1.5, 1.5);
      cupcakeModel.position.y = -0.5;

      // Find and modify frosting material
      cupcakeModel.traverse((child) => {
        if (child.isMesh) {
          // Check if this is the frosting (typically top part)
          const name = child.name.toLowerCase();
          if (name.includes('frost') || name.includes('top') || name.includes('cream') || name.includes('icing')) {
            frostingMaterial = child.material.clone();
            child.material = frostingMaterial;

            // Set initial color if provided
            if (currentColor) {
              setFrostingColor(currentColor);
            }
          }

          // Enable shadows
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // If no specific frosting found, color the whole model's top material
      if (!frostingMaterial && cupcakeModel.children.length > 0) {
        // Try to find any mesh and use its material
        cupcakeModel.traverse((child) => {
          if (child.isMesh && !frostingMaterial) {
            // Clone material to avoid affecting other instances
            frostingMaterial = child.material.clone();
            child.material = frostingMaterial;
          }
        });

        if (currentColor) {
          setFrostingColor(currentColor);
        }
      }

      scene.add(cupcakeModel);
    },
    (progress) => {
      // Loading progress
      console.log('Loading cupcake:', (progress.loaded / progress.total * 100) + '%');
    },
    (error) => {
      console.error('Error loading cupcake model:', error);
      // Fallback: create a simple cupcake shape
      createFallbackCupcake();
    }
  );

  function createFallbackCupcake() {
    // Cupcake base (cylinder)
    const baseGeometry = new THREE.CylinderGeometry(0.4, 0.5, 0.6, 32);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.8
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -0.3;

    // Wrapper lines
    const wrapperGeometry = new THREE.CylinderGeometry(0.42, 0.52, 0.62, 32, 1, true);
    const wrapperMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd6a5,
      side: THREE.DoubleSide,
      roughness: 0.5
    });
    const wrapper = new THREE.Mesh(wrapperGeometry, wrapperMaterial);
    wrapper.position.y = -0.29;

    // Frosting (sphere with swirl shape)
    const frostingGeometry = new THREE.SphereGeometry(0.45, 32, 32, 0, Math.PI * 2, 0, Math.PI / 1.5);
    frostingMaterial = new THREE.MeshStandardMaterial({
      color: currentColor === 'pink' ? 0xffb6d9 : currentColor === 'blue' ? 0x9ec5fe : 0xf8e1ef,
      roughness: 0.4,
      metalness: 0.1
    });
    const frosting = new THREE.Mesh(frostingGeometry, frostingMaterial);
    frosting.position.y = 0.25;
    frosting.scale.y = 1.2;

    // Cherry on top
    const cherryGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const cherryMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6b6b,
      roughness: 0.3
    });
    const cherry = new THREE.Mesh(cherryGeometry, cherryMaterial);
    cherry.position.y = 0.65;

    // Group everything
    cupcakeModel = new THREE.Group();
    cupcakeModel.add(base);
    cupcakeModel.add(wrapper);
    cupcakeModel.add(frosting);
    cupcakeModel.add(cherry);

    scene.add(cupcakeModel);
  }

  function setFrostingColor(color) {
    currentColor = color;
    if (!frostingMaterial) return;

    const pinkColor = new THREE.Color(0xffb6d9);
    const blueColor = new THREE.Color(0x9ec5fe);

    const targetColor = color === 'pink' ? pinkColor : blueColor;

    // Animate color change
    if (typeof gsap !== 'undefined') {
      const currentColorObj = { r: frostingMaterial.color.r, g: frostingMaterial.color.g, b: frostingMaterial.color.b };
      gsap.to(currentColorObj, {
        r: targetColor.r,
        g: targetColor.g,
        b: targetColor.b,
        duration: 0.5,
        onUpdate: () => {
          frostingMaterial.color.setRGB(currentColorObj.r, currentColorObj.g, currentColorObj.b);
        }
      });
    } else {
      frostingMaterial.color = targetColor;
    }
  }

  // Animation loop
  let animationId;

  function animate() {
    animationId = requestAnimationFrame(animate);

    // Rotate cupcake slowly
    if (cupcakeModel) {
      cupcakeModel.rotation.y += 0.005;
    }

    renderer.render(scene, camera);
  }

  animate();

  // Handle resize
  function handleResize() {
    const newWidth = container.offsetWidth;
    const newHeight = container.offsetHeight;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  }

  window.addEventListener('resize', handleResize);

  // Return controller
  return {
    setColor: setFrostingColor,
    destroy: () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    }
  };
}
