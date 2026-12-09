/**
 * The parts of three.js the preloader and the home hero use. Importing `three` itself with
 * `import("three")` pulls the whole library into the bundle (it can't be trimmed); importing this
 * module instead lets the build drop everything unused, so there is less to download and run.
 * Add a name here when a scene starts using another three.js class.
 */
export {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  OrthographicCamera,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
