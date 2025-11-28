
import React from 'react';

export const MODEL_NAME = 'gemini-2.5-flash';

// Helper to create consistent icons with smoother strokes
const createIcon = (pathData: string, pathData2?: string, defaultClassName: string = "w-6 h-6") => 
  ({ className }: { className?: string } = {}) => React.createElement(
  "svg",
  {
    xmlns: "http://www.w3.org/2000/svg",
    fill: "none",
    viewBox: "0 0 24 24",
    strokeWidth: 1.5, 
    stroke: "currentColor",
    className: className || defaultClassName,
    strokeLinecap: "round", 
    strokeLinejoin: "round"
  },
  React.createElement("path", { d: pathData }),
  pathData2 ? React.createElement("path", { d: pathData2 }) : null
);

// PROFESSIONAL BRAND LOGO
export const Logo: React.FC<{className?: string}> = ({ className = "w-10 h-10" }) => React.createElement(
    "svg",
    {
        viewBox: "0 0 512 512",
        fill: "none",
        xmlns: "http://www.w3.org/2000/svg",
        className: className
    },
    React.createElement("defs", null,
        // 1. Vivid Main Gradient
        React.createElement("linearGradient", { id: "brandGrad", x1: "0", y1: "0", x2: "512", y2: "512", gradientUnits: "userSpaceOnUse" },
            React.createElement("stop", { offset: "0%", stopColor: "#34d399" }), // Emerald-400
            React.createElement("stop", { offset: "50%", stopColor: "#10b981" }), // Emerald-500
            React.createElement("stop", { offset: "100%", stopColor: "#3b82f6" }) // Blue-500
        ),
        // 2. Soft Gloss Gradient
        React.createElement("linearGradient", { id: "glossGrad", x1: "256", y1: "0", x2: "256", y2: "200", gradientUnits: "userSpaceOnUse" },
            React.createElement("stop", { offset: "0%", stopColor: "white", stopOpacity: "0.3" }),
            React.createElement("stop", { offset: "100%", stopColor: "white", stopOpacity: "0" })
        ),
        // 3. Drop Shadow for 3D feel
        React.createElement("filter", { id: "dropShadow", x: "-20%", y: "-20%", width: "140%", height: "140%" },
             React.createElement("feDropShadow", { dx: "0", dy: "20", stdDeviation: "30", floodColor: "#10b981", floodOpacity: "0.3" })
        )
    ),
    
    // BACKGROUND CONTAINER (Squircle)
    React.createElement("rect", { 
        x: "32", y: "32", width: "448", height: "448", rx: "128", 
        fill: "url(#brandGrad)",
        filter: "url(#dropShadow)"
    }),

    // GLOSS OVERLAY (Top Reflection)
    React.createElement("path", {
        d: "M32 160 C32 89.2 89.2 32 160 32 H352 C422.8 32 480 89.2 480 160 V200 C480 200 256 250 32 200 V160 Z",
        fill: "url(#glossGrad)"
    }),

    // CENTRAL SYMBOL: "The Digital Leaf"
    // White Leaf Shape
    React.createElement("path", {
        d: "M256 392 C256 392 140 310 140 210 C140 140 190 100 256 100 C322 100 372 140 372 210 C372 310 256 392 256 392 Z",
        fill: "white"
    }),
    
    // Central Vein / Data Line (Cutout)
    React.createElement("path", {
        d: "M256 160 V340",
        stroke: "url(#brandGrad)",
        strokeWidth: "24",
        strokeLinecap: "round"
    }),

    // Tech Nodes (Dots on the vein)
    React.createElement("circle", { cx: "256", cy: "150", r: "12", fill: "url(#brandGrad)" }),
    React.createElement("circle", { cx: "256", cy: "250", r: "12", fill: "url(#brandGrad)" }),
    
    // Scanning Ring (Abstract)
    React.createElement("path", {
        d: "M130 210 A 126 126 0 1 0 382 210",
        stroke: "white",
        strokeWidth: "16",
        strokeLinecap: "round",
        strokeOpacity: "0.3",
        fill: "none"
    })
);

export const Icons = {
  // Navigation
  Home: createIcon("M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"),
  Chart: createIcon("M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"),
  User: createIcon("M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"),
  ChefHat: createIcon("M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"),
  List: createIcon("M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5"),
  ShoppingBag: createIcon("M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"),

  // Actions
  Camera: createIcon("M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z", "M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z"),
  Scan: createIcon("M3 7.5V6a2.25 2.25 0 012.25-2.25h2.25M3 16.5v1.5A2.25 2.25 0 005.25 20.25h2.25M16.5 3.75h2.25A2.25 2.25 0 0121 6v1.5M21 16.5v1.5a2.25 2.25 0 00-2.25 2.25h-2.25"),
  Upload: createIcon("M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"),
  Download: createIcon("M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 3v13.5m0 0l-4.5-4.5M12 16.5l4.5-4.5"),
  Trash: createIcon("M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"),
  Edit: createIcon("M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"),
  Calendar: createIcon("M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008h-.008v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"),
  Keyboard: createIcon("M3.75 5.25h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5"),
  Star: createIcon("M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"),
  Trophy: createIcon("M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172V9.75a3.75 3.75 0 10-7.5 0v2.328c0 1.15-.386 2.215-.982 3.172m5.007 0V12m-6 0h13.5M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"),
  Medal: createIcon("M16.5 6a3 3 0 00-3-3H10.5a3 3 0 00-3 3v2.25h9V6zM7.5 8.25v2.25a6 6 0 1012 0V8.25h-12z"),
  Sun: createIcon("M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"),
  Moon: createIcon("M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"),
  Bookmark: createIcon("M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"),
  Mic: createIcon("M12 18.75a6 6 0 006-6v-1.5h-3v1.5a3 3 0 01-6 0v-1.5H6v1.5a6 6 0 006 6zM12 15.75a3 3 0 003-3V6a3 3 0 00-6 0v6.75a3 3 0 003 3z", "M12 18.75v3.75m-3.75 0h7.5"),
  Image: createIcon("M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a2.25 2.25 0 002.25-2.25V6a2.25 2.25 0 00-2.25-2.25H3.75A2.25 2.25 0 001.5 6v12a2.25 2.25 0 002.25 2.25zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"),
  Info: createIcon("M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"),
  Smartphone: createIcon("M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"),
  Google: ({className}: {className?: string}) => React.createElement("svg", {
      viewBox: "0 0 24 24",
      xmlns: "http://www.w3.org/2000/svg",
      className: className
  }, 
    React.createElement("path", { d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z", fill: "#4285F4" }),
    React.createElement("path", { d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z", fill: "#34A853" }),
    React.createElement("path", { d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z", fill: "#FBBC05" }),
    React.createElement("path", { d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z", fill: "#EA4335" })
  ),

  // Custom Complex Icons moved inside to fix TS inference issues
  Water: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "waterGradient", x1: "12", y1: "2", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#38bdf8" }),
             React.createElement("stop", { offset: "100%", stopColor: "#2563eb" })
        )
    ),
    React.createElement("path", {
        d: "M12 2.25c-4.5 5.5-8.5 9.5-8.5 13.75a8.5 8.5 0 0017 0c0-4.25-4-8.25-8.5-13.75z",
        fill: "url(#waterGradient)",
        stroke: "#38bdf8",
        strokeWidth: "0.5"
    }),
    React.createElement("path", {
        d: "M13.5 8c0 0 2.5 2 2.5 5 0 2-1 3.5-1.5 4",
        stroke: "white",
        strokeWidth: "1.5",
        strokeLinecap: "round",
        opacity: "0.4"
    })
  ),

  Flame: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "fireGradient", x1: "12", y1: "2", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#facc15" }),
             React.createElement("stop", { offset: "100%", stopColor: "#ea580c" })
        )
    ),
    React.createElement("path", {
        d: "M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z",
        fill: "url(#fireGradient)"
    }),
    React.createElement("path", {
        d: "M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z",
        fill: "#fff7ed",
        opacity: "0.6"
    })
  ),

  Robot: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("path", {
        d: "M12 2a2 2 0 0 1 2 2v2h.5A3.5 3.5 0 0 1 18 9.5V12a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 0-.5-.5H8.5a.5.5 0 0 0-.5.5v2a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5V9.5A3.5 3.5 0 0 1 9.5 6H10V4a2 2 0 0 1 2-2M7.5 17.5v-3a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v3a3.5 3.5 0 0 1-3.5 3.5h-2a3.5 3.5 0 0 1-3.5-3.5M10 16a1 1 0 1 0 0-2 1 1 0 0 0 0 2m4 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2",
        fill: "currentColor"
    })
  ),
  Settings: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "settingsGrad", x1: "12", y1: "2", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#94a3b8" }),
             React.createElement("stop", { offset: "100%", stopColor: "#475569" })
        )
    ),
    React.createElement("circle", { cx: "12", cy: "12", r: "4", stroke: "url(#settingsGrad)", strokeWidth: "2" }),
    React.createElement("path", { 
        d: "M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
        fill: "url(#settingsGrad)", opacity: "0.5"
    })
  ),
  X: createIcon("M6 18L18 6M6 6l12 12"),
  Check: createIcon("M4.5 12.75l6 6 9-13.5"),
  Sparkles: createIcon("M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"),
  Zap: createIcon("M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"),
  Minus: createIcon("M19.5 12h-15"),
  Plus: createIcon("M12 4.5v15m7.5-7.5h-15"),
  Utensils: createIcon("M8.25 3v1.5M4.5 8.25V3m11.25 5.25v-3m0 0a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v3c0 2.485-2.015 4.5-4.5 4.5h-1.5m-3 0h-3a4.5 4.5 0 0 1-4.5-4.5v-3H9v3a4.5 4.5 0 0 1-4.5 4.5H3.75m3.75 0v9m9-9v9"),
  ChevronRight: createIcon("M8.25 4.5l7.5 7.5-7.5 7.5"),
  ChevronLeft: createIcon("M15.75 19.5L8.25 12l7.5-7.5"),
  Bell: createIcon("M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"),
  Export: createIcon("M9 8.25H7.5a2.25 2.25 0 00-2.25 2.25v9a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25H15m0-3l-3-3m0 0l-3 3m3-3V15"),
  Help: createIcon("M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z"),
  ArrowRight: createIcon("M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"),
};

export const Icons3D = {
  Home: createIcon("M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"),
  Kitchen: Icons.ChefHat,
  History: Icons.Calendar,
  
  // Rebuilt 3D Icons to fix glitches
  Coach: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "coachGrad3d", x1: "2", y1: "2", x2: "22", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#6366f1" }),
             React.createElement("stop", { offset: "100%", stopColor: "#a855f7" })
        )
    ),
    // Robot Head
    React.createElement("rect", { x: "4", y: "6", width: "16", height: "14", rx: "4", fill: "url(#coachGrad3d)" }),
    React.createElement("path", { d: "M12 6V3M8 3h8", stroke: "#6366f1", strokeWidth: "2", strokeLinecap: "round" }),
    // Face Screen
    React.createElement("rect", { x: "7", y: "9", width: "10", height: "8", rx: "2", fill: "white", fillOpacity: "0.2" }),
    // Eyes
    React.createElement("circle", { cx: "9.5", cy: "13", r: "1.5", fill: "white" }),
    React.createElement("circle", { cx: "14.5", cy: "13", r: "1.5", fill: "white" })
  ),

  Coffee: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "coffeeCupGrad", x1: "12", y1: "6", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#f1f5f9" }), // Slate 100
             React.createElement("stop", { offset: "100%", stopColor: "#cbd5e1" }) // Slate 300
        ),
        React.createElement("linearGradient", { id: "coffeeSleeveGrad", x1: "12", y1: "10", x2: "12", y2: "16", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#b45309" }), // Amber 700
             React.createElement("stop", { offset: "100%", stopColor: "#78350f" }) // Amber 900
        )
    ),
    // Lid
    React.createElement("path", { d: "M5 6h14l-1-2H6L5 6z", fill: "#334155" }),
    // Cup Body
    React.createElement("path", { d: "M5.5 6h13l-2 15a2 2 0 01-2 2h-5a2 2 0 01-2-2l-2-15z", fill: "url(#coffeeCupGrad)" }),
    // Sleeve
    React.createElement("path", { d: "M6.3 10h11.4l-1.2 7h-9l-1.2-7z", fill: "url(#coffeeSleeveGrad)" })
  ),

  Banana: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "bananaBodyGrad", x1: "12", y1: "4", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#facc15" }), // Yellow 400
             React.createElement("stop", { offset: "100%", stopColor: "#eab308" }) // Yellow 500
        ),
        React.createElement("linearGradient", { id: "bananaShadowGrad", x1: "14", y1: "10", x2: "18", y2: "16", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#ca8a04" }),
             React.createElement("stop", { offset: "100%", stopColor: "#a16207" })
        )
    ),
    // Stem
    React.createElement("path", { d: "M18 3 C17 3 16 4 16 6 L14.5 9", stroke: "#713f12", strokeWidth: "2.5", strokeLinecap: "round" }),
    // Main Body
    React.createElement("path", { 
        d: "M14.5 9 C8 11 4 15 5 19 C5.5 21 8 22 10 21 C16 18 19 12 18 6", 
        fill: "url(#bananaBodyGrad)",
        stroke: "#eab308",
        strokeWidth: "0.5"
    }),
    // Bottom Tip
    React.createElement("circle", { cx: "5", cy: "19", r: "1", fill: "#713f12" })
  ),

  Apple: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "appleGrad", x1: "12", y1: "6", x2: "12", y2: "20", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#ef4444" }), // Red 500
             React.createElement("stop", { offset: "100%", stopColor: "#b91c1c" }) // Red 700
        )
    ),
    // Leaf
    React.createElement("path", { d: "M12 6c0-2 2-3 2-3s1 2-1 3", fill: "#4ade80" }),
    // Stem
    React.createElement("path", { d: "M12 6v-2", stroke: "#78350f", strokeWidth: "1.5" }),
    // Body
    React.createElement("circle", { cx: "9.5", cy: "13", r: "5.5", fill: "url(#appleGrad)" }),
    React.createElement("circle", { cx: "14.5", cy: "13", r: "5.5", fill: "url(#appleGrad)" }),
    // Shine
    React.createElement("ellipse", { cx: "8", cy: "11", rx: "1.5", ry: "2.5", fill: "white", opacity: "0.3", transform: "rotate(-15 8 11)" })
  ),

  Shake: ({className}: {className?: string}) => React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: className || "w-6 h-6"
  },
    React.createElement("defs", null,
        React.createElement("linearGradient", { id: "shakeGrad", x1: "12", y1: "8", x2: "12", y2: "22", gradientUnits: "userSpaceOnUse" },
             React.createElement("stop", { offset: "0%", stopColor: "#f472b6" }), // Pink 400
             React.createElement("stop", { offset: "100%", stopColor: "#db2777" }) // Pink 600
        )
    ),
    // Straw
    React.createElement("path", { d: "M14 2l-3 6", stroke: "#38bdf8", strokeWidth: "2", strokeLinecap: "round" }),
    // Cup
    React.createElement("path", { d: "M7 8h10l-1.5 13a2 2 0 01-2 2h-3a2 2 0 01-2-2L7 8z", fill: "url(#shakeGrad)" }),
    // Whipped Cream
    React.createElement("path", { d: "M7 8c0-2 2-3 5-3s5 1 5 3H7z", fill: "#fff" })
  ),
};
