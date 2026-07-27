export default {
content: ["./index.html", "./src/**/*.{js,jsx}"],
theme: {
extend: {
boxShadow: {
glow: "0 0 40px rgba(210,158,74,0.18)",
},
colors: {
coffee: {
900: "#211009",
950: "#120804",
},
cream: {
50: "#fff8ec",
100: "#f2dfc1",
},
gold: {
100: "#f8dfaa",
200: "#e6b75d",
300: "#c99448",
},
surface: "#120804",
panel: "#211009",
},
backgroundImage: {
"hero-radial":
"radial-gradient(circle at top, rgba(230, 183, 93, 0.2), transparent 40%)",
},
},
},
plugins: [],
};
