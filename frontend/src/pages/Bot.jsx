import { Loader } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Leva } from "leva";
import { Experience } from "../components/Experience.jsx";
import { UI } from "../components/UI.jsx";
import { useEffect, useState } from "react";
import { ShieldOff, ArrowLeft } from "lucide-react";

const Bot = () => {
  const [allowed, setAllowed] = useState(0);

  useEffect(() => {
    const selected = localStorage.getItem("model");
    if (selected) {
      setAllowed(1);
    }
  }, []);

  // ✅ Simple go back function
 

  
  // ✅ ACCESS DENIED PAGE — FULLY FIXED
  if (!allowed) {
    return (
        <div className="h-screen w-full bg-black flex items-center justify-center px-4">
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full text-center">
      
      {/* Title */}
      <h1 className="text-3xl font-bold text-red-400 mb-3">
        Access Denied
      </h1>

      {/* Message */}
      <p className="text-gray-400 mb-8 leading-relaxed">
        You do not have permission to view this page.  
        Please configure your AI companion first.
      </p>

      {/* Button */}
      <button
        onClick={() => (window.location.href = "/config")}
        className="w-full py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition"
      >
        Go to Configuration
      </button>

    </div>
  </div>
    );
  }

  // ✅ AUTHORIZED — show bot page
  return (
    <>
      <Loader />
      <Leva hidden />
      <UI />
      <Canvas shadows camera={{ position: [0, 0, 1], fov: 30 }}>
        <Experience />
      </Canvas>
    </>
  );
};

export default Bot;
