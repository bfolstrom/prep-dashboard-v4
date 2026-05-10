@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
@import "tailwindcss";

@theme {
  --color-brand-bg: #F5F5F7; /* Apple standard background */
  --color-brand-card: #FFFFFF; /* White card */
  --color-brand-accent-primary: #0071E3; /* Apple Blue */
  --color-brand-accent-secondary: #0077ED;
  --color-brand-text: #1D1D1F; /* Apple dark gray text */
  --color-brand-dim: #86868B; /* Apple secondary text */
  --color-brand-border: #D2D2D7; /* Apple border */
}

* {
  box-sizing: border-box;
}

body {
  @apply bg-brand-bg text-brand-text font-sans antialiased m-0 selection:bg-brand-accent-primary selection:text-white min-h-screen relative;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

h1, h2, h3, h4 {
  @apply tracking-tight font-semibold;
}

hr {
  @apply border-0 border-t border-brand-border my-10 bg-transparent;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  @apply bg-[#C2C0BC] rounded-full;
}
::-webkit-scrollbar-thumb:hover {
  @apply bg-brand-dim;
}

/* Apple-style CSS requests from user */
.btn-ios {
  appearance: none;
  background-color: var(--color-brand-card);
  color: var(--color-brand-text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.btn-ios:focus {
  outline: none;
  border-color: #007AFF; /* iOS blue default */
  box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.2);
}

.radius-md {
  border-radius: 12px; /* Standard iOS mild radius */
}

.glass-panel {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(0, 0, 0, 0.05);
}
